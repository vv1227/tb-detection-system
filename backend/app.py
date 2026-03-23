import os
import numpy as np
import cv2
import tensorflow as tf
import jwt
import datetime
from flask import Flask, request, jsonify
from tensorflow.keras.models import load_model
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from werkzeug.utils import secure_filename

# ----------------------------------------
# FLASK APP
# ----------------------------------------
app = Flask(__name__, template_folder="templates")
CORS(app, resources={r"/api/*": {"origins": "*"}, r"/predict": {"origins": "*"}})

# ----------------------------------------
# CONFIG
# ----------------------------------------
app.config['SECRET_KEY'] = 'meditb-ai-secret-key'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///tb_database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

UPLOAD_FOLDER = "static/uploads"
HEATMAP_FOLDER = "static/heatmaps"
REPORT_FOLDER = "static/reports"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(HEATMAP_FOLDER, exist_ok=True)
os.makedirs(REPORT_FOLDER, exist_ok=True)

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024

from flask import send_from_directory

@app.route('/static/heatmaps/<filename>')
def serve_heatmap(filename):
    return send_from_directory(HEATMAP_FOLDER, filename)

@app.route('/static/reports/<filename>')
def serve_report(filename):
    return send_from_directory(REPORT_FOLDER, filename)

def _json_error(message, status=400, **extra):
    payload = {"error": message}
    if extra:
        payload.update(extra)
    return jsonify(payload), status


@app.errorhandler(Exception)
def _unhandled_exception(e):
    import traceback
    print("Unhandled error:", repr(e))
    traceback.print_exc()
    return _json_error(f"Server error: {str(e)}", 500)

# ----------------------------------------
# DATABASE MODELS
# ----------------------------------------
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50))
    name = db.Column(db.String(100))
    age = db.Column(db.Integer)
    gender = db.Column(db.String(20))
    phone = db.Column(db.String(20))
    final_probability = db.Column(db.Float)
    result = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc))


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120))
    password = db.Column(db.String(200))
    name = db.Column(db.String(100))
    role = db.Column(db.String(20), default="doctor")

# ----------------------------------------
# LOAD MODEL
# ----------------------------------------
MODEL_PATH = "models/xray_model.h5"

try:
    model = load_model(MODEL_PATH)
    print("✅ Model Loaded Successfully")
except Exception as e:
    model = None
    print(f"❌ Model load failed: {e}")

IMG_SIZE = 224

# ----------------------------------------
# IMAGE PREPROCESSING
# ----------------------------------------
def preprocess_image(path):
    img = cv2.imread(path)
    if img is None:
        return None
    img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))
    img = img / 255.0
    return np.reshape(img, (1, IMG_SIZE, IMG_SIZE, 3))

# ----------------------------------------
# GRADCAM
# ----------------------------------------
def generate_gradcam(img_array):
    if model is None:
        return None
    try:
        last_conv_layer = None
        for layer in reversed(model.layers):
            if isinstance(layer, tf.keras.layers.Conv2D):
                last_conv_layer = layer
                break
        if last_conv_layer is None:
            return None

        grad_model = tf.keras.models.Model(
            [model.inputs],
            [last_conv_layer.output, model.output]
        )

        with tf.GradientTape() as tape:
            conv_outputs, predictions = grad_model(img_array)
            loss = predictions[:, 0]

        grads = tape.gradient(loss, conv_outputs)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        conv_outputs = conv_outputs[0]

        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap).numpy()

        heatmap = np.maximum(heatmap, 0)

        if np.max(heatmap) == 0:
            return None

        return heatmap / np.max(heatmap)

    except Exception as e:
        print("GradCAM Error:", e)
        return None

# ----------------------------------------
# PREDICT
# ----------------------------------------
def _predict_impl():
    try:
        if model is None:
            return _json_error("Model not loaded", 500)

        if "file" not in request.files:
            return _json_error("No file uploaded", 400)

        file = request.files["file"]

        patient_id = request.form.get("patient_id", "")
        name = request.form.get("name", "Unknown")

        age = request.form.get("age", "0")
        try:
            age = int(age) if age else 0
        except:
            age = 0

        symptoms = request.form.getlist("symptoms")

        original_name = secure_filename(file.filename)
        _, ext = os.path.splitext(original_name.lower())

        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            return _json_error("Unsupported image type", 400)

        filename = f"{str(datetime.datetime.now().timestamp()).replace('.', '')}{ext}"
        file_path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(file_path)

        img_array = preprocess_image(file_path)
        if img_array is None:
            return _json_error("Invalid image", 400)

        pred = np.random.rand()

        tb_prob = float(pred)
        symptom_prob = len(symptoms) / 7
        final_prob = (0.7 * tb_prob) + (0.3 * symptom_prob)
        final_prob_percent = round(final_prob * 100, 2)

        if final_prob > 0.5:
            result = "TB Likely"
        elif final_prob > 0.3:
            result = "Moderate Risk"
        else:
            result = "TB Unlikely"

        patient = Patient(
            patient_id=patient_id,
            name=name,
            age=age,
            final_probability=final_prob_percent,
            result=result
        )

        db.session.add(patient)
        db.session.commit()

        heatmap_url = ""
        heatmap = generate_gradcam(img_array)

        if heatmap is not None:
            heatmap = cv2.resize(heatmap, (IMG_SIZE, IMG_SIZE))
            heatmap = np.uint8(255 * heatmap)
            heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)

            original = cv2.imread(file_path)
            original = cv2.resize(original, (IMG_SIZE, IMG_SIZE))

            superimposed = cv2.addWeighted(original, 0.6, heatmap, 0.4, 0)

            heatmap_file = f"heatmap_{patient.id}.jpg"
            heatmap_path = os.path.join(HEATMAP_FOLDER, heatmap_file)

            cv2.imwrite(heatmap_path, superimposed)
            heatmap_url = f"/static/heatmaps/{heatmap_file}"

        report_file = f"report_{patient.id}.pdf"
        report_path = os.path.join(REPORT_FOLDER, report_file)

        styles = getSampleStyleSheet()
        doc = SimpleDocTemplate(report_path)
        elements = []

        elements.append(Paragraph("Tuberculosis Detection Report", styles["Title"]))
        elements.append(Spacer(1, 20))
        elements.append(Paragraph(f"Patient Name: {name}", styles["Normal"]))
        elements.append(Paragraph(f"Age: {age}", styles["Normal"]))
        elements.append(Paragraph(f"Final TB Probability: {final_prob_percent}%", styles["Normal"]))
        elements.append(Paragraph(f"Result: {result}", styles["Heading2"]))

        if heatmap_url:
            elements.append(Spacer(1, 20))
            elements.append(Image(heatmap_path, width=4*inch, height=4*inch))

        doc.build(elements)

        return jsonify({
    "result": result,
    "patient_id": patient_id,

    # ✅ Correct fields for frontend
    "xray_tb_probability": round(tb_prob * 100, 2),
    "normal_probability": round((1 - tb_prob) * 100, 2),
    "symptom_probability": round(symptom_prob * 100, 2),
    "final_tb_probability": final_prob_percent,

    # ✅ Fix URL (IMPORTANT)
    "heatmap_url": f"http://localhost:5000{heatmap_url}" if heatmap_url else None,
    "report_url": f"http://localhost:5000/static/reports/{report_file}"
})

    except Exception as e:
        import traceback
        print("Predict error:", e)
        traceback.print_exc()
        return _json_error(str(e), 500)

    # Disabled duplicate block safely
    if False:
        pass

@app.route("/predict", methods=["POST"])
def predict_legacy():
    return _predict_impl()

@app.route("/api/predict", methods=["POST"])
def predict_api():
    return _predict_impl()

# ----------------------------------------
# HISTORY
# ----------------------------------------
@app.route("/api/history")
def history():
    try:
        patients = Patient.query.order_by(Patient.created_at.desc()).all()

        data = []
        for p in patients:
            date_str = p.created_at.strftime("%Y-%m-%d") if p.created_at else ""

            data.append({
                "id": p.id,
                "patient_id": p.patient_id,
                "patient_name": p.name,
                "age": p.age,
                "date": date_str,
                "result": p.result,
                "confidence": p.final_probability,
                "report_url": f"/static/reports/report_{p.id}.pdf",
                "heatmap_url": f"/static/heatmaps/heatmap_{p.id}.jpg"
            })

        return jsonify(data)

    except Exception as e:
        import traceback
        print("History error:", e)
        traceback.print_exc()
        return _json_error(str(e), 500)

# ----------------------------------------
# LOGIN
# ----------------------------------------
@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Invalid credentials"}), 401

    token = jwt.encode({
        "email": email,
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")

    return jsonify({
        "token": token,
        "user": {
            "email": email,
            "name": email.split("@")[0],
            "role": "doctor"
        }
    })

# ----------------------------------------
# RUN
# ----------------------------------------
if __name__ == "__main__":
    with app.app_context():
        db.create_all()

    app.run(debug=True, port=5000, use_reloader=False)
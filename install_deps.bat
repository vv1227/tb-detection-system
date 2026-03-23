@echo off
cd /d c:\Users\Vishnu Varthan SM\Desktop\Zippeddd

echo ========================================
echo Activating Virtual Environment...
echo ========================================
call venv312\Scripts\activate.bat

echo.
echo ========================================
echo Installing Backend Dependencies...
echo ========================================
pip install flask flask-sqlalchemy flask-cors tensorflow numpy opencv-python pillow scikit-learn joblib shap matplotlib PyJWT reportlab werkzeug
echo Backend dependencies installed.

echo.
echo ========================================
echo Installing Frontend Dependencies...
echo ========================================
cd /d c:\Users\Vishnu Varthan SM\Desktop\Zippeddd\frontend
call npm install
echo Frontend dependencies installed.

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo Run run_backend.bat to start the backend
echo Run run_frontend.bat to start the frontend
pause

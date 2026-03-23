import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Sparkles,
  Upload,
  X
} from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictTB } from '../api/api';

const Scan = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [patientInfo, setPatientInfo] = useState({
    patient_id: '',
    name: '',
    age: '',
    symptoms: []
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const symptomOptions = [
    'Persistent Cough',
    'Fever',
    'Night Sweats',
    'Weight Loss',
    'Fatigue',
    'Chest Pain',
    'Coughing Blood'
  ];

  // Get result styling based on risk level
  const getResultStyle = (resultText) => {
    if (resultText === 'TB Likely') {
      return {
        bg: 'bg-red-100',
        text: 'text-red-600',
        border: 'border-red-200',
        icon: AlertCircle,
        label: 'TB Likely'
      };
    } else if (resultText === 'Moderate Risk') {
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-600',
        border: 'border-yellow-200',
        icon: AlertTriangle,
        label: 'Moderate Risk'
      };
    } else {
      return {
        bg: 'bg-green-100',
        text: 'text-green-600',
        border: 'border-green-200',
        icon: CheckCircle,
        label: 'TB Negative'
      };
    }
  };

  const handleInputChange = (e) => {
    setPatientInfo({ ...patientInfo, [e.target.name]: e.target.value });
  };

  const handleSymptomToggle = (symptom) => {
    setPatientInfo(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleFileSelect = (file) => {
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setError('Please select an X-ray image');
      return;
    }

    if (!patientInfo.patient_id) {
      setError('Please enter Patient ID');
      return;
    }

    if (!patientInfo.name || !patientInfo.age) {
      setError('Please fill in patient name and age');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create form data
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('patient_id', patientInfo.patient_id);
      formData.append('name', patientInfo.name);
      formData.append('age', patientInfo.age);
      patientInfo.symptoms.forEach(symptom => {
        formData.append('symptoms', symptom);
      });

      // Call the actual API
      const response = await predictTB(formData);
      setResult(response);
    } catch (err) {
      setError('An error occurred during analysis. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setPatientInfo({ patient_id: '', name: '', age: '', symptoms: [] });
    setError('');
  };

  const handleNewScan = () => {
    handleReset();
  };

  const handleViewHistory = () => {
    navigate('/dashboard/history');
  };

  const resultStyle = result ? getResultStyle(result.result) : null;
  const ResultIcon = resultStyle ? resultStyle.icon : AlertCircle;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">TB Scan</h1>
        <p className="text-gray-500">Upload chest X-ray for AI-powered TB detection</p>
      </div>

      <AnimatePresence mode="wait">
        {result ? (
          // Result View
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Main Result Card */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className={`card p-8 ${resultStyle.border}`}
            >
              <div className="text-center mb-8">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${resultStyle.bg}`}
                >
                  <ResultIcon className={`w-12 h-12 ${resultStyle.text}`} />
                </motion.div>
                <motion.h2 
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className={`text-4xl font-bold mb-2 ${resultStyle.text}`}
                >
                  {resultStyle.label}
                </motion.h2>
                <motion.p 
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className="text-gray-500"
                >
                  AI Analysis Complete
                </motion.p>
              </div>

              {/* Probability Breakdown */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="w-4 h-4 text-primary" />
                    <span className="text-sm text-gray-500">X-Ray Probability</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{result.xray_tb_probability}%</p>
                </motion.div>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-500">Normal Probability</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{result.normal_probability}%</p>
                </motion.div>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <ImageIcon className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-gray-500">Symptom Score</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{result.symptom_probability}%</p>
                </motion.div>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.55 }}
                  className={`p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border ${resultStyle.border}`}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <ResultIcon className={`w-4 h-4 ${resultStyle.text}`} />
                    <span className={`text-sm font-medium ${resultStyle.text}`}>Final Result</span>
                  </div>
                  <p className={`text-2xl font-bold ${resultStyle.text}`}>{result.final_tb_probability}%</p>
                </motion.div>
              </div>

              {/* Heatmap Section */}
              {result.heatmap_url && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mb-8"
                >
                  <h3 className="font-semibold text-gray-900 mb-4">AI Attention Heatmap (GradCAM)</h3>
                  <div className="flex justify-center">
                    <div className="p-4 bg-gray-50 rounded-xl inline-block">
                      <img 
                        src={result.heatmap_url} 
                        alt="Heatmap" 
                        className="max-w-md w-full rounded-lg"
                      />
                      <p className="text-xs text-gray-500 text-center mt-2">
                        Red/yellow areas indicate regions the AI focused on for TB detection
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Patient Info */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.65 }}
                className="p-6 bg-gray-50 rounded-xl mb-8"
              >
                <h3 className="font-semibold text-gray-900 mb-4">Patient Information</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Patient ID</p>
                    <p className="font-medium text-gray-900">{result.patient_id || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium text-gray-900">{patientInfo.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Age</p>
                    <p className="font-medium text-gray-900">{patientInfo.age} years</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Symptoms Reported</p>
                    <p className="font-medium text-gray-900">{patientInfo.symptoms.length} symptoms</p>
                  </div>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <button onClick={handleNewScan} className="btn-primary inline-flex items-center justify-center space-x-2">
                  <RefreshCw className="w-5 h-5" />
                  <span>New Scan</span>
                </button>
                {result.report_url && (
                  <a 
                    href={result.report_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center space-x-2 px-6 py-3 font-semibold rounded-xl transition-colors ${resultStyle.bg} ${resultStyle.text} hover:opacity-80`}
                  >
                    <Download className="w-5 h-5" />
                    <span>Download PDF Report</span>
                  </a>
                )}
                <button onClick={handleViewHistory} className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors">
                  <FileText className="w-5 h-5" />
                  <span>View History</span>
                </button>
              </motion.div>
            </motion.div>
          </motion.div>
        ) : (
          // Upload Form
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-6">
              {/* Left Column - Upload Area */}
              <div className="space-y-6">
                {/* File Upload */}
                <div className="card p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Chest X-Ray</h2>
                  
                  {!previewUrl ? (
                    <div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
                        isDragging
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-300 hover:border-primary hover:bg-gray-50'
                      }`}
                    >
                      <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-2xl flex items-center justify-center">
                        <Upload className="w-8 h-8 text-primary" />
                      </div>
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        Drop your X-ray image here
                      </p>
                      <p className="text-gray-500 text-sm">
                        or click to browse files
                      </p>
                      <p className="text-gray-400 text-xs mt-4">
                        Supports: JPG, PNG, JPEG (Max 10MB)
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden bg-gray-100">
                        <img
                          src={previewUrl}
                          alt="X-ray preview"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);
                        }}
                        className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e.target.files[0])}
                    className="hidden"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"
                  >
                    {error}
                  </motion.div>
                )}
              </div>

              {/* Right Column - Patient Info */}
              <div className="space-y-6">
                {/* Patient Details */}
                <div className="card p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Patient ID *
                      </label>
                      <input
                        type="text"
                        name="patient_id"
                        value={patientInfo.patient_id}
                        onChange={handleInputChange}
                        placeholder="Enter Patient ID (e.g., TB-001)"
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Patient Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={patientInfo.name}
                        onChange={handleInputChange}
                        placeholder="Enter patient name"
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Age *
                      </label>
                      <input
                        type="number"
                        name="age"
                        value={patientInfo.age}
                        onChange={handleInputChange}
                        placeholder="Enter age"
                        min="1"
                        max="150"
                        className="input-field"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Symptoms */}
                <div className="card p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Symptoms (Optional)
                  </h2>
                  <p className="text-sm text-gray-500 mb-4">
                    Select any symptoms the patient is experiencing
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {symptomOptions.map((symptom) => (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => handleSymptomToggle(symptom)}
                        className={`p-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                          patientInfo.symptoms.includes(symptom)
                            ? 'bg-primary text-white shadow-lg shadow-primary/30'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {symptom}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary py-4 text-lg flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Analyzing X-Ray...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Analyze Scan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Scan;


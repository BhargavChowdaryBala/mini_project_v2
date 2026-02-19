import React, { useState } from 'react';
import axios from 'axios';
import UploadZone from './components/UploadZone';
import ResultCard from './components/ResultCard';
import ConfusionMatrix from './components/ConfusionMatrix';
import { Scan, ShieldCheck } from 'lucide-react';

function App() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [originalImage, setOriginalImage] = useState(null);

  const handleFileSelect = async (file) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setOriginalImage(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Use environment variable for API URL, fallback to localhost
      const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
      const response = await axios.post(`${API_URL}/api/predict`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to process image. Please ensure backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e0e5ec] text-gray-700 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <header className="mb-12 text-center">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-[#e0e5ec] shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)] mb-6">
            <Scan className="w-10 h-10 text-blue-500" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-800 mb-2">
            ANPR <span className="text-blue-500">System</span>
          </h1>
          <p className="text-gray-500 text-lg">
            Automatic Number Plate Recognition with YOLO & PaddleOCR
          </p>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Upload */}
          <div className="lg:col-span-1 space-y-8">
            <UploadZone onFileSelect={handleFileSelect} isLoading={isLoading} />

            {/* Infobox */}
            <div className="p-6 rounded-3xl bg-[#e0e5ec] shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)]">
              <div className="flex items-center mb-4 text-blue-500">
                <ShieldCheck className="w-6 h-6 mr-2" />
                <span className="font-bold">System Status</span>
              </div>
              <p className="text-sm text-gray-500">
                Backend: <span className="font-semibold text-green-500">Online</span> (Assumed)
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Model: <span className="font-semibold text-gray-700">YOLOv8 + PaddleOCR</span>
              </p>
            </div>
          </div>

          {/* Right Column: Results & Metrics */}
          <div className="lg:col-span-2 space-y-8">
            {error && (
              <div className="p-4 rounded-xl bg-red-100 text-red-700 border border-red-200 shadow-sm">
                {error}
              </div>
            )}

            <ResultCard result={result} originalImage={originalImage} />

            {/* Show Confusion Matrix / Metrics regardless, or only when result is present? 
                User asked for it, so let's show it as a dashboard element. 
            */}
            <ConfusionMatrix />
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;

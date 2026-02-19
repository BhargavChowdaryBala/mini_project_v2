import React, { useRef, useState, useEffect } from 'react';
import { Upload, Camera, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadZone = ({ onFileSelect, isLoading }) => {
    const fileInputRef = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    // Camera State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [facingMode, setFacingMode] = useState('environment'); // 'user' or 'environment'
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // --- Drag & Drop Handlers ---
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    // --- Camera Handlers ---
    const startCamera = async () => {
        try {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facingMode }
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera error:", err);
            alert("Could not access camera. Please ensure permissions are granted.");
            setIsCameraOpen(false);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCameraOpen(false);
    };

    const switchCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas dimensions to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Draw video frame to canvas
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Convert to file
            canvas.toBlob(blob => {
                if (blob) {
                    const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
                    onFileSelect(file);
                    stopCamera();
                }
            }, 'image/jpeg');
        }
    };

    // Effect to restart camera when facingMode changes if already open
    useEffect(() => {
        if (isCameraOpen) {
            startCamera();
        }
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [isCameraOpen, facingMode]);

    return (
        <div className="relative w-full">
            <AnimatePresence mode="wait">
                {!isCameraOpen ? (
                    <motion.div
                        key="dropzone"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        whileHover={!isLoading ? { scale: 1.02 } : {}}
                        className={`
                            relative overflow-hidden rounded-3xl p-8 transition-all duration-300 cursor-pointer
                            ${isDragOver ? 'bg-gray-100 shadow-inner' : 'bg-[#e0e5ec] shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)]'}
                        `}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={handleUploadClick}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                            disabled={isLoading}
                        />

                        <div className="flex flex-col items-center justify-center space-y-6 text-gray-500">
                            {/* Upload Icon Circle */}
                            <div className={`p-4 rounded-full ${isLoading ? 'animate-pulse' : ''} bg-[#e0e5ec] shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)]`}>
                                {isLoading ? (
                                    <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <Upload className="w-8 h-8 text-blue-500" />
                                )}
                            </div>

                            <div className="text-center cursor-pointer" onClick={(e) => { e.stopPropagation(); handleUploadClick(); }}>
                                <p className="text-lg font-semibold text-gray-700">
                                    {isLoading ? "Processing..." : "Drop image here"}
                                </p>
                                <p className="text-sm text-gray-400 mt-1">or click to browse</p>
                            </div>

                            {!isLoading && (
                                <div className="flex items-center w-full space-x-2">
                                    <div className="h-px bg-gray-300 flex-1"></div>
                                    <span className="text-xs text-gray-400 uppercase">OR</span>
                                    <div className="h-px bg-gray-300 flex-1"></div>
                                </div>
                            )}

                            {!isLoading && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsCameraOpen(true); }}
                                    className="flex items-center px-6 py-3 rounded-xl bg-[#e0e5ec] text-blue-600 font-semibold shadow-[6px_6px_10px_0_rgba(163,177,198,0.7),-6px_-6px_10px_0_rgba(255,255,255,0.8)] hover:text-blue-700 active:shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)] transition-all"
                                >
                                    <Camera className="w-5 h-5 mr-2" />
                                    Use Camera
                                </button>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="camera"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative overflow-hidden rounded-3xl bg-black shadow-2xl aspect-[3/4] sm:aspect-video flex flex-col"
                    >
                        {/* Video Feed */}
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="flex-1 object-cover w-full h-full transform scale-x-[-1] data-[facing=environment]:scale-x-100"
                            data-facing={facingMode}
                        />
                        <canvas ref={canvasRef} className="hidden" />

                        {/* Camera Controls Overlay */}
                        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start bg-gradient-to-b from-black/50 to-transparent">
                            <button
                                onClick={stopCamera}
                                className="p-2 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            <button
                                onClick={switchCamera}
                                className="p-2 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 transition-colors"
                            >
                                <RefreshCw className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-center bg-gradient-to-t from-black/50 to-transparent">
                            <button
                                onClick={captureImage}
                                className="w-16 h-16 rounded-full border-4 border-white bg-white/20 hover:bg-white/40 backdrop-blur-sm transition-all shadow-lg active:scale-95"
                            >
                                <div className="w-full h-full rounded-full border-2 border-transparent" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
export default UploadZone;

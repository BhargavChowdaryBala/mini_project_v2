import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle } from 'lucide-react';

const ResultCard = ({ result, originalImage }) => {
    if (!result) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-[#e0e5ec] p-6 rounded-3xl shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)]"
        >
            <div className="flex flex-col space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-700">Analysis Result</h3>
                    {result.confidence > 0.7 ? (
                        <span className="flex items-center text-green-500 font-medium text-sm bg-green-100 px-3 py-1 rounded-full shadow-inner">
                            <CheckCircle className="w-4 h-4 mr-1" /> High Confidence
                        </span>
                    ) : (
                        <span className="flex items-center text-yellow-500 font-medium text-sm bg-yellow-100 px-3 py-1 rounded-full shadow-inner">
                            <AlertCircle className="w-4 h-4 mr-1" /> Inspect Manually
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Images Column */}
                    <div className="space-y-6">
                        {/* Original Image */}
                        <div className="flex flex-col items-center p-4 rounded-2xl bg-[#e0e5ec] shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)]">
                            <p className="text-gray-500 text-sm mb-3 font-semibold uppercase tracking-wider">Original Upload</p>
                            {originalImage ? (
                                <img
                                    src={originalImage}
                                    alt="Original Upload"
                                    className="rounded-lg max-h-48 object-contain"
                                />
                            ) : (
                                <div className="h-32 w-full flex items-center justify-center text-gray-400 italic">
                                    No image
                                </div>
                            )}
                        </div>

                        {/* Cropped Image */}
                        <div className="flex flex-col items-center p-4 rounded-2xl bg-[#e0e5ec] shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)]">
                            <p className="text-gray-500 text-sm mb-3 font-semibold uppercase tracking-wider">Detected Plate</p>
                            {result.cropped_image_base64 ? (
                                <img
                                    src={result.cropped_image_base64}
                                    alt="Cropped Plate"
                                    className="rounded-lg max-h-32 object-contain"
                                />
                            ) : (
                                <div className="h-32 w-full flex items-center justify-center text-gray-400 italic">
                                    No plate image
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Details Column */}
                    <div className="flex flex-col justify-start space-y-4">
                        <div className="bg-[#e0e5ec] p-4 rounded-xl shadow-[6px_6px_10px_0_rgba(163,177,198,0.7),-6px_-6px_10px_0_rgba(255,255,255,0.8)]">
                            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">License No.</p>
                            <p className="text-2xl font-mono font-bold text-gray-800 tracking-wider">
                                {result.final_plate || "---"}
                            </p>
                        </div>

                        <div className="bg-[#e0e5ec] p-4 rounded-xl shadow-[6px_6px_10px_0_rgba(163,177,198,0.7),-6px_-6px_10px_0_rgba(255,255,255,0.8)]">
                            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Confidence Score</p>
                            <div className="flex items-center">
                                <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner mr-3">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(result.confidence || 0) * 100}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        className={`h-full rounded-full ${result.confidence > 0.8 ? 'bg-green-400' : result.confidence > 0.5 ? 'bg-yellow-400' : 'bg-red-400'
                                            }`}
                                    />
                                </div>
                                <span className="text-sm font-semibold text-gray-600">
                                    {((result.confidence || 0) * 100).toFixed(1)}%
                                </span>
                            </div>
                        </div>

                        {/* Performance Metrics */}
                        {result.metrics && (
                            <div className="bg-[#e0e5ec] p-4 rounded-xl shadow-[6px_6px_10px_0_rgba(163,177,198,0.7),-6px_-6px_10px_0_rgba(255,255,255,0.8)]">
                                <p className="text-xs text-gray-400 uppercase tracking-widest mb-3">Performance Metrics</p>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500">YOLO Processing:</span>
                                        <span className="font-mono font-semibold text-blue-600">{result.metrics.yolo_time_ms} ms</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500">OCR Processing:</span>
                                        <span className="font-mono font-semibold text-purple-600">{result.metrics.ocr_time_ms} ms</span>
                                    </div>
                                    <div className="pt-2 border-t border-gray-300 flex justify-between items-center text-sm font-bold">
                                        <span className="text-gray-600">Total Latency:</span>
                                        <span className="text-gray-800">{result.metrics.total_time_ms} ms</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ResultCard;

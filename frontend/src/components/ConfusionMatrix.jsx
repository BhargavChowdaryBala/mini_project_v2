import React from 'react';

const ConfusionMatrix = ({ accuracy }) => {
    // Mock data for visualization since we process single images
    // In a real training scenario, this would come from the model evaluation
    const matrixData = [
        { label: 'Plate', correct: 92, incorrect: 8 },
        { label: 'Background', correct: 95, incorrect: 5 },
    ];

    return (
        <div className="w-full bg-[#e0e5ec] p-6 rounded-3xl shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)] mt-8">
            <h3 className="text-xl font-bold text-gray-700 mb-6">Model Performance (Mock)</h3>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#e0e5ec] shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)] flex flex-col items-center">
                    <span className="text-4xl font-bold text-blue-500">{(accuracy || 0.94) * 100}%</span>
                    <span className="text-gray-500 text-sm mt-2">Overall Accuracy</span>
                </div>

                <div className="p-4 rounded-xl bg-[#e0e5ec] shadow-[inset_6px_6px_10px_0_rgba(163,177,198,0.7),inset_-6px_-6px_10px_0_rgba(255,255,255,0.8)] flex flex-col items-center">
                    <span className="text-4xl font-bold text-purple-500">0.89</span>
                    <span className="text-gray-500 text-sm mt-2">mAP @ 0.5</span>
                </div>
            </div>
        </div>
    );
};

export default ConfusionMatrix;

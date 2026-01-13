import React, { useRef, useCallback } from 'react';
import Webcam from 'react-webcam';

const CameraCapture = ({ onCapture, onBack }) => {
  const webcamRef = useRef(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    onCapture(imageSrc);
  }, [webcamRef, onCapture]);

  return (
    <div className="flex flex-col items-center w-full h-full animate-fade-in">
       <div className="relative w-full max-w-lg aspect-[4/3] bg-black rounded-lg overflow-hidden border-2 border-slate-600 shadow-xl mb-6">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/png"
          className="w-full h-full object-cover"
          videoConstraints={{
            facingMode: "user"
          }}
        />
      </div>

      <div className="flex gap-4">
        <button 
          onClick={onBack}
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-full font-medium transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={capture}
          className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-bold shadow-lg shadow-cyan-500/30 transition-all hover:scale-105"
        >
          Capture Photo
        </button>
      </div>
    </div>
  );
};

export default CameraCapture;

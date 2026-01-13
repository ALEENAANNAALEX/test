import React, { useState } from 'react';
import CameraCapture from './components/CameraCapture';
import ImageProcessor from './components/ImageProcessor';

function App() {
  const [currentImage, setCurrentImage] = useState(null);
  const [mode, setMode] = useState('home'); // home, camera, result

  const handleImageSelected = (imgSrc) => {
    setCurrentImage(imgSrc);
    setMode('process');
  };

  const reset = () => {
    setCurrentImage(null);
    setMode('home');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-10 px-4 font-sans text-slate-100">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2">
          Virtual Try-On
        </h1>
        <p className="text-slate-400">Experience the fit instantly with AI.</p>
      </header>

      <main className="w-full max-w-4xl bg-slate-800/50 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-slate-700/50">
        {mode === 'home' && (
          <div className="flex flex-col md:flex-row gap-8 justify-center items-center min-h-[400px]">
            {/* Upload Section */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-600 rounded-xl hover:border-cyan-400 transition-colors cursor-pointer w-full group"
                 onDragOver={(e) => e.preventDefault()}
                 onDrop={(e) => {
                   e.preventDefault();
                   const file = e.dataTransfer.files[0];
                   if (file) {
                     const reader = new FileReader();
                     reader.onload = () => handleImageSelected(reader.result);
                     reader.readAsDataURL(file);
                   }
                 }}>
              <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:bg-cyan-500/20 group-hover:text-cyan-400 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Upload Photo</h3>
              <p className="text-sm text-slate-400 text-center mb-4">Drag & drop or click to browse</p>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                id="file-upload"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => handleImageSelected(reader.result);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              <label htmlFor="file-upload" className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-full cursor-pointer transition-colors text-sm font-semibold">
                Select File
              </label>
            </div>

            <div className="hidden md:block w-px h-64 bg-slate-700"></div>

            {/* Camera Section */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 border-2 border-slate-600 rounded-xl hover:border-blue-500 transition-colors w-full cursor-pointer group"
                 onClick={() => setMode('camera')}>
              <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-all">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Use Camera</h3>
              <p className="text-sm text-slate-400 text-center mb-4">Take a photo directly from your device</p>
              <button className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors text-sm font-semibold">
                Start Camera
              </button>
            </div>
          </div>
        )}

        {mode === 'camera' && (
          <CameraCapture onCapture={handleImageSelected} onBack={reset} />
        )}

        {mode === 'process' && currentImage && (
          <ImageProcessor inputImage={currentImage} onReset={reset} />
        )}
      </main>
      
      <footer className="mt-12 text-slate-500 text-sm">
        Powered by OpenAI & MediaPipe
      </footer>
    </div>
  );
}

export default App;

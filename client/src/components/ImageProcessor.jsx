import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Pose } from '@mediapipe/pose';

const ImageProcessor = ({ inputImage, onReset }) => {
  const canvasRef = useRef(null);
  const [resultImage, setResultImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [useAI, setUseAI] = useState(false); // Toggle between Overlay and AI
  const [status, setStatus] = useState('Initializing AI Model...');
  
  // Landmarks for overlay
  const [landmarks, setLandmarks] = useState(null);

  useEffect(() => {
    const runPose = async () => {
      try {
        const pose = new Pose({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
          }
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: true,
          smoothSegmentation: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        pose.onResults((results) => {
          if (!results.poseLandmarks) {
            setStatus('No body detected. Try another photo.');
            return;
          }
          setLandmarks(results.poseLandmarks);
          setStatus('Ready');
          drawOverlay(results.poseLandmarks);
        });

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = inputImage;
        img.onload = async () => {
          setStatus('Detecting Body...');
          try {
            await pose.send({ image: img });
          } catch (error) {
            console.error('Error processing pose:', error);
            setStatus('Error detecting body. Please try again.');
          }
        };
        img.onerror = () => {
          setStatus('Error loading image.');
        };
      } catch (error) {
        console.error('Error initializing MediaPipe:', error);
        setStatus('Error initializing pose detection.');
      }
    };

    runPose();
  }, [inputImage]);

  const drawOverlay = (marks) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = inputImage;
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Simple Overlay Logic
      // Shoulders: 11 (Left), 12 (Right)
      // Hips: 23 (Left), 24 (Right)
      const leftShoulder = marks[11];
      const rightShoulder = marks[12];
      const leftHip = marks[23];
      const rightHip = marks[24];

      if (leftShoulder && rightShoulder && leftHip && rightHip) {
        // Calculate Width (Distance between shoulders * multiplier)
        const shoulderWidth = Math.hypot(
            (rightShoulder.x - leftShoulder.x) * canvas.width, 
            (rightShoulder.y - leftShoulder.y) * canvas.height
        );
        
        // Center point between shoulders
        const centerX = ((leftShoulder.x + rightShoulder.x) / 2) * canvas.width;
        const centerY = ((leftShoulder.y + rightShoulder.y) / 2) * canvas.height;

        // Load T-Shirt
        const tshirt = new Image();
        tshirt.crossOrigin = "anonymous";
        tshirt.src = '/tshirt.png'; // Handled by Vite public folder
        
        tshirt.onload = () => {
            // T-shirt image aspect ratio
            const aspect = tshirt.width / tshirt.height;
            
            // Adjust scale
            const width = shoulderWidth * 2.8; // Multiplier to cover body
            const height = width / aspect;

            // Offset Y to move it down slightly from the neck center
            const yOffset = height * 0.15; 

            ctx.save();
            // Basic rotation correction based on shoulder slope
            const angle = Math.atan2(
                (rightShoulder.y - leftShoulder.y), 
                (rightShoulder.x - leftShoulder.x)
            );
            ctx.translate(centerX, centerY + yOffset);
            ctx.rotate(angle);
            ctx.drawImage(tshirt, -width / 2, -height / 2, width, height);
            ctx.restore();
        };
      }
    };
  };

  const handleGenerateAI = async () => {
    if (!landmarks) return;
    setIsProcessing(true);
    setStatus('Generating Mask...');

    // Load the original image
    const img = new Image();
    img.src = inputImage;
    await new Promise(r => img.onload = r);
    
    // Calculate dimensions to fit 1024x1024 while maintaining aspect ratio
    const targetSize = 1024;
    const imgAspect = img.width / img.height;
    let drawWidth, drawHeight, offsetX, offsetY;
    
    if (imgAspect > 1) {
      // Landscape: fit to width
      drawWidth = targetSize;
      drawHeight = targetSize / imgAspect;
      offsetX = 0;
      offsetY = (targetSize - drawHeight) / 2;
    } else {
      // Portrait: fit to height
      drawWidth = targetSize * imgAspect;
      drawHeight = targetSize;
      offsetX = (targetSize - drawWidth) / 2;
      offsetY = 0;
    }

    // 1. Prepare Canvas for Mask (1024x1024)
    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');

    // Draw full opacity background (white)
    ctx.fillStyle = 'rgba(255, 255, 255, 1)';
    ctx.fillRect(0, 0, targetSize, targetSize);
    
    // Map normalized landmarks to the actual resized image coordinates
    const toX = (v) => offsetX + (v * drawWidth);
    const toY = (v) => offsetY + (v * drawHeight);

    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];
    
    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) {
      setStatus('Error: Missing body landmarks');
      setIsProcessing(false);
      return;
    }
    
    // Define Torso Polygon
    ctx.beginPath();
    // Start at shoulders (slightly higher/wider for neck)
    const neckOffset = 20 * (drawHeight / img.height); // Scale offset proportionally
    ctx.moveTo(toX(leftShoulder.x), toY(leftShoulder.y) - neckOffset); 
    ctx.lineTo(toX(rightShoulder.x), toY(rightShoulder.y) - neckOffset);
    // Down to hips
    ctx.lineTo(toX(rightHip.x), toY(rightHip.y));
    ctx.lineTo(toX(leftHip.x), toY(leftHip.y));
    ctx.closePath();

    // Set Composite Operation to 'destination-out' to erase (create transparent area)
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'black'; // Color doesn't matter, only alpha
    ctx.fill();
    // Add some stroke to widen it
    const strokeWidth = 50 * (drawWidth / img.width); // Scale stroke proportionally
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Convert Mask to Blob
    const maskBlob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    
    // 2. Prepare Original Image (Resized to 1024x1024, maintaining aspect ratio)
    const imgCanvas = document.createElement('canvas');
    imgCanvas.width = targetSize;
    imgCanvas.height = targetSize;
    const imgCtx = imgCanvas.getContext('2d');
    
    // Fill with white background
    imgCtx.fillStyle = 'white';
    imgCtx.fillRect(0, 0, targetSize, targetSize);
    
    // Draw image centered
    imgCtx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    const imageBlob = await new Promise(r => imgCanvas.toBlob(r, 'image/png'));

    // 3. Send to Backend
    setStatus('Sending to OpenAI (This takes 10-20s)...');
    
    const formData = new FormData();
    formData.append('image', imageBlob, 'image.png');
    formData.append('mask', maskBlob, 'mask.png');

    try {
      const response = await axios.post('http://localhost:3000/api/generate-try-on', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResultImage(response.data.url);
      setStatus('Done!');
    } catch (err) {
      console.error(err);
      setStatus('Error: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full animate-fade-in">
       <div className="relative w-full max-w-lg aspect-square bg-slate-800 rounded-lg overflow-hidden border-2 border-slate-600 shadow-xl mb-6">
        {/* Main Display: Result or Canvas Overlay */}
        {resultImage ? (
            <img src={resultImage} alt="Result" className="w-full h-full object-cover" />
        ) : (
            <canvas ref={canvasRef} className="w-full h-full object-contain" />
        )}
        
        {/* Loading Overlay */}
        {isProcessing && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10">
                <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-cyan-400 font-semibold">{status}</p>
            </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-4 w-full">
         {!resultImage && (
            <p className="text-slate-400 text-sm mb-2">
                Preview Mode (Overlay). For realistic lighting, generate with AI.
            </p>
         )}

        <div className="flex gap-4">
            <button 
            onClick={onReset}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-full font-medium transition-colors"
            >
            Back
            </button>
            
            {!resultImage ? (
                <button 
                onClick={handleGenerateAI}
                disabled={!landmarks || isProcessing}
                className={`px-8 py-3 rounded-full font-bold shadow-lg transition-all ${
                    !landmarks || isProcessing 
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white hover:scale-105 shadow-cyan-500/30'
                }`}
                >
                ✨ Generate with AI
                </button>
            ) : (
                <a 
                href={resultImage} 
                download="try-on-result.png"
                target="_blank"
                className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded-full font-bold shadow-lg shadow-green-500/30 transition-all hover:scale-105"
                >
                Download Result
                </a>
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageProcessor;

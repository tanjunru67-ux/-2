import React, { useEffect, useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Experience } from './components/Experience';
import { UIOverlay } from './components/UIOverlay';
import { analyzeGesture } from './services/geminiService';
import { TreeState, HandData } from './types';

const videoConstraints = {
  width: 256, // Low res for faster processing
  height: 256,
  facingMode: "user"
};

const App: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);
  const [handData, setHandData] = useState<HandData>({ gesture: 'NONE', position: { x: 0, y: 0 } });
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Ref to track last processing time to avoid rate limits while maintaining interaction
  const lastProcessTime = useRef(0);
  const PROCESS_INTERVAL = 1000; // 1 second interval is safer for Gemini API limits

  const captureAndAnalyze = useCallback(async () => {
    const now = Date.now();
    if (now - lastProcessTime.current < PROCESS_INTERVAL) return;
    if (isProcessing) return; // Don't queue up requests
    
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setIsProcessing(true);
        lastProcessTime.current = now;
        
        // Extract base64 data only
        const base64Data = imageSrc.split(',')[1];
        const result = await analyzeGesture(base64Data);
        
        setHandData(prev => ({
            gesture: result.gesture,
            // Smooth lerp for position would be handled in Experience, here we just set raw target
            position: result.gesture === 'NONE' ? prev.position : result.position
        }));

        // State Machine Logic
        if (result.gesture === 'OPEN') {
            setTreeState(TreeState.CHAOS);
        } else if (result.gesture === 'CLOSED') {
            setTreeState(TreeState.FORMED);
        }

        setIsProcessing(false);
      }
    }
  }, [isProcessing]);

  useEffect(() => {
    const intervalId = setInterval(captureAndAnalyze, 500); // Check loop every 500ms
    return () => clearInterval(intervalId);
  }, [captureAndAnalyze]);

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative font-sans">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Experience treeState={treeState} handPosition={handData.position} />
      </div>

      {/* UI Overlay */}
      <UIOverlay 
        treeState={treeState} 
        gesture={handData.gesture}
        isProcessing={isProcessing}
      />

      {/* Hidden Webcam */}
      <div className="absolute opacity-0 pointer-events-none">
        <Webcam
          ref={webcamRef}
          audio={false}
          height={256}
          width={256}
          screenshotFormat="image/jpeg"
          videoConstraints={videoConstraints}
          mirrored={true} // Mirror so movement feels natural
        />
      </div>
    </div>
  );
};

export default App;

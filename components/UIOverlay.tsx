import React from 'react';
import { TreeState } from '../types';

interface UIOverlayProps {
  treeState: TreeState;
  gesture: string;
  isProcessing: boolean;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({ treeState, gesture, isProcessing }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 text-[#FFD700]">
      {/* Header */}
      <div className="flex flex-col items-center">
        <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-widest text-center drop-shadow-[0_0_10px_rgba(255,215,0,0.8)] uppercase border-b-2 border-[#FFD700] pb-2 mb-2">
          Grand Luxury Tree
        </h1>
        <p className="text-sm md:text-base font-light tracking-widest opacity-80 uppercase">
          Interactive Holiday Experience
        </p>
      </div>

      {/* Status */}
      <div className="flex flex-col items-center space-y-4">
        <div className={`
          border border-[#FFD700] bg-[#000]/80 backdrop-blur-sm px-6 py-4 rounded-lg 
          transition-all duration-500 transform
          ${isProcessing ? 'shadow-[0_0_15px_#FFD700]' : 'shadow-none'}
        `}>
          <div className="flex items-center space-x-4">
            <div className={`w-3 h-3 rounded-full ${isProcessing ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
            <div className="text-center">
               <p className="text-xs uppercase tracking-wider text-gray-400">Detected Gesture</p>
               <p className="text-2xl font-bold">{gesture === 'NONE' ? 'Searching...' : gesture}</p>
            </div>
          </div>
        </div>

        <div className="text-center opacity-70 text-xs md:text-sm max-w-md font-sans">
          <p className="mb-1"><span className="font-bold text-white">OPEN HAND</span> to Unleash Chaos</p>
          <p className="mb-1"><span className="font-bold text-white">CLOSED FIST</span> to Form Tree</p>
          <p>Move hand to rotate view</p>
        </div>
      </div>
      
      {/* Footer decorative */}
      <div className="w-full flex justify-center opacity-50">
        <div className="h-px w-1/2 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent" />
      </div>
    </div>
  );
};

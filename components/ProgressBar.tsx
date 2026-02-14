
import React, { memo } from 'react';

interface ProgressBarProps {
  progress: number;
}

const ProgressBarComponent: React.FC<ProgressBarProps> = ({ progress }) => (
  <div className="w-full bg-slate-800 rounded-full h-3 mb-4 overflow-hidden border border-slate-700">
    <div
      className="bg-yellow-400 h-full transition-all duration-700 ease-in-out shadow-[0_0_15px_rgba(250,204,21,0.6)]"
      style={{ width: `${progress}%` }}
    ></div>
  </div>
);

const ProgressBar = memo(ProgressBarComponent);
export default ProgressBar;

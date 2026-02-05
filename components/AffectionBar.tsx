
import React from 'react';

interface AffectionBarProps {
  value: number;
}

const AffectionBar: React.FC<AffectionBarProps> = ({ value }) => {
  const percentage = Math.max(0, Math.min(100, value));
  
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/10 px-2.5 py-0.5 rounded-full text-white text-[10px] font-bold">
        <span className="text-pink-500">❤</span>
        <span className="opacity-80">Afecto {value}%</span>
      </div>
      <div className="w-32 h-1 bg-black/40 rounded-full overflow-hidden">
        <div 
          className="h-full bg-pink-500 transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(236,72,153,0.5)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default AffectionBar;

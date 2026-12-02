import React from 'react';
import { Info } from 'lucide-react';

export interface DisclaimerProps {
  text: string;
  className?: string;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({ text, className = '' }) => {
  return (
    <aside
      aria-label="Wellness disclaimer"
      className={`rounded-[22px] bg-[#FFFDF9]/75 backdrop-blur-sm shadow-[0_12px_32px_-16px_rgba(31,42,68,0.08)] px-5 py-4 flex items-start sm:items-center gap-3 text-xs text-[#55627D] print-card ${className}`}
    >
      <Info className="w-4 h-4 text-[#55627D] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <p className="leading-relaxed">{text}</p>
    </aside>
  );
};

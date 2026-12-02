import React from 'react';
import { Severity } from '../../types';

export interface SeverityBadgeProps {
  severity: Severity;
  label: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, label }) => {
  const styles: Record<Severity, string> = {
    light: 'bg-[#E8F3EC] text-[#225C38]',
    moderate: 'bg-[#FFE3CC] text-[#834317]',
    high: 'bg-[#FBE2DF] text-[#912E27]',
  };

  return (
    <span
      className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${styles[severity]}`}
    >
      {label}
    </span>
  );
};

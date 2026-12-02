import React from 'react';
import { Clock } from 'lucide-react';

export interface TimePickerProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  error?: string;
  autoFocus?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  id,
  label,
  value,
  onChange,
  helperText,
  error,
  autoFocus,
}) => {
  const inputId = id || React.useId();

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-[13px] font-semibold text-[#1F2A44]">
        {label}
      </label>
      <div
        className={`flex items-center gap-2.5 rounded-[18px] bg-[#F4EDE3] px-4 min-h-[48px] transition-all duration-200 ${
          error
            ? 'bg-[#FEF4F4] ring-2 ring-[#C94A4A]/50'
            : 'focus-within:bg-[#FFFDF9] focus-within:ring-4 focus-within:ring-[var(--dest-accent)]/25 focus-within:shadow-[0_10px_24px_-12px_rgba(31,42,68,0.12)]'
        }`}
      >
        <Clock className="w-4 h-4 text-[#55627D] shrink-0" aria-hidden="true" />
        <input
          id={inputId}
          type="time"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-sm font-semibold text-[#1F2A44] tabular-nums focus:outline-none min-h-[44px]"
        />
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#B83939]" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-[#55627D]">{helperText}</p>
      ) : null}
    </div>
  );
};

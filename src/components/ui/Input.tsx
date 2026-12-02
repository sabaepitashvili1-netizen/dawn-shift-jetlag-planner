import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  id,
  label,
  helperText,
  error,
  leftIcon,
  className = '',
  ...props
}) => {
  const inputId = id || React.useId();

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-semibold text-[#1F2A44]">
          {label}
        </label>
      )}
      <div
        className={`relative flex items-center rounded-[18px] bg-[#F4EDE3] transition-all duration-200 min-h-[48px] px-4 ${
          error
            ? 'bg-[#FEF4F4] ring-2 ring-[#C94A4A]/50'
            : 'focus-within:bg-[#FFFDF9] focus-within:ring-4 focus-within:ring-[var(--dest-accent)]/25 focus-within:shadow-[0_10px_24px_-12px_rgba(31,42,68,0.12)]'
        }`}
      >
        {leftIcon && (
          <span className="mr-2.5 text-[#55627D] shrink-0 flex items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full bg-transparent text-sm font-medium text-[#1F2A44] placeholder:text-[#7B869E] focus:outline-none tabular-nums min-h-[44px] ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#B83939]" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-[#55627D] tabular-nums">{helperText}</p>
      ) : null}
    </div>
  );
};

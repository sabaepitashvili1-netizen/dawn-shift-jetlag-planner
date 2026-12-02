import React from 'react';
import { HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../../lib/motion';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'subtle' | 'ghost' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) => {
  const reducedMotion = useReducedMotion();

  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF6EF] disabled:opacity-45 disabled:cursor-not-allowed';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--dest-accent)] text-[#1F2A44] hover:bg-[var(--dest-accent-hover)] shadow-[var(--shadow-button)] hover:shadow-[var(--shadow-button-hover)]',
    secondary:
      'bg-[#FFFDF9] text-[#1F2A44] hover:bg-white shadow-[0_10px_24px_-12px_rgba(31,42,68,0.14),0_2px_6px_-2px_rgba(31,42,68,0.05)] hover:shadow-[0_14px_28px_-12px_rgba(31,42,68,0.18),0_4px_10px_-2px_rgba(31,42,68,0.06)]',
    subtle:
      'bg-[#F4EDE3] text-[#1F2A44] hover:bg-[#ECE2D4]',
    ghost:
      'bg-transparent text-[#55627D] hover:text-[#1F2A44] hover:bg-[#1F2A44]/[0.04]',
    navy:
      'bg-[#1F2A44] text-white hover:bg-[#2A3859] shadow-[var(--shadow-navy)]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[44px] px-4 py-2 text-xs sm:text-[13px]',
    md: 'min-h-[44px] px-5 py-2.5 text-sm',
    lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-[15px]',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled || reducedMotion ? undefined : { y: -2 }}
      whileTap={disabled || reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: DURATION.micro, ease: EASE_DAWN }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

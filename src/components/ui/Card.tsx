import React from 'react';
import { HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../../lib/motion';

export interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  tone?: 'white' | 'navy' | 'peach' | 'subtle';
  interactive?: boolean;
  children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  tone = 'white',
  interactive = false,
  className = '',
  children,
  ...props
}) => {
  const reducedMotion = useReducedMotion();

  const tones: Record<NonNullable<CardProps['tone']>, string> = {
    white:
      'bg-[#FFFDF9] text-[#1F2A44] shadow-[var(--shadow-card)]',
    navy:
      'bg-[#1F2A44] text-white shadow-[var(--shadow-navy)]',
    peach:
      'bg-[#FFF0E2] text-[#1F2A44]',
    subtle:
      'bg-[#FFFDF9]/80 backdrop-blur-md text-[#1F2A44] shadow-[var(--shadow-card)]',
  };

  const hoverShadow =
    tone === 'white' || tone === 'subtle' ? 'hover:shadow-[var(--shadow-card-hover)]' : '';

  return (
    <motion.div
      whileHover={
        interactive && !reducedMotion ? { y: -3 } : undefined
      }
      transition={{ duration: DURATION.micro, ease: EASE_DAWN }}
      className={`rounded-[28px] transition-shadow duration-200 ${tones[tone]} ${
        interactive ? hoverShadow : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

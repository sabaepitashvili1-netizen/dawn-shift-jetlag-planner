import React from 'react';
import { AlertCircle, Info, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../../lib/motion';
import { ToastMessage } from '../../types';

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const reducedMotion = useReducedMotion();

  const toneStyles = {
    success: 'bg-[#1F2A44] text-white shadow-[var(--shadow-navy)]',
    error: 'bg-[#FEF4F4] text-[#8F2424] shadow-[var(--shadow-card-hover)]',
    info: 'bg-[#FFFDF9] text-[#1F2A44] shadow-[var(--shadow-card-hover)]',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm w-[calc(100%-3rem)] pointer-events-none no-print"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
            className={`pointer-events-auto flex items-start gap-3.5 p-4 rounded-[22px] ${toneStyles[toast.tone]}`}
          >
            {toast.tone === 'success' ? (
              <span className="w-6 h-6 rounded-full bg-[#E8A24A]/20 flex items-center justify-center shrink-0 mt-0.5">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="w-4 h-4 text-[#F2C46D]"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M4.5 10.5L8.2 14L15.5 6.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, delay: 0.1, ease: EASE_DAWN }}
                  />
                </svg>
              </span>
            ) : toast.tone === 'error' ? (
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5 text-[#C94A4A]"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="w-5 h-5 shrink-0 mt-0.5 text-[#55627D]"
                aria-hidden="true"
              />
            )}

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    toast.tone === 'success' ? 'text-white/75' : 'text-[#55627D]'
                  }`}
                >
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="min-h-[36px] min-w-[36px] -m-1 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

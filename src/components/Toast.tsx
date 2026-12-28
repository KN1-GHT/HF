import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SuccessCheck } from './fx/SuccessCheck';

export interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center pr-16 sm:pr-0"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 28, scale: 0.9, filter: 'blur(8px)' }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              transitionEnd: { filter: 'none' },
              transition: { type: 'spring', stiffness: 300, damping: 24 },
            }}
            // Leaves faster than it arrives.
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.95,
              filter: 'blur(6px)',
              transition: { duration: 0.13, ease: 'easeIn' },
            }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl on-light bg-paper py-3 pr-3 pl-4 text-ink shadow-overlay"
          >
            <SuccessCheck />
            <p className="text-[13px] leading-snug font-medium text-ink">
              {toast.text}
            </p>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  onDismiss();
                }}
                className="tap-area ml-1 shrink-0 text-[13px] font-bold text-ochre underline underline-offset-4 transition-colors hover:text-ink"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="tap-area grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-navy/10 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

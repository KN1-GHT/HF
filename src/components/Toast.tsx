import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';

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
    <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex max-w-sm justify-end">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-3 border border-[#D9B063]/35 bg-[#0B192C] px-4 py-3 text-white shadow-[0_18px_40px_rgba(7,18,32,0.38)]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D9B063]" />
            <p className="text-xs leading-snug text-white/90">{toast.text}</p>

            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  onDismiss();
                }}
                className="ml-1 shrink-0 border-b border-[#D9B063] text-[10.5px] font-semibold tracking-[0.12em] text-[#D9B063] uppercase transition hover:text-white"
              >
                {toast.actionLabel}
              </button>
            )}

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="ml-1 text-white/50 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


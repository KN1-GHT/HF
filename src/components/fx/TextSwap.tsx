import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';

// A leftover blur(0px) still costs the browser work on every frame.
const CLEAR_FILTER = { filter: 'none' };

interface SwapProps {
  /** Changing the key swaps the content. */
  swapKey: string;
  children: ReactNode;
  className?: string;
}

/** Cross-fades one label into the next through a soft blur. */
export function TextSwap({ swapKey, children, className = '' }: SwapProps) {
  return (
    <span className={`inline-grid justify-items-center ${className}`}>
      <AnimatePresence initial={false}>
        <motion.span
          key={swapKey}
          className="inline-flex items-center gap-2 [grid-area:1/1]"
          initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: CLEAR_FILTER }}
          exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Swaps one icon for another with a scale and blur. */
export function IconSwap({ swapKey, children, className = '' }: SwapProps) {
  return (
    <span className={`inline-grid place-items-center ${className}`}>
      <AnimatePresence initial={false}>
        <motion.span
          key={swapKey}
          className="grid place-items-center [grid-area:1/1]"
          initial={{ opacity: 0, scale: 0.4, filter: 'blur(5px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: CLEAR_FILTER }}
          exit={{ opacity: 0, scale: 0.4, filter: 'blur(5px)' }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

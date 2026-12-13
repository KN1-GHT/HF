import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface TextRevealProps {
  lines: ReactNode[];
  className?: string;
  /** Play on mount rather than when scrolled into view. */
  immediate?: boolean;
}

const SHOWN = {
  opacity: 1,
  y: 0,
  filter: 'blur(0px)',
  transitionEnd: { filter: 'none' },
};

/** Reveals text line by line, each line trailing the one above. */
export function TextReveal({
  lines,
  className = '',
  immediate = false,
}: TextRevealProps) {
  return (
    <span className={`block ${className}`}>
      {lines.map((line, idx) => (
        <motion.span
          // Lines are static per mount, so position identifies them.
          key={idx}
          className="block"
          initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
          {...(immediate
            ? { animate: SHOWN }
            : { whileInView: SHOWN, viewport: { once: true, amount: 0.4 } })}
          transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {line}
        </motion.span>
      ))}
    </span>
  );
}

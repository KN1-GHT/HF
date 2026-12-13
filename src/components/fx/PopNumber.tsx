import { AnimatePresence, motion } from 'framer-motion';

interface PopNumberProps {
  value: string | number;
  className?: string;
}

/** Pops in only the characters that changed, staggered left to right. */
export function PopNumber({ value, className = '' }: PopNumberProps) {
  const text = String(value);
  const chars = [...text];

  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      <span className="sr-only">{text}</span>
      {chars.map((char, idx) => (
        // Keyed from the right so units stay units when the number grows.
        <span
          key={chars.length - idx}
          aria-hidden="true"
          className="inline-grid whitespace-pre"
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={char}
              className="[grid-area:1/1]"
              initial={{ opacity: 0, y: '0.55em', filter: 'blur(3px)' }}
              animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transitionEnd: { filter: 'none' },
                transition: {
                  type: 'spring',
                  stiffness: 480,
                  damping: 24,
                  delay: idx * 0.035,
                },
              }}
              exit={{
                opacity: 0,
                y: '-0.45em',
                filter: 'blur(3px)',
                transition: { duration: 0.12 },
              }}
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

import { motion } from 'framer-motion';

/** A badge that resolves out of a heavy blur, then draws its check. */
export function SuccessCheck({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      initial={{ opacity: 0, scale: 0.4, rotate: -40, filter: 'blur(10px)' }}
      animate={{
        opacity: 1,
        scale: 1,
        rotate: 0,
        filter: 'blur(0px)',
        transitionEnd: { filter: 'none' },
      }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <circle cx="12" cy="12" r="11" fill="var(--color-success)" />
      <motion.path
        d="M7.2 12.4l3.2 3.2 6.4-6.8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.22, ease: 'easeOut' }}
      />
    </motion.svg>
  );
}

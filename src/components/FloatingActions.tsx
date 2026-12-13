import { motion } from 'framer-motion';
import { ArrowUp, Plus, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useEscape } from '../hooks/useEscape';

interface FloatingActionsProps {
  onOpenQuiz: () => void;
  onOpenSearch: () => void;
  onBackToTop: () => void;
}

export function FloatingActions({
  onOpenQuiz,
  onOpenSearch,
  onBackToTop,
}: FloatingActionsProps) {
  const [open, setOpen] = useState(false);
  // The liquid filter only runs while blobs are out or on their way back.
  const [liquid, setLiquid] = useState(false);
  useEscape(open, () => setOpen(false));

  const actions = [
    { label: 'Find your scent', icon: Sparkles, x: 0, y: -76, run: onOpenQuiz },
    { label: 'Search fragrances', icon: Search, x: -56, y: -56, run: onOpenSearch },
    { label: 'Back to top', icon: ArrowUp, x: -76, y: 0, run: onBackToTop },
  ];

  const transitionFor = (idx: number) => ({
    type: 'spring' as const,
    stiffness: 300,
    damping: 21,
    delay: open ? idx * 0.045 : 0,
  });

  return (
    <div
      className="fixed right-4 bottom-5 z-40 h-12 w-12 sm:right-6 sm:bottom-7"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter id="hf-goo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix
            in="blur"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
          />
        </filter>
      </svg>

      {/* Blobs sit in one filtered layer, so they stretch apart like liquid. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 h-44 w-44"
        style={{ filter: open || liquid ? 'url(#hf-goo)' : undefined }}
      >
        {actions.map((action, idx) => (
          <motion.span
            key={action.label}
            className="absolute top-28 left-28 h-12 w-12 rounded-full bg-sand"
            initial={false}
            animate={{
              x: open ? action.x : 0,
              y: open ? action.y : 0,
              scale: open ? 1 : 0.7,
            }}
            transition={transitionFor(idx)}
            onAnimationComplete={() => setLiquid(open)}
          />
        ))}
        <span className="absolute top-28 left-28 h-12 w-12 rounded-full bg-sand" />
      </div>

      {actions.map((action, idx) => {
        const Icon = action.icon;
        return (
          <motion.button
            key={action.label}
            type="button"
            inert={!open}
            aria-label={action.label}
            title={action.label}
            onClick={() => {
              setOpen(false);
              action.run();
            }}
            className="absolute inset-0 grid place-items-center rounded-full text-night"
            initial={false}
            animate={{
              x: open ? action.x : 0,
              y: open ? action.y : 0,
              opacity: open ? 1 : 0,
            }}
            transition={transitionFor(idx)}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
          </motion.button>
        );
      })}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className="absolute inset-0 grid place-items-center rounded-full text-night"
      >
        <motion.span
          initial={false}
          animate={{ rotate: open ? 135 : 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        >
          <Plus className="h-5 w-5" strokeWidth={2.2} />
        </motion.span>
      </button>
    </div>
  );
}

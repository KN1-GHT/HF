import { motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useState } from 'react';

interface LikeButtonProps {
  liked: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}

// Uneven angles and distances, so the burst looks scattered rather than ringed.
const PARTICLES = [
  { angle: -100, distance: 27, size: 5, color: '#B3372B' },
  { angle: -58, distance: 20, size: 4, color: '#D4AE7A' },
  { angle: -22, distance: 30, size: 4, color: '#E08A7F' },
  { angle: 24, distance: 21, size: 5, color: '#B3372B' },
  { angle: 66, distance: 28, size: 3, color: '#D4AE7A' },
  { angle: 112, distance: 19, size: 4, color: '#E08A7F' },
  { angle: 151, distance: 29, size: 5, color: '#B3372B' },
  { angle: 203, distance: 22, size: 3, color: '#D4AE7A' },
].map(({ angle, distance, ...rest }) => ({
  ...rest,
  x: Math.cos((angle * Math.PI) / 180) * distance,
  y: Math.sin((angle * Math.PI) / 180) * distance,
}));

export function LikeButton({
  liked,
  onToggle,
  label,
  className = '',
}: LikeButtonProps) {
  const [burst, setBurst] = useState(0);
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={label}
      onClick={() => {
        if (!liked) setBurst((n) => n + 1);
        onToggle();
      }}
      className={`relative grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-[0_2px_8px_rgb(112_80_30/0.16)] transition-colors hover:bg-white ${
        liked ? 'text-danger' : 'text-ink'
      } ${className}`}
    >
      <motion.span
        key={burst}
        initial={burst === 0 ? false : { scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 13 }}
      >
        <Heart
          className="h-4 w-4"
          strokeWidth={1.9}
          fill={liked ? 'currentColor' : 'none'}
        />
      </motion.span>
      {burst > 0 && !prefersReduced && (
        <span
          key={`burst-${burst}`}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2"
        >
          {PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                marginLeft: -p.size / 2,
                marginTop: -p.size / 2,
                backgroundColor: p.color,
              }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ x: p.x, y: p.y, scale: [0, 1, 0], opacity: 1 }}
              transition={{ duration: 0.6, delay: idx * 0.012, ease: 'easeOut' }}
            />
          ))}
        </span>
      )}
    </button>
  );
}

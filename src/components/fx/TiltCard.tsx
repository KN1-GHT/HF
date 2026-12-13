import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useState, type PointerEvent, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt in degrees. */
  max?: number;
}

const SPRING = { stiffness: 260, damping: 24 };

/** Leans towards the cursor, with a glare that sits under it. Mouse only. */
export function TiltCard({ children, className = '', max = 6 }: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const [hasGlare, setHasGlare] = useState(false);
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);

  const handleMove = (e: PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHasGlare(true);
    glareX.set(x);
    glareY.set(y);
    rotateY.set((x / rect.width - 0.5) * 2 * max);
    rotateX.set((0.5 - y / rect.height) * 2 * max);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    setHasGlare(false);
  };

  return (
    <motion.article
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      // A resting card drops its transform, so it is not kept as a 3D layer.
      transformTemplate={(_, generated) =>
        rotateX.get() === 0 && rotateY.get() === 0 ? 'none' : generated
      }
      className={`tilt-card relative ${className}`}
    >
      {children}
      {hasGlare && (
        <span aria-hidden="true" className="card-glare">
          <motion.span style={{ x: glareX, y: glareY }} />
        </span>
      )}
    </motion.article>
  );
}

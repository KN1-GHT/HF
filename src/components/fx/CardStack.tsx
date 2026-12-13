import { motion } from 'framer-motion';

// Last in the list is drawn on top.
const POSES = [
  { rest: { x: -5, rotate: -4 }, fanned: { x: -74, y: 8, rotate: -13 } },
  { rest: { x: 5, rotate: 5 }, fanned: { x: 74, y: 8, rotate: 13 } },
  { rest: { x: 0, rotate: 0 }, fanned: { x: 0, y: -6, rotate: 0 } },
];

/** Three stacked pictures that fan out on hover, with a springy overshoot. */
export function CardStack({ images }: { images: string[] }) {
  return (
    <motion.div
      aria-hidden="true"
      initial="rest"
      animate="rest"
      whileHover="fanned"
      whileTap="fanned"
      className="relative h-28 w-60"
    >
      {images.slice(0, POSES.length).map((src, idx) => (
        <motion.img
          key={src}
          src={src}
          alt=""
          variants={{ rest: { y: 0, ...POSES[idx].rest }, fanned: POSES[idx].fanned }}
          transition={{ type: 'spring', stiffness: 380, damping: 14 }}
          className="absolute top-0 left-1/2 -ml-14 h-28 w-28 rounded-2xl border-4 border-paper bg-well object-cover shadow-card"
        />
      ))}
    </motion.div>
  );
}

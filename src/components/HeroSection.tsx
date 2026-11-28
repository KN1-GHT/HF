import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import { useRef } from 'react';

interface HeroSectionProps {
  onExplore: () => void;
}

export function HeroSection({ onExplore }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative h-[calc(100svh-4rem)] min-h-[540px] max-h-[760px] w-full overflow-hidden bg-[#0E0F11]"
    >
      {/* Parallax Backdrop */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={`${import.meta.env.BASE_URL}images/hero-spring.jpg`}
          alt="Spring botanical perfumery flatlay with cedarwood, iris, and apothecary glass"
          className="h-full w-full object-cover object-center brightness-[0.82]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/65" />
      </motion.div>

      {/* Center Display Headline */}
      <motion.div
        style={prefersReduced ? undefined : { y: textY, opacity: textOpacity }}
        className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mb-3 text-[11px] font-medium tracking-[0.38em] text-[#E6D7BA] uppercase"
        >
          Seasonal Curation • Kathmandu
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-[72px] leading-none font-normal tracking-tight text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)] sm:text-[108px] lg:text-[132px]"
        >
          Spring
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28 }}
          className="mt-4 max-w-md text-[12px] tracking-[0.26em] text-white/85 uppercase sm:text-[13px]"
        >
          Cedar, Velvet Iris &amp; Crisp Botanical Air
        </motion.p>
      </motion.div>

      {/* Bottom-left Action Pills */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.4 }}
        className="absolute bottom-6 left-5 z-20 flex flex-wrap items-center gap-2.5 sm:bottom-8 sm:left-10"
      >
        <a
          href="#spring-curation"
          onClick={(e) => {
            e.preventDefault();
            onExplore();
          }}
          className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-black/55 px-4 py-2 text-[11px] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-md transition-all hover:border-[#D9B063] hover:bg-black/75"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D9B063]" />
          <span>Explore Spring</span>
        </a>

      </motion.div>

      {/* Subtle Scroll Cue */}
      <a
        href="#spring-curation"
        onClick={(e) => {
          e.preventDefault();
          onExplore();
        }}
        aria-label="Scroll to seasonal highlights"
        className="absolute right-6 bottom-6 z-20 hidden items-center gap-2 text-[11px] tracking-[0.2em] text-white/75 uppercase transition-colors hover:text-white sm:inline-flex"
      >
        <span>Scroll</span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </motion.span>
      </a>
    </section>
  );
}


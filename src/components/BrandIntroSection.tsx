import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { Reveal } from './Reveal';

export function BrandIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const bottleY = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const bottleRotate = useTransform(scrollYProgress, [0, 1], [3, -2]);

  return (
    <section
      id="brand-story"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0B192C] py-16 text-white sm:py-24"
    >
      {/* Subtle botanical leaf silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        className="pointer-events-none absolute -bottom-12 -left-16 h-64 w-64 text-white/[0.04]"
        fill="currentColor"
      >
        <path d="M160 20c-45 60-90 120-90 190 0 42 35 80 90 90 55-10 90-48 90-90 0-70-45-130-90-190Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 380 380"
        className="pointer-events-none absolute top-4 right-1/4 h-80 w-80 text-white/[0.035]"
        fill="currentColor"
      >
        <path d="M40 340C120 280 220 180 320 40c-30 120-85 210-165 275-35 28-75 38-115 25Z" />
      </svg>

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
        {/* Left Copy */}
        <div className="lg:col-span-7">
          <Reveal>
            <div className="flex items-center gap-2 text-lg font-medium text-white/90 sm:text-xl">
              <span>Introduction to</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#D9B063]" fill="currentColor">
                <path d="M19 3C11 3 5 9 5 17c0 1.4.2 2.7.6 3.9 1.2.4 2.5.6 3.9.6 8 0 14-6 14-14 0-1.5-.2-3-.5-4.5Zm-9.5 15c2.2-3.5 5.4-6.7 9-9-3.6 2.3-6.8 5.5-9 9Z" />
              </svg>
            </div>
            <h2 className="mt-1 font-serif text-4xl font-semibold tracking-tight text-[#D9B063] sm:text-5xl">
              Himalayan Fragrance
            </h2>
          </Reveal>

          <Reveal delay={0.12} className="mt-7 flex items-start gap-4">
            <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-[#D9B063]" />
            <div className="space-y-4 text-[13.5px] leading-relaxed text-white/80">
              <p>
                Welcome to Himalayan Fragrance, your bridge between global luxury
                perfumery and refined taste in Nepal. We curate iconic houses,
                rare niche creations, and beloved Middle Eastern compositions
                with an unwavering standard of authenticity.
              </p>
              <p>
                Every bottle, discovery decant, and bespoke gift set is 100%
                authentic and handled with care from provenance to doorstep.
                Whether discovering a quiet daily signature or a bold evening
                extrait, our scent specialists guide you to what resonates with
                your mood, climate, and story.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.22}>
            <p className="mt-8 font-serif text-2xl leading-snug font-medium text-white sm:text-[28px]">
              Step into the world of luxury perfumery—
              <br />
              <span className="text-[#D9B063]">expertly curated</span> for Nepal.
            </p>
          </Reveal>
        </div>

        {/* Right Floating Signature Bottle */}
        <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D9B063]/10 blur-3xl lg:left-2/3"
          />
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { y: bottleY, rotate: bottleRotate }
            }
            className="relative w-64 overflow-hidden rounded-sm border border-[#D9B063]/30 shadow-[0_30px_70px_rgba(0,0,0,0.55)] sm:w-80 will-change-transform"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/hf-signature-bottle.jpg`}
              alt="Himalayan Fragrance Signature Amber Bottle"
              className="h-auto w-full object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}


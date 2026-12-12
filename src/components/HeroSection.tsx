import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface HeroSectionProps {
  onExplore: () => void;
}

const HERO_SLIDES = [
  {
    title: 'EXPERIENCE PARADISE IN EVERY SPRAY',
    brand: 'HIMALAYAN FRAGRANCE',
    copy: 'Discover a fragrance that feels entirely your own.',
  },
  {
    title: 'FIND YOUR NEXT SIGNATURE SCENT',
    brand: 'THE SPRING EDIT',
    copy: 'Rare compositions, thoughtfully curated for every day.',
  },
  {
    title: 'LET EVERY NOTE TELL A STORY',
    brand: 'SCENT, REIMAGINED',
    copy: 'Explore a world of expressive, unforgettable fragrances.',
  },
];

export function HeroSection({ onExplore }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const prefersReduced = useReducedMotion();
  const slide = HERO_SLIDES[activeSlide];

  const changeSlide = (direction: -1 | 1) => {
    setActiveSlide((current) =>
      (current + direction + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };

  return (
    <section
      id="top"
      className="relative isolate flex h-[460px] min-h-[430px] items-center overflow-hidden bg-[#10243B] text-white"
    >
      <img
        src={`${import.meta.env.BASE_URL}images/hero-spring.jpg`}
        alt=""
        aria-hidden="true"
        className="absolute inset-y-0 left-[33%] -z-10 h-full w-[34%] max-w-[520px] object-cover object-center opacity-75 [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0C1A2B] via-[#10243B]/35 to-[#0C1A2B]" />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-12 py-16 sm:px-16 md:grid-cols-[1.05fr_0.8fr] lg:grid-cols-[1.1fr_0.9fr_0.9fr] lg:gap-10 lg:px-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.title}
            initial={prefersReduced ? false : { opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: 18 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <p className="mb-4 text-[10px] font-semibold tracking-[0.3em] text-[#E8C9D8] uppercase sm:text-xs">
              {slide.brand}
            </p>
            <h1 className="max-w-[440px] font-serif text-4xl leading-[0.9] font-normal tracking-[0.015em] text-white sm:text-5xl lg:text-[3.6rem]">
              {slide.title}
            </h1>
          </motion.div>
        </AnimatePresence>

        <div className="hidden lg:block" aria-hidden="true" />

        <div className="relative z-10 max-w-sm lg:justify-self-end">
          <p className="font-sans text-xl leading-snug tracking-[0.08em] text-[#F0DCE6] sm:text-2xl">
            {slide.copy}
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-8 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-white uppercase transition-colors hover:text-[#E8C9D8]"
          >
            <span>Explore the collection</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => changeSlide(-1)}
        aria-label="Previous featured fragrance"
        className="absolute top-1/2 left-5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white/85 transition hover:bg-white/10 hover:text-white sm:left-7"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => changeSlide(1)}
        aria-label="Next featured fragrance"
        className="absolute top-1/2 right-5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white/85 transition hover:bg-white/10 hover:text-white sm:right-7"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div className="absolute right-0 bottom-6 left-0 flex justify-center gap-2">
        {HERO_SLIDES.map((item, index) => (
          <button
            key={item.brand}
            type="button"
            aria-label={`Show featured slide ${index + 1}`}
            aria-current={index === activeSlide}
            onClick={() => setActiveSlide(index)}
            className={`h-1.5 rounded-full transition-all ${
              index === activeSlide
                ? 'w-5 bg-[#E8C9D8]'
                : 'w-1.5 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

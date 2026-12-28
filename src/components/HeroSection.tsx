import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ChevronOpen } from './fx/ChevronOpen';
import { TextReveal } from './fx/TextReveal';

interface HeroSectionProps {
  onExplore: () => void;
}

const HERO_SLIDES = [
  {
    title: ['Experience', 'Paradise', 'in every', 'spray.'],
    brand: 'Himalayan Fragrance',
    copy: ['Authentic', 'bottles, and', 'decants from', 'just 3 ml.'],
  },
  {
    title: ['Find your', 'next', 'signature', 'scent.'],
    brand: 'The Spring Edit',
    copy: ['Rare', 'compositions,', 'curated for', 'every day.'],
  },
  {
    title: ['Let every', 'note', 'tell a', 'story.'],
    brand: 'Scent, Reimagined',
    copy: ['Explore', 'expressive,', 'unforgettable', 'fragrances.'],
  },
];

const ARROW =
  'absolute top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/80 text-white transition-colors hover:bg-white hover:text-night md:grid';

export function HeroSection({ onExplore }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = HERO_SLIDES[activeSlide];

  const changeSlide = (direction: -1 | 1) => {
    setActiveSlide(
      (current) => (current + direction + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="hero-backdrop relative isolate overflow-hidden text-white"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-y-6 px-5 pt-10 pb-16 sm:px-8 md:h-[540px] md:grid-cols-[1.37fr_min(372px,27vw)_1fr] md:gap-x-4 md:px-[72px] md:py-0 lg:px-[94px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide}
            exit={{ opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.18 }}
          >
            <h1 className="font-hero text-[clamp(42px,13.5vw,64px)] leading-[0.88] whitespace-nowrap uppercase [-webkit-text-stroke:0.016em_currentColor] md:text-[clamp(39px,5vw,72px)] md:leading-[0.865]">
              <TextReveal immediate lines={slide.title} />
            </h1>
            <p className="mt-5 font-hero-sans text-lg font-semibold tracking-[0.07em] text-orchid uppercase md:text-[clamp(14px,1.8vw,26px)] md:leading-tight">
              <TextReveal immediate lines={[slide.brand]} />
            </p>
          </motion.div>
        </AnimatePresence>

        <motion.img
          src={`${import.meta.env.BASE_URL}images/figma/hero-bottle.webp`}
          alt="Amber perfume bottle framed by palm leaves and frangipani flowers"
          width={760}
          height={940}
          fetchPriority="high"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto h-auto w-[min(72vw,300px)] md:w-full md:-translate-y-[30px]"
        />

        <div className="md:text-right">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeSlide}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.18 }}
              className="font-hero-sans text-2xl leading-[1.15] tracking-[0.05em] whitespace-nowrap text-orchid md:text-[clamp(20px,2.3vw,33px)] md:leading-[1.03]"
            >
              <TextReveal immediate lines={slide.copy} />
            </motion.p>
          </AnimatePresence>
          <button
            type="button"
            onClick={onExplore}
            className="cta mt-7 inline-flex h-[51px] items-center gap-2 rounded-md bg-sand px-7 text-[15px] font-bold tracking-[0.06em] text-night uppercase transition-colors hover:bg-sand-light md:mt-10"
          >
            Buy now
            <ChevronOpen className="h-5 w-5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => changeSlide(-1)}
        aria-label="Previous slide"
        className={`${ARROW} left-[30px]`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => changeSlide(1)}
        aria-label="Next slide"
        className={`${ARROW} right-[30px]`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto flex max-w-[1440px] justify-center md:bottom-5 md:justify-end md:px-[72px] lg:px-[94px]">
        {HERO_SLIDES.map((item, index) => (
          <button
            key={item.brand}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === activeSlide}
            onClick={() => setActiveSlide(index)}
            className="group/dot pointer-events-auto tap-area grid h-6 w-6 place-items-center max-md:-my-2 max-md:h-10 max-md:w-8 md:w-4"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                index === activeSlide
                  ? 'bg-white'
                  : 'bg-white/35 group-hover/dot:bg-white/70'
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

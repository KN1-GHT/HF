import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { FRAGRANCE_FAMILIES } from '../data/fragrances';
import type { FragranceFamilyId } from '../types/fragrance';
import { Reveal } from './Reveal';
import { ScentNoteBadge } from './ScentNoteBadge';

interface FragranceFamilySpotlightProps {
  onExploreFamily: (family: FragranceFamilyId) => void;
}

export function FragranceFamilySpotlight({
  onExploreFamily,
}: FragranceFamilySpotlightProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = FRAGRANCE_FAMILIES[activeIndex];

  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % FRAGRANCE_FAMILIES.length);
  const handlePrev = () =>
    setActiveIndex(
      (prev) => (prev - 1 + FRAGRANCE_FAMILIES.length) % FRAGRANCE_FAMILIES.length,
    );

  return (
    <section
      id="fragrance-family"
      className="bg-white py-10 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden bg-[#12110F] shadow-[0_24px_60px_rgba(18,16,12,0.16)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeInOut' }}
                className="relative grid min-h-[380px] grid-cols-1 md:grid-cols-12"
              >
                {/* Left / Background Editorial Image */}
                <div className="relative h-64 md:col-span-7 md:h-[420px]">
                  <img
                    src={activeSlide.image}
                    alt={`${activeSlide.title} fragrance family`}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/45" />
                </div>

                {/* Right Editorial Floating Card */}
                <div className="flex items-center justify-center bg-[#181512] p-5 md:col-span-5 md:bg-transparent md:p-0">
                  <motion.div
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.08 }}
                    className="relative z-10 w-full bg-[#FAF6EF] p-6 shadow-[0_18px_40px_rgba(0,0,0,0.22)] sm:p-8 md:-ml-16 md:mr-8"
                  >
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E7537] uppercase">
                      {activeSlide.label}
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-semibold tracking-wide text-[#1C1A17]">
                      {activeSlide.title}
                    </h2>

                    {/* 6 Notes */}
                    <div className="mt-4 grid grid-cols-6 gap-1.5">
                      {activeSlide.notes.map((note) => (
                        <ScentNoteBadge key={note.name} note={note} compact />
                      ))}
                    </div>

                    <p className="mt-4 text-[12.5px] leading-relaxed text-[#575047]">
                      {activeSlide.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => onExploreFamily(activeSlide.id)}
                      className="mt-5 inline-flex items-center justify-center bg-[#171614] px-6 py-2.5 text-[10.5px] font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#8F6523]"
                    >
                      {activeSlide.ctaLabel}
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Carousel Controls + Pagination Dots */}
            <div className="absolute right-0 bottom-3 left-0 z-20 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous fragrance family"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white/80 backdrop-blur-sm transition hover:bg-black/75 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5">
                {FRAGRANCE_FAMILIES.map((family, idx) => (
                  <button
                    key={family.id}
                    type="button"
                    aria-label={`Show ${family.title} family`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? 'w-5 bg-[#D9B063]'
                        : 'w-1.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next fragrance family"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white/80 backdrop-blur-sm transition hover:bg-black/75 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}


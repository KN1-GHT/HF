import { motion } from 'framer-motion';
import type { SectionDefinition } from '../hooks/useSectionScroll';

interface SectionDotsProps {
  sections: SectionDefinition[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function SectionDots({
  sections,
  activeIndex,
  onSelect,
}: SectionDotsProps) {
  const activeId = sections[activeIndex]?.id;
  const onDarkSection = activeId === 'top' || activeId === 'brand-story' || activeId === 'closing';

  return (
    <nav
      aria-label="Section progress"
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex lg:right-6"
    >
      {sections.map((sec, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex items-center gap-2.5 py-0.5 focus:outline-none"
          >
            <span
              className={`pointer-events-none rounded-sm px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase opacity-0 transition-all duration-200 group-hover:opacity-100 ${
                onDarkSection
                  ? 'bg-black/65 text-[#FAF8F5] backdrop-blur-sm'
                  : 'bg-[#1C1A17] text-white'
              }`}
            >
              {sec.label}
            </span>

            <span className="relative flex h-4 w-4 items-center justify-center">
              {isActive ? (
                <motion.span
                  layoutId="section-dot-active"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="h-3 w-1.5 rounded-full bg-[#C49343] shadow-[0_0_10px_rgba(196,147,67,0.55)]"
                />
              ) : (
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-200 group-hover:scale-125 ${
                    onDarkSection
                      ? 'bg-white/40 group-hover:bg-[#D9B063]'
                      : 'bg-[#1C1A17]/25 group-hover:bg-[#8F6523]'
                  }`}
                />
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}


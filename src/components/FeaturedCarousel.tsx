import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { SPRING_HIGHLIGHTS } from '../data/fragrances';
import type { Fragrance } from '../types/fragrance';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

interface FeaturedCarouselProps {
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onQuickView: (fragrance: Fragrance) => void;
}

export function FeaturedCarousel({
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: FeaturedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollRatio, setScrollRatio] = useState(0);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollRatio(0);
      return;
    }
    setScrollRatio(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  const scrollByCard = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 560);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="spring-curation"
      className="relative bg-white py-9 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A87628] uppercase">
              Spring Edit 2026
            </span>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1A17] sm:text-3xl">
              Seasonal Highlights
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard('left')}
              aria-label="Scroll seasonal highlights left"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DBCC] bg-[#FAF8F5] text-[#1C1A17] transition-colors hover:border-[#C49343] hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('right')}
              aria-label="Scroll seasonal highlights right"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DBCC] bg-[#FAF8F5] text-[#1C1A17] transition-colors hover:border-[#C49343] hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>

        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar -mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4"
        >
          {SPRING_HIGHLIGHTS.map((fragrance, idx) => (
            <Reveal
              key={fragrance.id}
              delay={idx * 0.06}
              className="w-[260px] shrink-0 snap-start sm:w-[272px]"
            >
              <ProductCard
                fragrance={fragrance}
                isWishlisted={wishlist.includes(fragrance.id)}
                editorial
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onQuickView={onQuickView}
              />
            </Reveal>
          ))}
        </div>

        {/* Subtle Carousel Scroll Track */}
        <div className="mx-auto mt-3 h-[2px] w-40 overflow-hidden rounded-full bg-[#ECE4D8]">
          <div
            className="h-full bg-[#C49343] transition-transform duration-150"
            style={{
              width: '40%',
              transform: `translateX(${scrollRatio * 150}%)`,
            }}
          />
        </div>
      </div>
    </section>
  );
}


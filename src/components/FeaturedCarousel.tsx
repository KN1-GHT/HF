import { useCallback, useEffect, useRef, useState } from 'react';
import { SPRING_HIGHLIGHTS } from '../data/fragrances';
import type { BagChoice } from '../data/catalogDetails';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { ArrowButtons } from './fx/ArrowButtons';
import { TextReveal } from './fx/TextReveal';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

interface FeaturedCarouselProps {
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  onOpenFamily: (family: FragranceFamilyId) => void;
}

export function FeaturedCarousel({
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onOpenFamily,
}: FeaturedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    setEdges((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end },
    );
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  return (
    <section id="spring-curation" className="bg-coal py-11">
      <div className="page-shell flex items-center justify-between gap-4">
        <h2 className="font-display text-[34px] leading-[1.1] text-ink sm:text-[42px]">
          <TextReveal lines={['Seasonal highlights']} />
        </h2>
        <ArrowButtons
          label="seasonal highlights"
          canPrev={!edges.start}
          canNext={!edges.end}
          onPrev={() => scrollByCards(-1)}
          onNext={() => scrollByCards(1)}
        />
      </div>

      {/* Bleeds to the screen edge while the first card keeps the page margin. */}
      <div
        ref={trackRef}
        onScroll={updateEdges}
        className="no-scrollbar bleed-track mt-1 flex snap-x gap-[22px] overflow-x-auto py-4"
      >
        {SPRING_HIGHLIGHTS.map((fragrance, idx) => (
          <Reveal
            key={fragrance.id}
            delay={Math.min(idx, 4) * 0.06}
            className="w-[min(315px,82%)] shrink-0 snap-start"
          >
            <ProductCard
              fragrance={fragrance}
              isWishlisted={wishlist.includes(fragrance.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToBag={onAddToBag}
              onOpenProduct={onOpenProduct}
              onOpenFamily={onOpenFamily}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

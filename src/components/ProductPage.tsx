import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { formatNpr } from '../data/fragrances';
import type { Fragrance } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { LikeButton } from './fx/LikeButton';
import { ScentProfile } from './ScentProfile';

interface ProductPageProps {
  fragrance: Fragrance;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onBackToShop: () => void;
}

export function ProductPage({
  fragrance,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onBackToShop,
}: ProductPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const homeTitle = document.title;
    document.title = `${fragrance.name} by ${fragrance.brand} — Himalayan Fragrance`;
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = homeTitle;
    };
  }, [fragrance]);

  return (
    <article className="page-shell pt-6 pb-16">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 py-2 text-[13px] font-semibold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        All perfumes
      </button>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <div className="relative rounded-xl bg-well p-6 lg:sticky lg:top-[108px]">
            <div className="h-72 sm:h-96 lg:h-[460px]">
              <BottleVisual
                src={fragrance.image}
                alt={`${fragrance.brand} ${fragrance.name} bottle`}
                brand={fragrance.brand}
                name={fragrance.name}
              />
            </div>
            <span className="on-light absolute top-4 right-4">
              <LikeButton
                liked={isWishlisted}
                onToggle={() => onToggleWishlist(fragrance.id)}
                label={`Save ${fragrance.brand} ${fragrance.name} to wishlist`}
              />
            </span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="text-[13px] font-bold text-ochre uppercase">{fragrance.brand}</p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-4xl leading-tight font-bold text-ink outline-none sm:text-5xl"
          >
            {fragrance.name}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {fragrance.concentration} • {fragrance.volume}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <p className="text-2xl font-semibold text-ink">{formatNpr(fragrance.priceNpr)}</p>
            <button
              type="button"
              onClick={() => onAddToBag(fragrance)}
              className="flex h-12 items-center justify-center gap-2 rounded-md bg-action px-7 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover max-sm:w-full"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to collection
            </button>
          </div>

          <ScentProfile key={fragrance.id} fragrance={fragrance} />
        </div>
      </div>
    </article>
  );
}

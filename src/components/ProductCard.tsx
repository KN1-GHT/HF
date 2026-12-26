import { ArrowRight } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { sizesOf } from '../data/catalogDetails';
import { familyOfNote, familySectionId } from '../data/families';
import { formatNpr } from '../data/fragrances';
import { pagePath } from '../hooks/useRoute';
import { leftOf, useLowStock } from '../hooks/useStock';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { LikeButton } from './fx/LikeButton';
import { SuccessCheck } from './fx/SuccessCheck';
import { TextSwap } from './fx/TextSwap';
import { TiltCard } from './fx/TiltCard';
import { ProductLink } from './ProductLink';
import { NoteRow } from './ScentNoteBadge';

interface ProductCardProps {
  fragrance: Fragrance;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  /** False when it could not be added. */
  onAddToBag: (fragrance: Fragrance) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  /** Opens the families page at this family. */
  onOpenFamily: (family: FragranceFamilyId) => void;
}

const VISIBLE_NOTES = 4;

// Memoised: the app re-renders whenever the active section changes on scroll.
export const ProductCard = memo(function ProductCard({
  fragrance,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onOpenFamily,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // The button adds a full bottle. Without one, there may still be decants.
  const stock = useLowStock();
  const bottleGone = leftOf(stock, fragrance.id, 'bottle') === 0;
  const soldOut =
    bottleGone && sizesOf(fragrance).every(({ id }) => leftOf(stock, fragrance.id, id) === 0);

  const handleAdd = () => {
    if (bottleGone) {
      onOpenProduct(fragrance);
      return;
    }
    if (!onAddToBag(fragrance)) return;
    setJustAdded(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <TiltCard max={3} className="on-light flex h-full flex-col rounded-xl border border-line/70 bg-paper p-[18px] transition-shadow duration-500 hover:shadow-soft">
      <div className="relative">
        <ProductLink
          fragrance={fragrance}
          onOpen={onOpenProduct}
          label={`View details for ${fragrance.brand} ${fragrance.name}`}
          className="block aspect-[277/183] w-full overflow-hidden rounded-md bg-well"
        >
          <BottleVisual
            src={fragrance.image}
            alt=""
            brand={fragrance.brand}
            name={fragrance.name}
            fit={fragrance.image.includes('/figma/') ? 'cover' : 'contain'}
          />
        </ProductLink>
        <span className="absolute top-2 right-2 z-10">
          <LikeButton
            liked={isWishlisted}
            onToggle={() => onToggleWishlist(fragrance.id)}
            label={`Save ${fragrance.brand} ${fragrance.name} to wishlist`}
          />
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3 text-[11px]">
        <p className="truncate font-bold text-ochre uppercase">{fragrance.brand}</p>
        <p className="shrink-0 font-medium text-muted uppercase">{fragrance.volume}</p>
      </div>

      <h3 className="mt-1.5 truncate font-display text-[25px] leading-8 text-ink">
        {/* Stretched over the whole card, so a click anywhere opens the perfume. */}
        <ProductLink
          fragrance={fragrance}
          onOpen={onOpenProduct}
          className="after:absolute after:inset-0 hover:underline"
        >
          {fragrance.name}
        </ProductLink>
      </h3>
      <p className="mt-1.5 line-clamp-3 min-h-[48px] text-[12.5px] leading-4 font-medium text-muted">
        {fragrance.description}
      </p>
      <p className="mt-2.5 text-[13px] font-bold text-ink">
        {formatNpr(fragrance.priceNpr)}
      </p>

      {/* The notes shrink to fit a narrow card, such as four in a row on a small laptop. */}
      <div
        className="@container relative z-10 mt-auto cursor-pointer pt-4"
        onClick={(e) => {
          // Above the stretched link, so the notes still react to the pointer.
          if (!(e.target as Element).closest('a, button')) onOpenProduct(fragrance);
        }}
      >
        <NoteRow
          notes={fragrance.notes.slice(0, VISIBLE_NOTES)}
          linkFor={(note) => {
            const family = familyOfNote(note, fragrance);
            return {
              href: pagePath('families', familySectionId(family)),
              onOpen: () => onOpenFamily(family),
            };
          }}
          className="justify-center @max-[212px]:[zoom:0.8]"
        />

        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="mt-[18px] flex h-[39px] w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:opacity-50 disabled:hover:bg-action"
        >
          <TextSwap swapKey={soldOut ? 'sold-out' : bottleGone ? 'sizes' : justAdded ? 'added' : 'add'}>
            {soldOut ? (
              'Sold out'
            ) : bottleGone ? (
              'See decants'
            ) : justAdded ? (
              <>
                Added
                <SuccessCheck className="h-[18px] w-[18px]" />
              </>
            ) : (
              <>
                Add to collection
                <span className="grid h-4 w-4 place-items-center rounded-full border border-current">
                  <ArrowRight className="h-2.5 w-2.5" strokeWidth={2.6} />
                </span>
              </>
            )}
          </TextSwap>
        </button>
      </div>
    </TiltCard>
  );
});

import { ArrowRight } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import {
  ATOMIZERS,
  GENDERS,
  detailsOf,
  fullBottleOf,
  labelOf,
  sizesOf,
  type BagChoice,
} from '../data/catalogDetails';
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
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  /** Opens the families page at this family. */
  onOpenFamily: (family: FragranceFamilyId) => void;
}

const VISIBLE_NOTES = 4;
/** Chosen at first, as on the perfume page. */
const DEFAULT_ML = 5;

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

  const [pickedId, setPickedId] = useState<string | null>(null);

  // The card sells decants. The full bottle is on the perfume page.
  const stock = useLowStock();
  const isGone = (sizeId: string) => leftOf(stock, fragrance.id, sizeId) === 0;
  const bottle = fullBottleOf(fragrance);
  const decants = sizesOf(fragrance).filter(({ kind }) => kind === 'decant');
  const onSale = decants.filter(({ id }) => !isGone(id));
  const size =
    onSale.find(({ id }) => id === pickedId) ??
    onSale.find(({ ml }) => ml === DEFAULT_ML) ??
    onSale[0];
  const bottleGone = isGone(bottle.id);
  const soldOut = !size && bottleGone;

  const pickSize = (id: string) => {
    setPickedId(id);
    window.clearTimeout(timerRef.current);
    setJustAdded(false);
  };

  const handleAdd = () => {
    if (!size) {
      onOpenProduct(fragrance);
      return;
    }
    if (!onAddToBag(fragrance, { size, atomizer: ATOMIZERS[0], quantity: 1 })) return;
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

      <p className="mt-3 truncate text-xs font-bold text-ochre uppercase">{fragrance.brand}</p>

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
      <p className="mt-1 truncate text-[12.5px] leading-4 font-medium text-muted">
        {fragrance.concentration} · {labelOf(GENDERS, detailsOf(fragrance).gender)}
      </p>

      {/* The notes shrink to fit a narrow card, such as four in a row on a small laptop.
          Their names appear over the sizes below, so they sit above them. */}
      <div
        className="@container relative z-20 mt-auto cursor-pointer pt-3"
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
          className="justify-center [&>li]:h-9 [&>li]:w-9 @max-[180px]:[zoom:0.8]"
        />
      </div>

      {decants.length > 0 && (
        <div
          role="group"
          aria-label={`Decant size for ${fragrance.name}`}
          className="relative z-10 mt-3.5 grid grid-cols-3 gap-1.5"
        >
          {decants.map(({ id, label }) => {
            const active = id === size?.id;
            const gone = isGone(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                aria-label={gone ? `${label}, sold out` : label}
                disabled={gone}
                onClick={() => pickSize(id)}
                className={`h-9 rounded-md border text-xs font-semibold transition-[border-color,background-color,color] duration-300 ${
                  active
                    ? 'border-ink bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-ink)]'
                    : 'border-line text-muted enabled:hover:border-ink/40 enabled:hover:text-ink disabled:line-through disabled:opacity-50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-3 tabular-nums">
        <p aria-live="polite" className="text-xl leading-8 font-bold text-ink">
          {formatNpr((size ?? bottle).priceNpr)}
        </p>
        {size && !bottleGone && (
          <p className="text-right text-xs leading-4 text-muted">
            {bottle.label} bottle
            <span className="block">{formatNpr(bottle.priceNpr)}</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={soldOut}
        className="relative z-10 mt-3.5 flex h-[39px] shrink-0 w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:opacity-50 disabled:hover:bg-action"
      >
        <TextSwap swapKey={soldOut ? 'sold-out' : !size ? 'bottle' : justAdded ? 'added' : size.id}>
          {soldOut ? (
            'Sold out'
          ) : !size ? (
            'See full bottle'
          ) : justAdded ? (
            <>
              Added
              <SuccessCheck className="h-[18px] w-[18px]" />
            </>
          ) : (
            <>
              Add {size.label} to cart
              <span className="grid h-4 w-4 place-items-center rounded-full border border-current">
                <ArrowRight className="h-2.5 w-2.5" strokeWidth={2.6} />
              </span>
            </>
          )}
        </TextSwap>
      </button>
    </TiltCard>
  );
});

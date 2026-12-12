import { motion } from 'framer-motion';
import { Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { formatNpr } from '../data/fragrances';
import type { Fragrance } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { ScentNoteBadge } from './ScentNoteBadge';

interface ProductCardProps {
  fragrance: Fragrance;
  isWishlisted: boolean;
  editorial?: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onQuickView: (fragrance: Fragrance) => void;
}

export function ProductCard({
  fragrance,
  isWishlisted,
  editorial = false,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToBag(fragrance);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col border border-[#ECE4D8] transition-shadow duration-300 hover:border-[#D9C7AB] hover:shadow-[0_14px_34px_rgba(28,26,23,0.08)] ${
        editorial
          ? 'h-[330px] justify-start rounded-md bg-[#F8F5F0] p-3'
          : 'h-full justify-between bg-[#F8F5F0] p-4'
      }`}
    >
      {/* Top Row: Badge + Wishlist & Quick View */}
      <div className="mb-2 flex items-center justify-between">
        <div>
          {fragrance.badge ? (
            <span className="inline-block bg-[#1C1A17] px-2 py-0.5 text-[9px] font-semibold tracking-[0.14em] text-white uppercase">
              {fragrance.badge}
            </span>
          ) : (
            <span className="inline-block h-4" />
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onQuickView(fragrance)}
            aria-label={`Quick view ${fragrance.name}`}
            className={`flex h-7 w-7 items-center justify-center rounded-full bg-white/75 text-[#5C554C] transition-all hover:bg-white hover:text-[#1C1A17] ${
              editorial ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(fragrance.id)}
            aria-label={`Save ${fragrance.name} to wishlist`}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
              isWishlisted
                ? 'bg-[#C49343]/15 text-[#B5382C]'
                : 'bg-white/75 text-[#756D63] hover:bg-white hover:text-[#1C1A17]'
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Bottle Visual */}
      <button
        type="button"
        onClick={() => onQuickView(fragrance)}
        className={`mx-auto flex w-full items-center justify-center overflow-hidden rounded-sm p-2 focus:outline-none ${
          editorial
            ? 'mb-3 h-36 bg-white'
            : 'mb-3 h-44 bg-[#F4EFE6]/70'
        }`}
      >
        <BottleVisual
          src={fragrance.image}
          alt={`${fragrance.brand} ${fragrance.name}`}
          brand={fragrance.brand}
          name={fragrance.name}
        />
      </button>

      {/* Product Title & Price */}
      <div className={editorial ? 'text-left' : 'text-center'}>
        <p
          className={`font-semibold tracking-[0.12em] text-[#A87628] uppercase ${
            editorial ? 'text-[9px]' : 'text-[11px]'
          }`}
        >
          {fragrance.brand}
        </p>
        <h3
          className={`mt-0.5 font-serif leading-snug font-medium text-[#1C1A17] ${
            editorial ? 'text-[15px]' : 'text-[17px]'
          }`}
        >
          {fragrance.name}
        </h3>
        <p className={`mt-0.5 text-[#7A7267] ${editorial ? 'text-[10px]' : 'text-[11px]'}`}>
          {fragrance.concentration} • {fragrance.volume}
        </p>
        <p className={`mt-1.5 font-semibold tracking-wide text-[#1C1A17] ${
          editorial ? 'text-[12px]' : 'text-[13px]'
        }`}>
          {formatNpr(fragrance.priceNpr)}
        </p>
      </div>

      {/* 4 Scent Notes Row */}
      {!editorial && (
        <div className="mt-4 grid grid-cols-4 gap-1.5 px-1">
          {fragrance.notes.slice(0, 4).map((note) => (
            <ScentNoteBadge key={note.name} note={note} compact />
          ))}
        </div>
      )}

      {/* Poetic Description */}
      <p
        className={`mt-3 line-clamp-2 text-[11.5px] leading-relaxed text-[#625B52] ${
          editorial ? 'text-left' : 'min-h-[34px] text-center'
        }`}
      >
        {fragrance.description}
      </p>

      {/* CTA */}
      {!editorial && (
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-4 flex w-full items-center justify-center gap-2 py-2.5 text-[10.5px] font-semibold tracking-[0.16em] uppercase transition-all duration-200 ${
            justAdded
              ? 'bg-[#284E36] text-white'
              : 'bg-[#171614] text-white hover:bg-[#8F6523]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      )}
    </motion.article>
  );
}


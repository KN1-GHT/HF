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
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onQuickView: (fragrance: Fragrance) => void;
}

export function ProductCard({
  fragrance,
  isWishlisted,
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
      className="group relative flex flex-col justify-between border border-[#ECE4D8] bg-[#F8F5F0] p-4 transition-shadow duration-300 hover:border-[#D9C7AB] hover:shadow-[0_14px_34px_rgba(28,26,23,0.08)]"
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
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/75 text-[#5C554C] opacity-0 transition-all group-hover:opacity-100 hover:bg-white hover:text-[#1C1A17]"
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
        className="mx-auto mb-3 flex h-44 w-full items-center justify-center overflow-hidden rounded-sm bg-[#F4EFE6]/70 p-2 focus:outline-none"
      >
        <BottleVisual
          src={fragrance.image}
          alt={`${fragrance.brand} ${fragrance.name}`}
          brand={fragrance.brand}
          name={fragrance.name}
        />
      </button>

      {/* Product Title & Price */}
      <div className="text-center">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#A87628] uppercase">
          {fragrance.brand}
        </p>
        <h3 className="mt-0.5 font-serif text-[17px] leading-snug font-medium text-[#1C1A17]">
          {fragrance.name}
        </h3>
        <p className="mt-0.5 text-[11px] text-[#7A7267]">
          {fragrance.concentration} • {fragrance.volume}
        </p>
        <p className="mt-1.5 text-[13px] font-semibold tracking-wide text-[#1C1A17]">
          {formatNpr(fragrance.priceNpr)}
        </p>
      </div>

      {/* 4 Scent Notes Row */}
      <div className="mt-4 grid grid-cols-4 gap-1.5 px-1">
        {fragrance.notes.slice(0, 4).map((note) => (
          <ScentNoteBadge key={note.name} note={note} compact />
        ))}
      </div>

      {/* Poetic Description */}
      <p className="mt-3 line-clamp-2 min-h-[34px] text-center text-[11.5px] leading-relaxed text-[#625B52]">
        {fragrance.description}
      </p>

      {/* CTA */}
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
    </motion.article>
  );
}


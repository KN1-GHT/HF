import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { formatNpr } from '../data/fragrances';
import type { Fragrance } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { ScentNoteBadge } from './ScentNoteBadge';

interface ProductModalProps {
  fragrance: Fragrance | null;
  onClose: () => void;
  onAddToBag: (fragrance: Fragrance) => void;
}

export function ProductModal({
  fragrance,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  return (
    <AnimatePresence>
      {fragrance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={`${fragrance.brand} ${fragrance.name}`}
            className="relative z-10 grid w-full max-w-2xl grid-cols-1 overflow-hidden bg-[#FAF8F5] shadow-2xl sm:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product modal"
              className="absolute top-3 right-3 z-20 rounded-full bg-white/85 p-1.5 text-[#3E3933] transition hover:bg-white hover:text-[#1C1A17]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center bg-[#F3EDE3] p-8 sm:col-span-5">
              <div className="h-64 w-48">
                <BottleVisual
                  src={fragrance.image}
                  alt={fragrance.name}
                  brand={fragrance.brand}
                  name={fragrance.name}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A87628] uppercase">
                  {fragrance.brand}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-[#1C1A17]">
                  {fragrance.name}
                </h3>
                <p className="mt-1 text-xs text-[#756D63]">
                  {fragrance.concentration} • {fragrance.volume}
                </p>
                <p className="mt-3 text-lg font-semibold text-[#1C1A17]">
                  {formatNpr(fragrance.priceNpr)}
                </p>

                <p className="mt-3 text-[12.5px] leading-relaxed text-[#575047]">
                  {fragrance.description}
                </p>

                {/* Scent Pyramid */}
                <div className="mt-5 space-y-2 border-t border-[#E6DDD0] pt-4 text-[11.5px]">
                  <p>
                    <span className="font-semibold text-[#1C1A17]">Top:</span>{' '}
                    <span className="text-[#5C554C]">
                      {fragrance.pyramid.top.join(', ')}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#1C1A17]">Heart:</span>{' '}
                    <span className="text-[#5C554C]">
                      {fragrance.pyramid.heart.join(', ')}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#1C1A17]">Base:</span>{' '}
                    <span className="text-[#5C554C]">
                      {fragrance.pyramid.base.join(', ')}
                    </span>
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2">
                  {fragrance.notes.slice(0, 4).map((note) => (
                    <ScentNoteBadge key={note.name} note={note} compact />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToBag(fragrance);
                  onClose();
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 bg-[#171614] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-[#8F6523]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


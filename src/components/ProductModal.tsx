import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { formatNpr } from '../data/fragrances';
import { useEscape } from '../hooks/useEscape';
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
  useEscape(fragrance !== null, onClose);

  return (
    <AnimatePresence>
      {fragrance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-navy-deep/70"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={`${fragrance.brand} ${fragrance.name}`}
            data-lenis-prevent
            className="relative z-10 grid max-h-[calc(100svh-2rem)] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-xl border border-line bg-raised shadow-overlay sm:grid-cols-12"
          >
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-3 right-3 z-20 rounded-full bg-navy-deep/70 p-1.5 text-ink transition hover:bg-navy"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center bg-well p-5 sm:col-span-5">
              <div className="h-48 w-full sm:h-64">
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
                <p className="text-xs font-semibold text-ochre uppercase">
                  {fragrance.brand}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-ink">
                  {fragrance.name}
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {fragrance.concentration} • {fragrance.volume}
                </p>
                <p className="mt-3 text-lg font-semibold text-ink">
                  {formatNpr(fragrance.priceNpr)}
                </p>

                <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                  {fragrance.description}
                </p>

                {/* Scent Pyramid */}
                <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs">
                  <p>
                    <span className="font-semibold text-ink">Top:</span>{' '}
                    <span className="text-muted">
                      {fragrance.pyramid.top.join(', ')}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-ink">Heart:</span>{' '}
                    <span className="text-muted">
                      {fragrance.pyramid.heart.join(', ')}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-ink">Base:</span>{' '}
                    <span className="text-muted">
                      {fragrance.pyramid.base.join(', ')}
                    </span>
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2">
                  {fragrance.notes.slice(0, 4).map((note) => (
                    <ScentNoteBadge key={note.name} note={note} />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToBag(fragrance);
                  onClose();
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-action py-3 text-xs font-semibold text-action-text uppercase transition hover:bg-action-hover"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to collection</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


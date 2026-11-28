import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CURATED_ESSENTIALS, SPRING_HIGHLIGHTS, formatNpr } from '../data/fragrances';
import type { Fragrance } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectFragrance: (fragrance: Fragrance) => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectFragrance,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  const allFragrances = useMemo(() => {
    const merged = [...SPRING_HIGHLIGHTS, ...CURATED_ESSENTIALS];
    return merged.filter(
      (item, idx, arr) => arr.findIndex((other) => other.id === item.id) === idx,
    );
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allFragrances.slice(0, 5);
    return allFragrances.filter(
      (item) =>
        item.brand.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q) ||
        item.notes.some((n) => n.name.toLowerCase().includes(q)),
    );
  }, [allFragrances, query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search fragrances"
            className="relative z-10 w-full max-w-xl overflow-hidden border border-[#E6DDD0] bg-[#FAF8F5] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#E6DDD0] bg-white px-5 py-3.5">
              <Search className="h-4 w-4 text-[#8F6523]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by house, scent, or note (e.g. Oud, Citrus, Versace)..."
                className="w-full bg-transparent text-sm text-[#1C1A17] placeholder:text-[#9A9084] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-full p-1 text-[#6E665C] hover:bg-[#EFEAE1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="max-h-80 overflow-y-auto p-3">
              {results.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#7A7267]">
                  No fragrances found matching “{query}”.
                </p>
              ) : (
                <ul className="divide-y divide-[#ECE5D9]">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectFragrance(item);
                          onClose();
                        }}
                        className="flex w-full items-center gap-3.5 px-3 py-2.5 text-left transition hover:bg-white"
                      >
                        <div className="h-12 w-10 shrink-0 bg-[#F3EDE3] p-1">
                          <BottleVisual
                            src={item.image}
                            alt={item.name}
                            brand={item.brand}
                            name={item.name}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-[10px] font-semibold tracking-wider text-[#A87628] uppercase">
                            {item.brand}
                          </p>
                          <p className="font-serif text-base text-[#1C1A17]">
                            {item.name}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#1C1A17]">
                          {formatNpr(item.priceNpr)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


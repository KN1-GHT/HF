import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { FULL_CATALOG, formatNpr } from '../data/fragrances';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useEscape } from '../hooks/useEscape';
import type { Fragrance } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';

const SUGGESTIONS = ['Oud', 'Vanilla', 'Bergamot', 'Rose'];

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectFragrance: (fragrance: Fragrance) => void;
}

export function SearchModal({ open, onClose, onSelectFragrance }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [dissolving, setDissolving] = useState<{ id: number; words: string[] } | null>(
    null,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  useEscape(open, onClose);

  // Search once typing pauses; clearing the box takes effect at once.
  const settledQuery = useDebouncedValue(query);
  const searched = query.trim() ? settledQuery.trim() : '';

  const results = useMemo(() => {
    const q = searched.toLowerCase();
    if (!q) return FULL_CATALOG.slice(0, 5);
    return FULL_CATALOG.filter(
      (item) =>
        `${item.brand} ${item.name}`.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q) ||
        item.notes.some((n) => n.name.toLowerCase().includes(q)),
    );
  }, [searched]);

  const handleClear = () => {
    const words = query.trim().split(/\s+/).filter(Boolean);
    if (words.length > 0) setDissolving({ id: Date.now(), words });
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[min(80px,10svh)]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-navy-deep/70"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search fragrances"
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-line bg-raised shadow-overlay"
          >
            <div className="flex items-center gap-2 border-b border-line bg-raised px-4 py-3">
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-full border border-line px-4 focus-within:outline-2 focus-within:outline-[#B27D2E]">
                <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <div className="relative min-w-0 flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    autoFocus
                    value={query}
                    onChange={(e) => {
                      setDissolving(null);
                      setQuery(e.target.value);
                    }}
                    aria-label="Search by house, scent, or note"
                    placeholder="Search by house, scent, or note"
                    className="h-10 w-full bg-transparent text-base text-ink outline-none placeholder:text-faint sm:text-sm"
                  />
                  {dissolving && (
                    <span
                      key={dissolving.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center gap-[0.3em] overflow-visible bg-raised text-base whitespace-nowrap text-ink sm:text-sm"
                    >
                      {dissolving.words.map((word, idx) => (
                        <motion.span
                          key={idx}
                          initial={{
                            opacity: 1,
                            y: 0,
                            filter: 'blur(0px)',
                            textShadow: '0 0 0 rgb(238 232 222 / 0)',
                          }}
                          animate={{
                            opacity: 0,
                            y: 7,
                            filter: 'blur(5px)',
                            textShadow: '0 9px 5px rgb(238 232 222 / 0.4)',
                          }}
                          transition={{
                            duration: 0.34,
                            delay: idx * 0.05,
                            ease: 'easeOut',
                          }}
                          onAnimationComplete={
                            idx === dissolving.words.length - 1
                              ? () => setDissolving(null)
                              : undefined
                          }
                        >
                          {word}
                        </motion.span>
                      ))}
                    </span>
                  )}
                </div>
                <AnimatePresence>
                  {query && (
                    <motion.button
                      type="button"
                      onClick={handleClear}
                      aria-label="Clear search"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.15 }}
                      className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-faint text-night"
                    >
                      <X className="h-3 w-3" strokeWidth={3} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-2 py-2 text-[13px] font-semibold text-ink hover:text-ochre"
              >
                Close
              </button>
            </div>

            <div
              data-lenis-prevent
              className="max-h-[min(400px,60svh)] overflow-y-auto p-3"
            >
              {results.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <p role="status" className="font-display text-2xl break-words text-ink">
                    Nothing found for “{searched}”
                  </p>
                  <p className="mt-2 text-[13px] font-medium text-muted">
                    Check the spelling, or try one of these.
                  </p>
                  <ul className="mt-4 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            inputRef.current?.focus();
                          }}
                          className="h-9 rounded-full border border-line px-4 text-[13px] font-semibold text-ink transition-colors hover:bg-white/10"
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectFragrance(item);
                          onClose();
                        }}
                        className="flex w-full items-center gap-3.5 rounded-md px-3 py-2.5 text-left whitespace-normal -outline-offset-2 transition-colors hover:bg-white/5"
                      >
                        <span className="h-12 w-16 shrink-0 overflow-hidden rounded bg-well">
                          <BottleVisual
                            src={item.image}
                            alt=""
                            brand={item.brand}
                            name={item.name}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-bold text-ochre uppercase">
                            {item.brand}
                          </span>
                          <span className="block font-display text-lg text-ink">
                            {item.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] font-bold text-ink">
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

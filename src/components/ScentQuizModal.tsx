import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { detailsOf } from '../data/catalogDetails';
import { FULL_CATALOG, formatNpr } from '../data/fragrances';
import { useEscape } from '../hooks/useEscape';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';

interface ScentQuizModalProps {
  open: boolean;
  onClose: () => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onInspect: (fragrance: Fragrance) => void;
}

const MOOD_OPTIONS: {
  id: FragranceFamilyId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'citrus',
    title: 'Crisp and sunlit',
    subtitle: 'Bergamot, neroli, yuzu & alpine morning air',
  },
  {
    id: 'woody',
    title: 'Grounded and meditative',
    subtitle: 'Cedarwood, hinoki, vetiver & smoked roots',
  },
  {
    id: 'floral',
    title: 'Velvet and luminous',
    subtitle: 'Damask rose, pink peony, lilac & soft iris',
  },
  {
    id: 'amber',
    title: 'Opulent and spiced',
    subtitle: 'Oud, saffron, molten vanilla & warm resin',
  },
];

type QuizOccasion = 'daily' | 'evening' | 'signature';

/** How well a perfume suits when it will be worn. Higher is better. */
function suits(item: Fragrance, occasion: QuizOccasion): number {
  const { seasons, times, occasions } = detailsOf(item);
  switch (occasion) {
    case 'daily':
      return Number(times.includes('day')) + Number(occasions.includes('everyday')) + Number(occasions.includes('office'));
    case 'evening':
      return Number(times.includes('night')) + Number(!times.includes('day')) + Number(occasions.includes('date-night'));
    case 'signature':
      return seasons.length + times.length;
  }
}

const OCCASION_OPTIONS: { id: QuizOccasion; title: string; subtitle: string }[] = [
  { id: 'daily', title: 'Effortless daily wear', subtitle: 'Kathmandu mornings, studio & daylight' },
  { id: 'evening', title: 'Evenings and occasions', subtitle: 'Rich projection & unforgettable trail' },
  { id: 'signature', title: 'Year-round signature', subtitle: 'Balanced elegance for any season' },
];

export function ScentQuizModal({
  open,
  onClose,
  onAddToBag,
  onInspect,
}: ScentQuizModalProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedFamily, setSelectedFamily] = useState<FragranceFamilyId>('citrus');
  const [selectedOccasion, setSelectedOccasion] = useState<QuizOccasion>('signature');

  useEscape(open, onClose);

  const recommendations = useMemo(() => {
    // The family matters most; the occasion decides between its perfumes.
    const score = (item: Fragrance) =>
      (item.family === selectedFamily ? 10 : 0) + suits(item, selectedOccasion);
    return [...FULL_CATALOG].sort((a, b) => score(b) - score(a)).slice(0, 2);
  }, [selectedFamily, selectedOccasion]);

  const handleReset = () => {
    setStep(0);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-coal-deep/70"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Scent Concierge Quiz"
            data-lenis-prevent
            className="relative z-10 max-h-[calc(100svh-2rem)] w-full max-w-2xl overflow-y-auto rounded-xl border border-line bg-raised shadow-overlay"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-coal px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-sand" />
                <div>
                  <p className="text-xs font-semibold text-sand uppercase">
                    Scent Concierge
                  </p>
                  <h3 className="font-display text-[22px]">
                    Find your signature match
                  </h3>
                </div>
              </div>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="Close scent quiz"
                className="tap-area shrink-0 rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {/* Step progress */}
              <div className="mb-6 flex items-center gap-2">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`h-1 flex-1 transition-colors duration-300 ${
                      idx <= step ? 'bg-ochre' : 'bg-line'
                    }`}
                  />
                ))}
              </div>

              {step === 0 && (
                <div>
                  <p className="text-xs font-semibold text-ochre uppercase">
                    Step 1 of 2
                  </p>
                  <h4 className="mt-1 font-display text-3xl text-ink">
                    Which olfactory atmosphere draws you in?
                  </h4>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MOOD_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSelectedFamily(option.id);
                          setStep(1);
                        }}
                        className={`rounded-lg border p-4 text-left whitespace-normal transition-colors hover:border-ochre hover:bg-white/10 ${
                          selectedFamily === option.id
                            ? 'border-ochre bg-white/10'
                            : 'border-line bg-white/5'
                        }`}
                      >
                        <p className="font-display text-[22px] text-ink">
                          {option.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {option.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-ochre uppercase">
                      Step 2 of 2
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </button>
                  </div>
                  <h4 className="mt-1 font-display text-3xl text-ink">
                    When will you wear this fragrance most?
                  </h4>

                  <div className="mt-5 space-y-3">
                    {OCCASION_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSelectedOccasion(option.id);
                          setStep(2);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg border p-4 text-left whitespace-normal transition-colors hover:border-ochre hover:bg-white/10 ${
                          selectedOccasion === option.id
                            ? 'border-ochre bg-white/10'
                            : 'border-line bg-white/5'
                        }`}
                      >
                        <div>
                          <p className="font-display text-[22px] text-ink">
                            {option.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {option.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-ochre uppercase">
                        Your matches
                      </p>
                      <h4 className="mt-1 font-display text-3xl text-ink">
                        Tailored to your palette
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ochre"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {recommendations.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between on-light rounded-lg bg-paper p-4"
                      >
                        <div className="flex gap-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspect(item);
                            }}
                            className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-well p-1.5"
                          >
                            <BottleVisual
                              src={item.image}
                              alt={item.name}
                              brand={item.brand}
                              name={item.name}
                            />
                          </button>
                          <div>
                            <p className="text-xs font-semibold text-ochre uppercase">
                              {item.brand}
                            </p>
                            <p className="font-display text-[22px] text-ink">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted">
                              {item.volume} • {formatNpr(item.priceNpr)}
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-xs text-muted">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onAddToBag(item)}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-action py-2.5 text-xs font-semibold text-action-text uppercase transition hover:bg-action-hover"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          <span>Add to cart</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


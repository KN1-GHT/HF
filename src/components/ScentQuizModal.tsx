import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CURATED_ESSENTIALS, SPRING_HIGHLIGHTS, formatNpr } from '../data/fragrances';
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
    title: 'Crisp & Sunlit',
    subtitle: 'Bergamot, neroli, yuzu & alpine morning air',
  },
  {
    id: 'woody',
    title: 'Grounded & Meditative',
    subtitle: 'Cedarwood, hinoki, vetiver & smoked roots',
  },
  {
    id: 'floral',
    title: 'Velvet & Luminous',
    subtitle: 'Damask rose, pink peony, lilac & soft iris',
  },
  {
    id: 'amber',
    title: 'Opulent & Spiced',
    subtitle: 'Oud, saffron, molten vanilla & warm resin',
  },
];

const OCCASION_OPTIONS = [
  { id: 'daily', title: 'Effortless Daily Wear', subtitle: 'Kathmandu mornings, studio & daylight' },
  { id: 'evening', title: 'Evening & Intimate Salons', subtitle: 'Rich projection & unforgettable trail' },
  { id: 'signature', title: 'Year-Round Signature', subtitle: 'Balanced elegance for any season' },
];

export function ScentQuizModal({
  open,
  onClose,
  onAddToBag,
  onInspect,
}: ScentQuizModalProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedFamily, setSelectedFamily] = useState<FragranceFamilyId>('citrus');
  const [selectedOccasion, setSelectedOccasion] = useState('signature');

  const catalog = useMemo(() => {
    const combined = [...SPRING_HIGHLIGHTS, ...CURATED_ESSENTIALS];
    return combined.filter(
      (item, idx, arr) => arr.findIndex((other) => other.id === item.id) === idx,
    );
  }, []);

  const recommendations = useMemo(() => {
    const familyMatches = catalog.filter((item) => item.family === selectedFamily);
    if (familyMatches.length >= 2) return familyMatches.slice(0, 2);
    const extras = catalog.filter((item) => item.family !== selectedFamily);
    return [...familyMatches, ...extras].slice(0, 2);
  }, [catalog, selectedFamily]);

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
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Scent Concierge Quiz"
            className="relative z-10 w-full max-w-2xl overflow-hidden border border-[#E6DDD0] bg-[#FAF8F5] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#0B192C] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#D9B063]" />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D9B063] uppercase">
                    Scent Concierge
                  </p>
                  <h3 className="font-serif text-lg font-medium">
                    Find Your Signature Match
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close scent quiz"
                className="rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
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
                      idx <= step ? 'bg-[#8F6523]' : 'bg-[#E5DDD0]'
                    }`}
                  />
                ))}
              </div>

              {step === 0 && (
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A87628] uppercase">
                    Step 1 of 2
                  </p>
                  <h4 className="mt-1 font-serif text-2xl text-[#1C1A17]">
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
                        className={`border p-4 text-left transition-all hover:border-[#8F6523] hover:bg-white ${
                          selectedFamily === option.id
                            ? 'border-[#8F6523] bg-white shadow-sm'
                            : 'border-[#E6DDD0] bg-white/60'
                        }`}
                      >
                        <p className="font-serif text-lg font-medium text-[#1C1A17]">
                          {option.title}
                        </p>
                        <p className="mt-1 text-xs text-[#6B6359]">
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
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A87628] uppercase">
                      Step 2 of 2
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="inline-flex items-center gap-1 text-xs text-[#6B6359] hover:text-[#1C1A17]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </button>
                  </div>
                  <h4 className="mt-1 font-serif text-2xl text-[#1C1A17]">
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
                        className={`flex w-full items-center justify-between border p-4 text-left transition-all hover:border-[#8F6523] hover:bg-white ${
                          selectedOccasion === option.id
                            ? 'border-[#8F6523] bg-white shadow-sm'
                            : 'border-[#E6DDD0] bg-white/60'
                        }`}
                      >
                        <div>
                          <p className="font-serif text-lg font-medium text-[#1C1A17]">
                            {option.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B6359]">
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
                      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A87628] uppercase">
                        Your Curated Pairing
                      </p>
                      <h4 className="mt-1 font-serif text-2xl text-[#1C1A17]">
                        Tailored to your palette
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6359] hover:text-[#8F6523]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {recommendations.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between border border-[#E6DDD0] bg-white p-4"
                      >
                        <div className="flex gap-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspect(item);
                            }}
                            className="h-24 w-20 shrink-0 bg-[#F6F2EC] p-1.5"
                          >
                            <BottleVisual
                              src={item.image}
                              alt={item.name}
                              brand={item.brand}
                              name={item.name}
                            />
                          </button>
                          <div>
                            <p className="text-[10px] font-semibold tracking-wider text-[#A87628] uppercase">
                              {item.brand}
                            </p>
                            <p className="font-serif text-lg font-medium text-[#1C1A17]">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#7A7267]">
                              {item.volume} • {formatNpr(item.priceNpr)}
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-[11.5px] text-[#5C554C]">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onAddToBag(item)}
                          className="mt-4 flex w-full items-center justify-center gap-2 bg-[#171614] py-2 text-[10.5px] font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#8F6523]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add to Bag</span>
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


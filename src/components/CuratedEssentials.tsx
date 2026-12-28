import { AnimatePresence, motion } from 'framer-motion';
import { FlaskRound, X } from 'lucide-react';
import { ESSENTIAL_TABS, FULL_CATALOG } from '../data/fragrances';
import type { BagChoice } from '../data/catalogDetails';
import type { EssentialCategory, Fragrance, FragranceFamilyId } from '../types/fragrance';
import { ChevronOpen } from './fx/ChevronOpen';
import { TextReveal } from './fx/TextReveal';
import { ProductCard } from './ProductCard';

interface CuratedEssentialsProps {
  activeTab: EssentialCategory;
  onSelectTab: (tab: EssentialCategory) => void;
  activeFamilyFilter: FragranceFamilyId | null;
  activeBrandFilter: string | null;
  onResetFilters: () => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  onOpenFamily: (family: FragranceFamilyId) => void;
  onOpenQuiz: () => void;
}

export function CuratedEssentials({
  activeTab,
  onSelectTab,
  activeFamilyFilter,
  activeBrandFilter,
  onResetFilters,
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onOpenFamily,
  onOpenQuiz,
}: CuratedEssentialsProps) {
  const visibleFragrances = FULL_CATALOG.filter(
    (item) =>
      (activeTab === 'everything' || item.categories.includes(activeTab)) &&
      (activeFamilyFilter === null || item.family === activeFamilyFilter) &&
      (activeBrandFilter === null ||
        item.brand.toLowerCase() === activeBrandFilter.toLowerCase()),
  );

  const filterLabel = activeBrandFilter
    ? `Brand: ${activeBrandFilter}`
    : activeFamilyFilter
      ? `Family: ${activeFamilyFilter}`
      : null;

  return (
    <section id="curated-essentials" className="bg-navy py-[60px]">
      <div className="page-shell">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[34px] leading-[1.1] text-ink sm:text-[42px]">
            <TextReveal lines={['Curated essentials']} />
          </h2>
          {filterLabel && (
            <button
              type="button"
              onClick={onResetFilters}
              aria-label={`Clear filter. ${filterLabel}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised px-3.5 py-1 text-xs font-semibold text-ochre capitalize transition-colors hover:bg-white/10"
            >
              {filterLabel}
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          className="no-scrollbar -mx-1 mt-3 flex items-center gap-8 overflow-x-auto px-1 max-lg:mt-1.5 lg:py-1.5 lg:gap-12"
          role="group"
          aria-label="Filter curated essentials"
        >
          {ESSENTIAL_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex shrink-0 items-center text-[15px] max-lg:h-10 transition-colors ${
                  isActive
                    ? 'font-bold text-ink'
                    : 'font-medium text-faint hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span layoutId="essentials-tab-icon" className="mr-1">
                    <FlaskRound className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {visibleFragrances.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleFragrances.map((fragrance, idx) => (
                <motion.div
                  key={fragrance.id}
                  layout="position"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, delay: Math.min(idx, 7) * 0.03 }}
                >
                  <ProductCard
                    fragrance={fragrance}
                    isWishlisted={wishlist.includes(fragrance.id)}
                    onToggleWishlist={onToggleWishlist}
                    onAddToBag={onAddToBag}
                    onOpenProduct={onOpenProduct}
                    onOpenFamily={onOpenFamily}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-raised px-5 py-14 text-center">
            <p className="font-display text-2xl text-ink">
              {activeBrandFilter
                ? `No ${activeBrandFilter} fragrances are listed yet.`
                : 'No fragrances match these filters.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 h-[39px] rounded-md bg-action px-6 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover"
            >
              Show best sellers
            </button>
          </div>
        )}

        <div className="mt-[30px] flex justify-center">
          <button
            type="button"
            onClick={onOpenQuiz}
            className="cta inline-flex h-[51px] items-center gap-2 rounded-md bg-sand px-6 text-[12.5px] font-bold text-night uppercase transition-colors hover:bg-sand-light sm:px-[30px]"
          >
            View products curated for you
            <ChevronOpen />
          </button>
        </div>
      </div>
    </section>
  );
}

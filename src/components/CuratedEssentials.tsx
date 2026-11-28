import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { CURATED_ESSENTIALS, ESSENTIAL_TABS, SPRING_HIGHLIGHTS } from '../data/fragrances';
import type { EssentialCategory, Fragrance, FragranceFamilyId } from '../types/fragrance';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

const FULL_CATALOG = [...CURATED_ESSENTIALS, ...SPRING_HIGHLIGHTS].filter(
  (item, idx, arr) => arr.findIndex((other) => other.id === item.id) === idx,
);

interface CuratedEssentialsProps {
  activeTab: EssentialCategory;
  onSelectTab: (tab: EssentialCategory) => void;
  activeFamilyFilter: FragranceFamilyId | null;
  onClearFamilyFilter: () => void;
  activeBrandFilter: string | null;
  onClearBrandFilter: () => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance) => void;
  onQuickView: (fragrance: Fragrance) => void;
}

export function CuratedEssentials({
  activeTab,
  onSelectTab,
  activeFamilyFilter,
  onClearFamilyFilter,
  activeBrandFilter,
  onClearBrandFilter,
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: CuratedEssentialsProps) {
  const catalog =
    activeFamilyFilter === null && activeBrandFilter === null
      ? CURATED_ESSENTIALS
      : FULL_CATALOG;

  const visibleFragrances = catalog.filter(
    (item) =>
      (activeTab === 'everything' || item.categories.includes(activeTab)) &&
      (activeFamilyFilter === null || item.family === activeFamilyFilter) &&
      (activeBrandFilter === null || item.brand === activeBrandFilter),
  );

  return (
    <section
      id="curated-essentials"
      className="bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1A17] sm:text-4xl">
                Curated Essentials
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeFamilyFilter && (
                <button
                  type="button"
                  onClick={onClearFamilyFilter}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4B888] bg-[#FAF6EF] px-3.5 py-1 text-[11px] font-medium tracking-wider text-[#8F6523] uppercase transition hover:bg-[#F3EBDD]"
                >
                  <span>Family: {activeFamilyFilter}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {activeBrandFilter && (
                <button
                  type="button"
                  onClick={onClearBrandFilter}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4B888] bg-[#FAF6EF] px-3.5 py-1 text-[11px] font-medium tracking-wider text-[#8F6523] uppercase transition hover:bg-[#F3EBDD]"
                >
                  <span>Brand: {activeBrandFilter}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs with animated active indicator */}
          <div
            className="no-scrollbar mt-5 flex items-center gap-6 overflow-x-auto border-b border-[#EAE2D4]"
            role="tablist"
            aria-label="Filter curated essentials"
          >
            {ESSENTIAL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative shrink-0 pb-3 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    isActive
                      ? 'text-[#1C1A17]'
                      : 'text-[#8C8378] hover:text-[#3E3933]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.span
                      layoutId="essentials-tab-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1C1A17]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Product Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleFragrances.map((fragrance, idx) => (
              <motion.div
                key={fragrance.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
              >
                <ProductCard
                  fragrance={fragrance}
                  isWishlisted={wishlist.includes(fragrance.id)}
                  onToggleWishlist={onToggleWishlist}
                  onAddToBag={onAddToBag}
                  onQuickView={onQuickView}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {visibleFragrances.length === 0 && (
          <div className="mt-8 border border-dashed border-[#DFD6C7] bg-[#FAF8F5] py-12 text-center">
            <p className="font-serif text-xl text-[#3E3933]">
              No fragrances match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectTab('everything');
                onClearFamilyFilter();
                onClearBrandFilter();
              }}
              className="mt-4 bg-[#171614] px-5 py-2 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#8F6523]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}


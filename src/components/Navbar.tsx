import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { ChevronRight, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { NAV_ITEMS } from '../data/fragrances';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  activeSectionId: string;
  onNavigate: (href: string) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenQuiz: () => void;
}

export function Navbar({
  cartCount,
  wishlistCount,
  activeSectionId,
  onNavigate,
  onOpenCart,
  onOpenSearch,
  onOpenQuiz,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [perfumesOpen, setPerfumesOpen] = useState(false);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  const perfumesItem = NAV_ITEMS.find((item) => item.dropdown);
  const dropdownGroups = perfumesItem?.dropdown ?? [];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-black shadow-[0_6px_24px_rgba(0,0,0,0.24)]'
          : 'border-b border-white/10 bg-black'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        {/* Brand mark (mobile + compact) */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#top');
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none lg:mr-6"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C49343]/40 bg-[#0B192C] text-[11px] font-semibold tracking-wider text-[#D9B063]">
            HF
          </span>
          <span className="hidden font-serif text-base font-semibold tracking-wide text-white sm:inline">
            Himalayan Fragrance
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            if (item.dropdown) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setPerfumesOpen(true)}
                  onMouseLeave={() => setPerfumesOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setPerfumesOpen((prev) => !prev)}
                    aria-expanded={perfumesOpen}
                    className="relative py-2 text-[13px] font-medium tracking-[0.03em] text-white transition-colors hover:text-[#D9B063]"
                  >
                    {item.label}
                  </button>

                  <AnimatePresence>
                    {perfumesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        className="absolute top-full left-0 z-50 mt-1 flex overflow-hidden rounded-sm border border-white/15 bg-[#111111] shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
                      >
                        {/* Level 1 */}
                        <div className="w-40 border-r border-white/10 bg-[#151515] py-2">
                          {dropdownGroups.map((group, idx) => (
                            <button
                              key={group.label}
                              type="button"
                              onMouseEnter={() => setActiveCategoryIdx(idx)}
                              onClick={() => setActiveCategoryIdx(idx)}
                              className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[12.5px] transition-colors ${
                                activeCategoryIdx === idx
                                  ? 'bg-white/10 font-medium text-[#D9B063]'
                                  : 'text-white/85 hover:bg-white/5'
                              }`}
                            >
                              <span>{group.label}</span>
                              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                            </button>
                          ))}
                        </div>

                        {/* Level 2 */}
                        <div className="w-48 bg-[#111111] py-2">
                          {dropdownGroups[activeCategoryIdx]?.subItems?.map((sub) => (
                            <a
                              key={sub}
                              href="#curated-essentials"
                              onClick={(e) => {
                                e.preventDefault();
                                setPerfumesOpen(false);
                                onNavigate('#curated-essentials');
                              }}
                              className="block px-4 py-2 text-[12.5px] text-white/85 transition-colors hover:bg-white/5 hover:text-[#D9B063]"
                            >
                              {sub}
                            </a>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            if (item.label === 'Quiz') {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={onOpenQuiz}
                  className="relative py-2 text-[13px] font-medium tracking-[0.03em] text-white transition-colors hover:text-[#D9B063]"
                >
                  {item.label}
                </button>
              );
            }

            const isCurrent = `#${activeSectionId}` === item.href;

            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className={`relative py-2 text-[13px] tracking-[0.03em] transition-colors ${
                  isCurrent
                    ? 'font-semibold text-[#8F6523]'
                    : 'font-medium text-white hover:text-[#D9B063]'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#C49343]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search fragrances"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 hover:text-[#D9B063]"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </button>

          <a
            href="#curated-essentials"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#curated-essentials');
            }}
            aria-label="Saved fragrances"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 hover:text-[#D9B063]"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C49343] px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className="relative flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-3.5 py-1.5 text-[12px] font-medium text-white transition-all hover:border-[#C49343] hover:bg-white/10 hover:shadow-sm"
          >
            <ShoppingBag className="h-4 w-4 text-[#8F6523]" strokeWidth={1.8} />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C49343] px-1 text-[10px] font-semibold text-[#0B192C]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-white/10 bg-black lg:hidden"
          >
            <div className="space-y-1 px-5 py-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    if (item.label === 'Quiz') {
                      onOpenQuiz();
                    } else {
                      onNavigate(item.href);
                    }
                  }}
                  className="block rounded px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10 hover:text-[#D9B063]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}


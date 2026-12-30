import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Heart,
  Menu,
  MessageCircleQuestionMark,
  Package,
  Search,
  ShoppingCart,
  UserRound,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  EMPTY_FILTERS,
  matchesFilters,
  type Collection,
  type Gender,
  type ShopFilters,
} from '../data/catalogDetails';
import { FULL_CATALOG, NAV_ITEMS } from '../data/fragrances';
import { useEscape } from '../hooks/useEscape';
import { pagePath } from '../hooks/useRoute';
import { IconSwap } from './fx/TextSwap';
import { PopNumber } from './fx/PopNumber';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  activeSectionId: string;
  onNavigate: (href: string) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenQuiz: () => void;
  /** Opens the shop with these filters. */
  onBrowse: (preset: Partial<ShopFilters>) => void;
}

const GROUP_GENDER: Record<string, Gender> = {
  Men: 'masculine',
  Women: 'feminine',
  Unisex: 'unisex',
};

const SUB_COLLECTION: Record<string, Collection> = {
  Niche: 'niche',
  Designer: 'designer',
  'Middle Eastern': 'middle-eastern',
};

const SUB_NOTES: Record<string, string> = {
  'Oud & Resin': 'Oud',
  'Citrus & Tea': 'Bergamot',
  'Woody Botanicals': 'Sandalwood',
  'Floral & Soft': 'Rose',
};

/** Shop filters for a dropdown link such as Men › Niche. */
function presetFor(group: string, sub?: string): Partial<ShopFilters> {
  const gender = GROUP_GENDER[group];
  const collection = sub ? SUB_COLLECTION[sub] : undefined;
  const note = sub ? SUB_NOTES[sub] : undefined;
  return {
    genders: gender ? [gender] : [],
    collections: collection ? [collection] : [],
    notes: note ? [note] : [],
  };
}

/** Links that open a page but stand for a home section, for marking the current link. */
const SECTION_OF_LINK: Record<string, string> = { '#families': 'fragrance-family' };
const sectionOf = (href: string) => SECTION_OF_LINK[href] ?? href.slice(1);

/** The logo already leads home. */
const DESKTOP_ITEMS = NAV_ITEMS.filter(({ href }) => href !== '#top');

/** Pages listed in the phone menu only, where there is room. */
const MOBILE_EXTRA_LINKS = [
  { label: 'Points Bazaar', page: 'bazaar', href: '#bazaar' },
] as const;

/** Links that would open an empty shop are left out until there is a perfume for them. */
const dropdownGroups = (NAV_ITEMS.find((item) => item.dropdown)?.dropdown ?? []).map((group) => ({
  ...group,
  subItems: group.subItems?.filter((sub) => {
    const filters = { ...EMPTY_FILTERS, ...presetFor(group.label, sub) };
    return FULL_CATALOG.some((perfume) => matchesFilters(perfume, filters, []));
  }),
}));

const ICON_BUTTON =
  'relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-colors duration-200 hover:bg-sand/15 hover:text-sand';

/** Reserves the bold width, so the bar does not shift when the weight changes. */
function NavLabel({ label, bold }: { label: string; bold: boolean }) {
  return (
    <span className="inline-grid">
      <span aria-hidden="true" className="invisible font-bold [grid-area:1/1]">
        {label}
      </span>
      <span className={`[grid-area:1/1] ${bold ? 'font-bold' : 'font-medium'}`}>
        {label}
      </span>
    </span>
  );
}

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#C42318] px-1 text-[11px] leading-none font-bold text-white">
      <PopNumber value={count} />
    </span>
  );
}

export function Navbar({
  cartCount,
  wishlistCount,
  activeSectionId,
  onNavigate,
  onOpenCart,
  onOpenSearch,
  onOpenQuiz,
  onBrowse,
}: NavbarProps) {
  const [perfumesOpen, setPerfumesOpen] = useState(false);
  /** When the Perfumes link was last clicked, by event time. */
  const perfumesClickedAt = useRef(-Infinity);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEscape(perfumesOpen || mobileOpen, () => {
    setPerfumesOpen(false);
    setMobileOpen(false);
  });

  /** Turns gold on hover, with a line that draws itself underneath. */
  const linkClass = (isCurrent: boolean, isOpen = false) =>
    `relative py-2 text-[13px] transition-colors duration-200 hover:text-sand after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-sand after:transition-transform after:duration-300 hover:after:scale-x-100 motion-reduce:after:transition-none ${
      isOpen
        ? 'text-sand after:scale-x-100'
        : `after:scale-x-0 ${isCurrent ? 'text-white' : 'text-white/75'}`
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-coal">
      <div className="page-shell flex h-[84px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#top');
          }}
          className="shrink-0 justify-self-start rounded-full"
        >
          <img
            src={`${import.meta.env.BASE_URL}images/figma/hf-logo.webp`}
            alt="Himalayan Fragrance, home"
            width={258}
            height={258}
            className="h-[58px] w-[58px]"
          />
        </a>

        <nav
          className="hidden items-center gap-9 lg:flex"
          aria-label="Main navigation"
        >
          {DESKTOP_ITEMS.map((item) => {
            if (item.dropdown) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onPointerEnter={(e) => {
                    // The page fade after a click makes a resting mouse "enter" again.
                    const justClicked = e.timeStamp - perfumesClickedAt.current < 1000;
                    if (e.pointerType === 'mouse' && !justClicked) setPerfumesOpen(true);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setPerfumesOpen(false);
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setPerfumesOpen(false);
                    }
                  }}
                >
                  {/* Opens the shop. Hovering, or the down arrow key, shows the menu. */}
                  <a
                    href={pagePath('shop')}
                    onClick={(e) => {
                      e.preventDefault();
                      perfumesClickedAt.current = e.timeStamp;
                      setPerfumesOpen(false);
                      onNavigate(item.href);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'ArrowDown') return;
                      e.preventDefault();
                      setPerfumesOpen(true);
                    }}
                    aria-expanded={perfumesOpen}
                    className={`block ${linkClass(false, perfumesOpen)}`}
                  >
                    <NavLabel label={item.label} bold={false} />
                  </a>

                  <AnimatePresence>
                    {perfumesOpen && (
                      <div className="absolute top-full -left-4 z-50 pt-1">
                        {/* Grows out of the button that opened it. */}
                        <motion.div
                          initial={{
                            opacity: 0,
                            scaleX: 0.28,
                            scaleY: 0.12,
                            filter: 'blur(6px)',
                            borderRadius: 28,
                          }}
                          animate={{
                            opacity: 1,
                            scaleX: 1,
                            scaleY: 1,
                            filter: 'blur(0px)',
                            transitionEnd: { filter: 'none' },
                            borderRadius: 12,
                          }}
                          exit={{
                            opacity: 0,
                            scaleX: 0.4,
                            scaleY: 0.2,
                            filter: 'blur(6px)',
                            transition: { duration: 0.14, ease: 'easeIn' },
                          }}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          style={{ transformOrigin: '40px 0px' }}
                          className="flex overflow-hidden border border-white/15 bg-raised shadow-overlay"
                        >
                          <div className="w-36 border-r border-white/10 py-2">
                            {dropdownGroups.map((group, idx) => (
                              <motion.button
                                key={group.label}
                                type="button"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.07 + idx * 0.035 }}
                                onPointerEnter={() => setActiveCategoryIdx(idx)}
                                onFocus={() => setActiveCategoryIdx(idx)}
                                onClick={() => {
                                  setPerfumesOpen(false);
                                  onBrowse(presetFor(group.label));
                                }}
                                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] font-medium transition-colors ${
                                  activeCategoryIdx === idx
                                    ? 'bg-white/10 text-sand'
                                    : 'text-white/85'
                                }`}
                              >
                                {group.label}
                                <ChevronRight className="h-3.5 w-3.5 opacity-70" />
                              </motion.button>
                            ))}
                          </div>
                          <div className="w-48 py-2">
                            {dropdownGroups[activeCategoryIdx]?.subItems?.map(
                              (sub, idx) => (
                                <motion.a
                                  key={sub}
                                  href={`${import.meta.env.BASE_URL}shop/`}
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.07 + idx * 0.035 }}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setPerfumesOpen(false);
                                    onBrowse(
                                      presetFor(dropdownGroups[activeCategoryIdx].label, sub),
                                    );
                                  }}
                                  className="block px-4 py-2 text-[13px] font-medium text-white/85 transition-colors -outline-offset-2 hover:bg-white/5 hover:text-sand"
                                >
                                  {sub}
                                </motion.a>
                              ),
                            )}
                            <a
                              href={`${import.meta.env.BASE_URL}shop/`}
                              onClick={(e) => {
                                e.preventDefault();
                                setPerfumesOpen(false);
                                onBrowse({});
                              }}
                              className="mx-4 mt-2 block border-t border-white/10 pt-2.5 pb-1 text-xs font-semibold tracking-[0.12em] text-sand uppercase transition-colors -outline-offset-2 hover:text-white"
                            >
                              View all perfumes
                            </a>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            const isCurrent = sectionOf(item.href) === activeSectionId;
            return (
              <a
                key={item.label}
                href={item.href}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className={linkClass(isCurrent)}
              >
                <NavLabel label={item.label} bold={isCurrent} />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 justify-self-end lg:-mr-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search fragrances"
            className={ICON_BUTTON}
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </button>
          <a
            href={pagePath('account')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#account');
            }}
            aria-label="Your account"
            className={`${ICON_BUTTON} max-sm:hidden`}
          >
            <UserRound className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </a>
          <button
            type="button"
            onClick={() => onNavigate('#saved')}
            aria-label={`Saved fragrances, ${wishlistCount}`}
            className={ICON_BUTTON}
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.8} />
            <CountBadge count={wishlistCount} />
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart, ${cartCount} items`}
            className={ICON_BUTTON}
          >
            <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.8} />
            <CountBadge count={cartCount} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={`${ICON_BUTTON} lg:hidden`}
          >
            <IconSwap swapKey={mobileOpen ? 'close' : 'open'}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </IconSwap>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-x-0 top-full overflow-hidden border-t border-white/10 bg-coal shadow-overlay lg:hidden"
          >
            <div className="max-h-[calc(100svh-84px)] space-y-1 overflow-y-auto px-2 py-4 sm:px-5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    onNavigate(item.href);
                  }}
                  className="block rounded-md px-3 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10 hover:text-sand"
                >
                  {item.label}
                </a>
              ))}
              {MOBILE_EXTRA_LINKS.map(({ label, page, href }) => (
                <a
                  key={page}
                  href={pagePath(page)}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    onNavigate(href);
                  }}
                  className="block rounded-md px-3 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10 hover:text-sand"
                >
                  {label}
                </a>
              ))}
              <a
                href={pagePath('account')}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigate('#account');
                }}
                className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10 hover:text-sand"
              >
                <UserRound className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                Your account
              </a>
              <a
                href={pagePath('track')}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigate('#track');
                }}
                className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10 hover:text-sand"
              >
                <Package className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                Track your order
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQuiz();
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-[15px] font-medium text-white transition-colors hover:bg-white/10 hover:text-sand"
              >
                <MessageCircleQuestionMark className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                Find your scent
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

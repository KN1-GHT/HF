import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { flushSync } from 'react-dom';
import {
  ALL_BRANDS,
  ALL_NOTES,
  COLLECTIONS,
  EMPTY_FILTERS,
  GENDERS,
  OCCASIONS,
  PRICE_BOUNDS,
  SEASONS,
  SORTS,
  TIMES,
  countActive,
  labelOf,
  matchesFilters,
  sortFragrances,
  type BagChoice,
  type ShopFilters,
  type ShopPaging,
  type SortId,
  type WearId,
} from '../data/catalogDetails';
import { FULL_CATALOG, formatNpr } from '../data/fragrances';
import { toScentNote } from '../data/scento';
import { useEscape } from '../hooks/useEscape';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { FilterSearch, type FilterOption } from './FilterSearch';
import { ProductCard } from './ProductCard';
import { NotePicture } from './ScentNoteBadge';
import { WEAR_ICONS } from './wearIcons';

const WEAR_OPTIONS = [...SEASONS, ...TIMES];

type SetFilters = Dispatch<SetStateAction<ShopFilters>>;

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/* ------------------------------------------------------------ pieces */

function FilterGroup({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  return (
    <section className="border-b border-line py-5 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((prev) => !prev)}
          className="tap-area group flex flex-1 items-center justify-between gap-3 text-left"
        >
          <h3 className="eyebrow text-ochre">{title}</h3>
          <ChevronDown
            className={`h-4 w-4 text-faint transition-transform duration-300 group-hover:text-ink ${
              open ? 'rotate-180' : ''
            }`}
            strokeWidth={1.6}
          />
        </button>
        {action}
      </div>
      <div id={bodyId} className="fold" data-closed={open ? undefined : ''} inert={!open}>
        <div>
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-9 rounded-full border px-4 text-[12.5px] font-semibold tracking-wide transition-[background-color,border-color,color] duration-300 ${
        active
          ? 'border-night bg-night text-white'
          : 'border-line bg-well text-muted hover:border-ink/40 hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

function WearTiles({
  value,
  onToggle,
}: {
  value: WearId[];
  onToggle: (id: WearId) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {WEAR_OPTIONS.map((option) => {
        const Icon = WEAR_ICONS[option.id];
        const active = value.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option.id)}
            className={`flex flex-col items-center gap-1.5 rounded-lg border py-3 text-[12px] font-semibold transition-[background-color,border-color,color] duration-300 ${
              active
                ? 'border-sand bg-cream text-ink'
                : 'border-transparent bg-paper text-muted hover:border-line hover:text-ink'
            }`}
          >
            <Icon className={`h-[18px] w-[18px] ${active ? 'text-ochre' : ''}`} strokeWidth={1.5} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function PriceRange({
  value,
  onChange,
}: {
  value: [number, number] | null;
  onChange: (next: [number, number] | null) => void;
}) {
  const [min, max] = PRICE_BOUNDS;
  const [lo, hi] = value ?? PRICE_BOUNDS;
  const pct = (n: number) => ((n - min) / (max - min)) * 100;
  const commit = (next: [number, number]) =>
    onChange(next[0] <= min && next[1] >= max ? null : next);

  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px] font-semibold text-ink tabular-nums">
        <span>{formatNpr(lo)}</span>
        <span>{formatNpr(hi)}</span>
      </div>
      <div className="dual-range mt-3">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
        <div
          className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-night"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={500}
          value={lo}
          aria-label="Lowest price"
          aria-valuetext={formatNpr(lo)}
          onChange={(e) => commit([Math.min(Number(e.target.value), hi - 500), hi])}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={500}
          value={hi}
          aria-label="Highest price"
          aria-valuetext={formatNpr(hi)}
          onChange={(e) => commit([lo, Math.max(Number(e.target.value), lo + 500)])}
        />
      </div>
    </div>
  );
}

/** Each name with the ids of the perfumes that choosing it alone would show. */
const indexBy = (key: 'brands' | 'notes', names: string[]) =>
  names.map((name) => ({
    name,
    perfumeIds: new Set(
      FULL_CATALOG.filter((f) => matchesFilters(f, { ...EMPTY_FILTERS, [key]: [name] }, [])).map(
        (f) => f.id,
      ),
    ),
  }));

const BRAND_INDEX = indexBy('brands', ALL_BRANDS);
/** The notes found in most perfumes come first. */
const NOTE_INDEX = indexBy('notes', ALL_NOTES).sort(
  (a, b) => b.perfumeIds.size - a.perfumeIds.size,
);

const countWithin = (index: typeof BRAND_INDEX, perfumes: Fragrance[]): FilterOption[] =>
  index.map(({ name, perfumeIds }) => ({
    name,
    count: perfumes.filter((f) => perfumeIds.has(f.id)).length,
  }));

function FilterPanel({
  filters,
  setFilters,
  wishlist,
}: {
  filters: ShopFilters;
  setFilters: SetFilters;
  wishlist: string[];
}) {
  const set = <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const brandOptions = useMemo(() => {
    // Another brand widens the results, so ignore the brands already chosen.
    const others = { ...filters, brands: [] };
    return countWithin(BRAND_INDEX, FULL_CATALOG.filter((f) => matchesFilters(f, others, wishlist)));
  }, [filters, wishlist]);
  const noteOptions = useMemo(
    // Another note narrows them: a perfume must have every note chosen.
    () => countWithin(NOTE_INDEX, FULL_CATALOG.filter((f) => matchesFilters(f, filters, wishlist))),
    [filters, wishlist],
  );

  return (
    <div>
      <FilterGroup title="When to wear">
        <WearTiles value={filters.wear} onToggle={(id) => set('wear', toggle(filters.wear, id))} />
      </FilterGroup>

      <FilterGroup
        title="Price"
        action={
          filters.price && (
            <button
              type="button"
              onClick={() => set('price', null)}
              className="tap-area text-xs font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Reset
            </button>
          )
        }
      >
        <PriceRange value={filters.price} onChange={(next) => set('price', next)} />
      </FilterGroup>

      <FilterGroup title="Gender">
        <div className="flex flex-wrap gap-2">
          {GENDERS.map((g) => (
            <Chip key={g.id} active={filters.genders.includes(g.id)} onClick={() => set('genders', toggle(filters.genders, g.id))}>
              {g.short}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Perfect for">
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <Chip key={o.id} active={filters.occasions.includes(o.id)} onClick={() => set('occasions', toggle(filters.occasions, o.id))}>
              {o.label}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Brand">
        <FilterSearch
          noun="brands"
          options={brandOptions}
          values={filters.brands}
          onChange={(next) => set('brands', next)}
        />
      </FilterGroup>

      <FilterGroup title="Notes">
        <FilterSearch
          noun="notes"
          options={noteOptions}
          values={filters.notes}
          onChange={(next) => set('notes', next)}
          renderIcon={(name) => <NotePicture note={toScentNote(name)} />}
        />
      </FilterGroup>

      <FilterGroup title="Collection">
        <div className="flex flex-wrap gap-2">
          {COLLECTIONS.map((c) => (
            <Chip key={c.id} active={filters.collections.includes(c.id)} onClick={() => set('collections', toggle(filters.collections, c.id))}>
              {c.label}
            </Chip>
          ))}
        </div>
      </FilterGroup>
    </div>
  );
}

/** One removable chip per choice, above the results. */
function ActiveChips({ filters, setFilters }: { filters: ShopFilters; setFilters: SetFilters }) {
  const chips: { key: string; label: string; remove: () => void }[] = [];
  const drop = <K extends 'wear' | 'genders' | 'occasions' | 'brands' | 'notes' | 'collections'>(
    key: K,
    value: ShopFilters[K][number],
  ) =>
    setFilters((prev) => ({
      ...prev,
      [key]: (prev[key] as string[]).filter((v) => v !== value),
    }));

  if (filters.savedOnly)
    chips.push({ key: 'saved', label: 'Saved only', remove: () => setFilters((p) => ({ ...p, savedOnly: false })) });
  if (filters.query.trim())
    chips.push({ key: 'q', label: `“${filters.query.trim()}”`, remove: () => setFilters((p) => ({ ...p, query: '' })) });
  filters.wear.forEach((w) => chips.push({ key: `w-${w}`, label: labelOf(WEAR_OPTIONS, w), remove: () => drop('wear', w) }));
  if (filters.price)
    chips.push({
      key: 'price',
      label: `${formatNpr(filters.price[0])} – ${formatNpr(filters.price[1])}`,
      remove: () => setFilters((p) => ({ ...p, price: null })),
    });
  filters.genders.forEach((g) => chips.push({ key: `g-${g}`, label: labelOf(GENDERS, g), remove: () => drop('genders', g) }));
  filters.occasions.forEach((o) => chips.push({ key: `o-${o}`, label: labelOf(OCCASIONS, o), remove: () => drop('occasions', o) }));
  filters.brands.forEach((b) => chips.push({ key: `b-${b}`, label: b, remove: () => drop('brands', b) }));
  filters.notes.forEach((n) => chips.push({ key: `n-${n}`, label: `Note: ${n}`, remove: () => drop('notes', n) }));
  filters.collections.forEach((c) => chips.push({ key: `c-${c}`, label: labelOf(COLLECTIONS, c), remove: () => drop('collections', c) }));

  if (chips.length === 0) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false}>
        {chips.map((chip) => (
          <motion.button
            key={chip.key}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            type="button"
            onClick={chip.remove}
            aria-label={`Remove filter ${chip.label}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-well pr-2.5 pl-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40"
          >
            {chip.label}
            <X className="h-3 w-3 text-muted" />
          </motion.button>
        ))}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setFilters((p) => ({ ...EMPTY_FILTERS, sort: p.sort }))}
        className="tap-area ml-1 text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink"
      >
        Clear all
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- page */

interface ShopPageProps {
  filters: ShopFilters;
  setFilters: SetFilters;
  /** Null until the visitor asks for more than the first page. */
  paging: ShopPaging | null;
  onPage: (paging: ShopPaging) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  onOpenFamily: (family: FragranceFamilyId) => void;
  onGoHome: () => void;
  /** Told when the mobile filter drawer opens or closes, to pause page scrolling. */
  onDrawerChange: (open: boolean) => void;
  /** Whether the filter column on wide screens is collapsed. */
  filtersHidden: boolean;
  onFiltersHiddenChange: (hidden: boolean) => void;
}

const PAGE_SIZE = 12;
/** The header and the bar with the filter button, which stay in view. */
const STICKY_HEIGHT = 148;
/** Where the filter panel sticks, as in its class. */
const PANEL_TOP = 108;

/** The filters, except that a typed search waits for a pause in typing. */
function useSettledFilters(filters: ShopFilters) {
  const [settled, setSettled] = useState(filters);
  const typing = filters.query !== settled.query && filters.query !== '';
  if (!typing && filters !== settled) setSettled(filters);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => setSettled(filters), 200);
    return () => window.clearTimeout(timer);
  }, [filters, typing]);

  return settled;
}

export function ShopPage({
  filters,
  setFilters,
  paging,
  onPage,
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onOpenFamily,
  onGoHome,
  onDrawerChange,
  filtersHidden,
  onFiltersHiddenChange,
}: ShopPageProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => {
    onDrawerChange(drawerOpen);
    return () => onDrawerChange(false);
  }, [drawerOpen, onDrawerChange]);
  const filtersId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const filterToggleRef = useRef<HTMLButtonElement>(null);
  /** Changes the number of columns, keeping the perfume being looked at in place. */
  const setFiltersHidden = (hidden: boolean) => {
    const cards = [...(gridRef.current?.children ?? [])] as HTMLElement[];
    const current =
      cards[0] && cards[0].getBoundingClientRect().top < 0
        ? cards.find((card) => card.getBoundingClientRect().bottom > STICKY_HEIGHT)
        : undefined;
    const before = current?.offsetTop ?? 0;
    // The browser would correct the scroll as well, by whatever else is on screen.
    const root = document.documentElement;
    root.style.overflowAnchor = 'none';
    flushSync(() => onFiltersHiddenChange(hidden));
    if (current) window.scrollBy({ top: current.offsetTop - before, behavior: 'instant' });
    // Near the end of the results the panel is pushed up, so go back to where it starts.
    const panelTop = panelRef.current?.getBoundingClientRect().top ?? 0;
    if (!hidden && panelTop < PANEL_TOP) {
      window.scrollBy({ top: panelTop - PANEL_TOP, behavior: 'instant' });
    }
    requestAnimationFrame(() => requestAnimationFrame(() => (root.style.overflowAnchor = '')));
  };
  const collapseFilters = () => {
    setFiltersHidden(true);
    // The arrow is hidden along with the filters, so keyboard users carry on from the button.
    filterToggleRef.current?.focus({ preventScroll: true });
  };
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEscape(drawerOpen, () => setDrawerOpen(false));

  useEffect(() => {
    const homeTitle = document.title;
    document.title = 'Shop all perfumes — Himalayan Fragrance';
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = homeTitle;
    };
  }, []);

  // The controls update at once; the grid follows when the browser has time.
  const shownFilters = useDeferredValue(useSettledFilters(filters));
  const results = useMemo(
    () =>
      sortFragrances(
        FULL_CATALOG.filter((f) => matchesFilters(f, shownFilters, wishlist)),
        shownFilters.sort,
      ),
    [shownFilters, wishlist],
  );
  const activeCount = countActive(filters);

  // Any change to the filters starts again from the first page.
  const shownCount = paging?.filters === shownFilters ? paging.count : PAGE_SIZE;
  const visible = results.slice(0, shownCount);
  const gridRef = useRef<HTMLDivElement>(null);
  const showMore = () => {
    flushSync(() => onPage({ filters: shownFilters, count: shownCount + PAGE_SIZE }));
    // Keyboard users carry on from the first new perfume.
    gridRef.current?.children[shownCount]
      ?.querySelector<HTMLElement>('a')
      ?.focus({ preventScroll: true });
  };

  return (
    <div className="on-light bg-ivory text-ink">
      <div className="page-shell pt-8 pb-20 lg:pt-12">
        <nav aria-label="Breadcrumb" className="text-xs text-faint">
          <ol className="flex items-center gap-2">
            <li>
              <a
                href={import.meta.env.BASE_URL}
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="hover:text-ink"
              >
                Home
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-muted">Shop</li>
          </ol>
        </nav>

        <header className="mt-6 flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-ochre">The collection</p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="title-serif mt-3 text-[44px] text-ink outline-none sm:text-[56px]"
            >
              {filters.savedOnly ? 'Your saved scents' : 'All perfumes'}
            </h1>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
              Authentic niche and designer perfumery, in full bottles or travel decants.
              Filter by season, mood and note to find yours.
            </p>
          </div>

          <label className="relative flex h-11 w-full items-center gap-2 border-b border-line text-ink focus-within:border-ink has-focus-visible:rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus lg:w-80">
            <Search className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.6} />
            <span className="sr-only">Search perfumes</span>
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
              placeholder="Search by name, house or note"
              className="h-full w-full bg-transparent text-base outline-none sm:text-[14px] placeholder:text-faint"
            />
          </label>
        </header>

        <div
          className={`mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 xl:gap-14 ${
            filtersHidden ? '' : 'lg:grid-cols-[272px_minmax(0,1fr)]'
          }`}
        >
          <aside
            id={filtersId}
            aria-label="Filters"
            className={filtersHidden ? 'hidden' : 'max-lg:hidden'}
          >
            {/* Stays in view while the results scroll. It scrolls on its own when taller than the
                screen; overscroll-contain stops that scroll spilling into the page's smooth scroll. */}
            <div
              ref={panelRef}
              className="no-scrollbar sticky top-[108px] max-h-[calc(100svh-128px)] overflow-y-auto overscroll-contain pr-3"
              data-lenis-prevent
            >
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-[15px] font-semibold text-ink">Refine</h2>
                <div className="flex items-center gap-2">
                  {activeCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilters((p) => ({ ...EMPTY_FILTERS, sort: p.sort }))}
                      className="text-xs font-semibold text-muted hover:text-ink"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={collapseFilters}
                    aria-label="Collapse filters"
                    className="grid h-9 w-9 place-items-center rounded-full bg-night text-white transition-colors hover:bg-night-hover"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <FilterPanel filters={filters} setFilters={setFilters} wishlist={wishlist} />
            </div>
          </aside>

          <div className="min-w-0">
            {/* Stays in view, so the filters can be opened from anywhere in the results. On phones
                the count slides under the header and only the buttons stay. */}
            <div className="sticky top-[52px] z-20 -mx-3 -mt-3 flex flex-col justify-between gap-x-3 gap-y-2 bg-ivory px-3 py-3 sm:top-[84px] sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <button
                  ref={filterToggleRef}
                  type="button"
                  aria-expanded={!filtersHidden}
                  aria-controls={filtersId}
                  onClick={() => setFiltersHidden(!filtersHidden)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-well px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink/40 max-lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  {filtersHidden ? 'Show filters' : 'Hide filters'}
                  {filtersHidden && activeCount > 0 && ` (${activeCount})`}
                </button>
                <p className="text-[13px] text-muted" aria-live="polite">
                  <span className="font-semibold text-ink">{results.length}</span>{' '}
                  {results.length === 1 ? 'perfume' : 'perfumes'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex shrink-0 h-10 items-center gap-2 rounded-full border border-line bg-well px-4 text-[13px] font-semibold text-ink lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
                  Filters{activeCount > 0 && ` (${activeCount})`}
                </button>
                <button
                  type="button"
                  aria-pressed={filters.savedOnly}
                  aria-label="Saved"
                  onClick={() => setFilters((p) => ({ ...p, savedOnly: !p.savedOnly }))}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-[13px] font-semibold transition-colors sm:px-4 ${
                    filters.savedOnly ? 'border-night bg-night text-white' : 'border-line bg-well text-ink hover:border-ink/40'
                  }`}
                >
                  <Heart className="h-4 w-4" strokeWidth={1.6} fill={filters.savedOnly ? 'currentColor' : 'none'} />
                  <span className="max-sm:hidden">Saved</span>
                </button>
                <label className="relative inline-flex h-10 min-w-0 items-center rounded-full border border-line bg-well pr-9 pl-4 max-sm:flex-1 text-[13px] font-semibold text-ink focus-within:border-ink/40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
                  <span className="sr-only">Sort by</span>
                  <select
                    value={filters.sort}
                    onChange={(e) => setFilters((p) => ({ ...p, sort: e.target.value as SortId }))}
                    className="w-full appearance-none truncate bg-transparent outline-none max-sm:text-base"
                  >
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted" strokeWidth={1.6} />
                </label>
              </div>
            </div>

            <ActiveChips filters={filters} setFilters={setFilters} />

            {results.length > 0 ? (
              <div
                ref={gridRef}
                className={`mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 ${
                  filtersHidden ? 'lg:grid-cols-4' : 'xl:grid-cols-3'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {visible.map((fragrance, idx) => (
                    <motion.div
                      key={fragrance.id}
                      layout="position"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.35, delay: Math.min(idx % PAGE_SIZE, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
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
              <div className="mt-6 rounded-2xl border border-dashed border-line px-6 py-20 text-center">
                <p className="title-serif text-3xl text-ink">
                  {filters.savedOnly && wishlist.length === 0
                    ? 'Nothing saved yet'
                    : 'No perfumes match'}
                </p>
                <p className="mx-auto mt-3 max-w-sm text-[14px] text-muted">
                  {filters.savedOnly && wishlist.length === 0
                    ? 'Tap the heart on any perfume to keep it here.'
                    : 'Try removing a filter or two, or widening the price range.'}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters((p) => ({ ...EMPTY_FILTERS, sort: p.sort }))}
                  className="mt-6 h-11 rounded-md bg-night px-7 text-[12px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-night-hover"
                >
                  Show all perfumes
                </button>
              </div>
            )}

            {results.length > visible.length && (
              <div className="mt-10 flex flex-col items-center gap-4">
                <p className="text-[13px] text-muted">
                  Showing {visible.length} of {results.length}
                </p>
                <button
                  type="button"
                  onClick={showMore}
                  className="h-11 rounded-md bg-night px-7 text-[12px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-night-hover"
                >
                  Show more
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-coal-deep/50 lg:hidden"
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="on-light fixed top-0 left-0 z-50 flex h-svh w-full max-w-sm flex-col bg-ivory shadow-overlay lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="title-serif text-2xl text-ink">Refine</h2>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                  className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-night/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5" data-lenis-prevent>
                <FilterPanel filters={filters} setFilters={setFilters} wishlist={wishlist} />
              </div>
              <div className="flex gap-3 border-t border-line px-5 py-4">
                <button
                  type="button"
                  onClick={() => setFilters((p) => ({ ...EMPTY_FILTERS, sort: p.sort }))}
                  className="h-11 flex-1 rounded-md border border-line text-[12px] font-bold tracking-[0.14em] text-ink uppercase"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="h-11 flex-[2] rounded-md bg-night text-[12px] font-bold tracking-[0.14em] text-white uppercase"
                >
                  Show {results.length} {results.length === 1 ? 'perfume' : 'perfumes'}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

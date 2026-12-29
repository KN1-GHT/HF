import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  ATOMIZERS,
  GENDERS,
  OCCASIONS,
  SEASONS,
  TIMES,
  COLLECTIONS,
  detailsOf,
  labelOf,
  sizesOf,
  type Atomizer,
  type BagChoice,
  type ShopFilters,
  type SizeOption,
} from '../data/catalogDetails';
import { pointsEarnedBy } from '../data/rewards';
import { familyOfNoteName, familySectionId } from '../data/families';
import { formatNpr } from '../data/fragrances';
import { PREMIUM_BOX } from '../data/premiumBox';
import { recommendFor, type Recommendation } from '../data/recommendations';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { DecantVial } from './DecantVial';
import { LikeButton } from './fx/LikeButton';
import { PopNumber } from './fx/PopNumber';
import { SuccessCheck } from './fx/SuccessCheck';
import { TextSwap } from './fx/TextSwap';
import { ProductCard } from './ProductCard';
import { pagePath } from '../hooks/useRoute';
import { leftOf, useLowStock } from '../hooks/useStock';
import { useScentProfile } from '../hooks/useScentProfile';
import { NoteCredits, NoteRows } from './ScentProfile';
import { WEAR_ICONS } from './wearIcons';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------ gallery */

type Slide = { kind: 'photo'; src: string } | { kind: 'decant' };

function SlideView({
  slide,
  fragrance,
  atomizer,
  decantMl,
}: {
  slide: Slide;
  fragrance: Fragrance;
  atomizer: Atomizer;
  decantMl: number;
}) {
  if (slide.kind === 'decant') {
    return (
      <span className="flex h-full w-full items-center justify-center py-[8%]">
        <DecantVial color={atomizer.color} name={fragrance.name} ml={decantMl} className="h-full w-auto" />
      </span>
    );
  }
  return (
    <BottleVisual
      src={slide.src}
      alt={`${fragrance.brand} ${fragrance.name} bottle`}
      brand={fragrance.brand}
      name={fragrance.name}
      fit={slide.src.includes('/figma/') ? 'cover' : 'contain'}
    />
  );
}

function Gallery({
  fragrance,
  slides,
  index,
  onIndex,
  atomizer,
  decantMl,
  liked,
  onToggleLike,
}: {
  fragrance: Fragrance;
  slides: Slide[];
  index: number;
  onIndex: (next: number) => void;
  atomizer: Atomizer;
  decantMl: number;
  liked: boolean;
  onToggleLike: () => void;
}) {
  const [direction, setDirection] = useState(1);
  const go = (next: number) => {
    const wrapped = (next + slides.length) % slides.length;
    setDirection(next > index ? 1 : -1);
    onIndex(wrapped);
  };
  const many = slides.length > 1;

  const onKeyDown = (e: KeyboardEvent) => {
    if (!many) return;
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  };

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row" onKeyDown={onKeyDown}>
      {many && (
        <ul className="flex gap-3 lg:flex-col" aria-label="Pictures">
          {slides.map((slide, idx) => (
            <li key={idx}>
              <button
                type="button"
                onClick={() => go(idx)}
                aria-label={slide.kind === 'decant' ? 'Show the decant' : 'Show the bottle'}
                aria-current={idx === index}
                className={`relative block h-[76px] w-[68px] overflow-hidden rounded-lg border bg-well transition-[border-color,opacity] duration-300 ${
                  idx === index ? 'border-ink' : 'border-line opacity-70 hover:opacity-100'
                }`}
              >
                {slide.kind === 'decant' ? (
                  <span className="flex h-full items-center justify-center py-1.5">
                    <DecantVial color={atomizer.color} name={fragrance.name} ml={decantMl} className="h-full w-auto" />
                  </span>
                ) : (
                  <BottleVisual src={slide.src} alt="" brand={fragrance.brand} name={fragrance.name} fit="cover" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="group relative aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-well shadow-soft sm:aspect-square">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 40 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -40 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease: EASE }}
            drag={many ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(index + 1);
              else if (info.offset.x > 60) go(index - 1);
            }}
            className="absolute inset-0"
          >
            <SlideView slide={slides[index]} fragrance={fragrance} atomizer={atomizer} decantMl={decantMl} />
          </motion.div>
        </AnimatePresence>

        {many && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous picture"
              className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink opacity-0 shadow-soft backdrop-blur transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100 max-lg:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next picture"
              className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink opacity-0 shadow-soft backdrop-blur transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100 max-lg:opacity-100"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </>
        )}

        <span className="absolute top-4 right-4">
          <LikeButton
            liked={liked}
            onToggle={onToggleLike}
            label={`Save ${fragrance.brand} ${fragrance.name} to wishlist`}
          />
        </span>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- purchase */

function Description({ text }: { text: string | undefined }) {
  const [expanded, setExpanded] = useState(false);
  if (text === undefined) {
    return (
      <div className="space-y-2.5 motion-safe:animate-pulse" role="status">
        <span className="sr-only">Loading description</span>
        <div className="h-3 w-full rounded bg-line" />
        <div className="h-3 w-11/12 rounded bg-line" />
        <div className="h-3 w-3/5 rounded bg-line" />
      </div>
    );
  }
  const long = text.length > 220;
  return (
    <div>
      <p className={`text-[15px] leading-[1.75] text-muted ${long && !expanded ? 'line-clamp-3' : ''}`}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="tap-area mt-1.5 text-[13px] font-semibold text-ink underline underline-offset-4"
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- page */

/* ---------------------------------------------------- recommendations */

interface RecommendationRowProps {
  eyebrow: string;
  title: string;
  intro: string;
  picks: Recommendation[];
  onViewAll?: () => void;
  cardProps: Pick<
    ProductPageProps,
    'wishlist' | 'onToggleWishlist' | 'onAddToBag' | 'onOpenProduct' | 'onOpenFamily'
  >;
}

function RecommendationRow({ eyebrow, title, intro, picks, onViewAll, cardProps }: RecommendationRowProps) {
  const { wishlist, ...actions } = cardProps;
  if (picks.length === 0) return null;
  return (
    <section className="mt-20 border-t border-line pt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-ochre">{eyebrow}</p>
          <h2 className="title-serif mt-3 text-[34px] text-ink">{title}</h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted">{intro}</p>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="tap-area cta eyebrow inline-flex shrink-0 items-center gap-2 text-ink max-sm:hidden"
          >
            View all
            <ArrowRight className="chevron h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        )}
      </div>
      {/* On phones, a row to swipe, with the next card peeking in from the side. */}
      <ul className="no-scrollbar mt-8 grid gap-5 max-sm:-mx-5 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-5 max-sm:auto-cols-[82%] max-sm:grid-flow-col max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-2 sm:grid-cols-2 xl:grid-cols-4">
        {picks.map(({ fragrance, reason }) => (
          <li key={fragrance.id} className="row-span-2 grid min-w-0 grid-rows-subgrid gap-y-2.5 max-sm:snap-start">
            {/* The rows are shared, so cards line up however long the reasons are. */}
            <p className="self-end text-[13px] leading-snug font-semibold text-ochre">{reason}</p>
            <ProductCard
              fragrance={fragrance}
              isWishlisted={wishlist.includes(fragrance.id)}
              {...actions}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface ProductPageProps {
  fragrance: Fragrance;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  /** False when it could not be added. */
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onBuyNow: (fragrance: Fragrance, choice: BagChoice) => void;
  onOpenProduct: (fragrance: Fragrance) => void;
  onOpenFamily: (family: FragranceFamilyId) => void;
  onBrowse: (preset: Partial<ShopFilters>) => void;
  onGoHome: () => void;
}

/** Give it a key per fragrance so its choices start fresh for each one. */
export function ProductPage({
  fragrance,
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
  onOpenProduct,
  onOpenFamily,
  onBrowse,
  onGoHome,
}: ProductPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const details = detailsOf(fragrance);
  const sizes = sizesOf(fragrance);
  const profile = useScentProfile(fragrance);
  const pyramid = profile === undefined ? undefined : (profile?.pyramid ?? fragrance.pyramid);

  const [size, setSize] = useState<SizeOption>(sizes.find((s) => s.ml === 5) ?? sizes[0]);
  const [atomizer, setAtomizer] = useState<Atomizer>(ATOMIZERS[0]);
  const [quantity, setQuantity] = useState(1);
  const [slideIndex, setSlideIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  const stock = useLowStock();
  const left = leftOf(stock, fragrance.id, size.id);
  const soldOut = left === 0;

  const hasDecants = sizes.some((s) => s.kind === 'decant');
  const slides: Slide[] = [
    { kind: 'photo', src: fragrance.image },
    ...(hasDecants ? [{ kind: 'decant' } as const] : []),
  ];
  const decantMl = size.kind === 'decant' ? size.ml : (sizes.find((s) => s.kind === 'decant')?.ml ?? 5);

  useEffect(() => {
    const homeTitle = document.title;
    document.title = `${fragrance.name} by ${details.house.name} — Himalayan Fragrance`;
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = homeTitle;
      window.clearTimeout(timerRef.current);
    };
  }, [fragrance, details.house.name]);

  const choice = (): BagChoice => ({
    size,
    atomizer: size.kind === 'decant' ? atomizer : undefined,
    quantity: Math.min(quantity, left),
  });

  const pickSize = (next: SizeOption) => {
    setSize(next);
    // Show what they are buying: the decant, or the full bottle.
    setSlideIndex(next.kind === 'decant' && hasDecants ? 1 : 0);
  };

  const handleAdd = () => {
    if (!onAddToBag(fragrance, choice())) return;
    setJustAdded(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  const genderLabel = labelOf(GENDERS, details.gender);
  const wearIds = [...SEASONS, ...TIMES];
  const worn = new Set<string>([...details.seasons, ...details.times]);
  const { smellsLike, byNotes, byFeeling } = recommendFor(fragrance, {
    shownNotes: Object.values(pyramid ?? fragrance.pyramid).flat(),
    isSoldOut: (item) => sizesOf(item).every(({ id }) => leftOf(stock, item.id, id) === 0),
  });
  const cardProps = { wishlist, onToggleWishlist, onAddToBag, onOpenProduct, onOpenFamily };

  return (
    <div className="on-light bg-ivory text-ink">
      <article className="page-shell pt-6 pb-20 lg:pt-8">
        <nav aria-label="Breadcrumb" className="text-xs text-faint">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <a
                href={import.meta.env.BASE_URL}
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="tap-area hover:text-ink"
              >
                Home
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <button type="button" onClick={() => onBrowse({})} className="tap-area hover:text-ink">
                Shop
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <button type="button" onClick={() => onBrowse({ genders: [details.gender] })} className="tap-area hover:text-ink">
                {genderLabel}
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-muted">
              {fragrance.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-[108px]">
              <Gallery
                fragrance={fragrance}
                slides={slides}
                index={Math.min(slideIndex, slides.length - 1)}
                onIndex={setSlideIndex}
                atomizer={atomizer}
                decantMl={decantMl}
                liked={wishlist.includes(fragrance.id)}
                onToggleLike={() => onToggleWishlist(fragrance.id)}
              />
            </div>
          </div>

          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <button
              type="button"
              onClick={() => onBrowse({ brands: [details.house.name] })}
              className="tap-area eyebrow text-ochre hover:underline hover:underline-offset-4"
            >
              {details.house.name}
            </button>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="title-serif mt-3 text-[40px] text-ink outline-none sm:text-[52px]"
            >
              {fragrance.name}
            </h1>
            <p className="mt-2 text-[13px] text-muted">
              {fragrance.concentration} · {genderLabel}
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <PopNumber value={formatNpr(size.priceNpr)} className="text-[26px] font-semibold tracking-tight text-ink tabular-nums" />
              <span className="text-[13px] font-medium text-ochre">
                {pointsEarnedBy(size.priceNpr).toLocaleString('en-NP')} reward points
              </span>
            </div>

            <div className="mt-6 border-t border-line pt-6">
              <Description text={profile === undefined ? undefined : (profile?.description ?? fragrance.description)} />
            </div>

            <fieldset className="mt-7">
              <legend className="text-[13px] text-muted">
                Size: <span className="font-semibold text-ink">{size.kind === 'decant' ? `${size.label} decant` : `${size.label} full bottle`}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((option) => {
                  const active = option.id === size.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => pickSize(option)}
                      className={`h-11 min-w-[64px] rounded-md border px-4 text-[13px] font-semibold transition-[border-color,background-color,color] duration-300 ${
                        active ? 'border-ink bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'border-line text-muted hover:border-ink/40 hover:text-ink'
                      }`}
                    >
                      {option.label}
                      {option.kind === 'bottle' && <span className="ml-1.5 text-xs font-medium text-faint">Bottle</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="fold" data-closed={size.kind === 'decant' ? undefined : ''} inert={size.kind !== 'decant'}>
              <div>
                <fieldset className="pt-6">
                  <legend className="float-left w-full text-[13px] text-muted">
                    Atomizer: <span className="font-semibold text-ink">{atomizer.label}</span>
                  </legend>
                  <div className="clear-both flex gap-3 pt-3">
                    {ATOMIZERS.map((option) => {
                      const active = option.id === atomizer.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={option.label}
                          title={option.label}
                          onClick={() => {
                            setAtomizer(option);
                            if (hasDecants) setSlideIndex(1);
                          }}
                          className={`grid h-10 w-10 place-items-center rounded-full border transition-[border-color,transform] duration-300 hover:scale-105 ${
                            active ? 'border-ink' : 'border-transparent'
                          }`}
                        >
                          <span
                            className="h-7 w-7 rounded-full shadow-[inset_0_-3px_6px_rgb(0_0_0/0.18),inset_0_2px_3px_rgb(255_255_255/0.35)]"
                            style={{ backgroundColor: option.color }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="inline-flex h-12 items-center rounded-md border border-line">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity === 1}
                  aria-label="One fewer"
                  className="grid h-full w-10 place-items-center text-ink transition-opacity disabled:opacity-30"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-6 text-center text-[14px] font-semibold text-ink tabular-nums" aria-live="polite">
                  <PopNumber value={quantity} />
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, left, q + 1))}
                  disabled={quantity >= Math.min(10, left)}
                  aria-label="One more"
                  className="grid h-full w-10 place-items-center text-ink transition-opacity disabled:opacity-30"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="flex h-12 flex-1 items-center justify-center rounded-md bg-night px-6 text-[12px] font-bold tracking-[0.16em] text-white uppercase transition-colors duration-300 hover:bg-night-hover disabled:opacity-50 disabled:hover:bg-night"
              >
                <TextSwap swapKey={soldOut ? 'sold-out' : justAdded ? 'added' : 'add'}>
                  {soldOut ? (
                    'Sold out'
                  ) : justAdded ? (
                    <>
                      Added
                      <SuccessCheck className="h-[18px] w-[18px]" />
                    </>
                  ) : (
                    'Add to cart'
                  )}
                </TextSwap>
              </button>
              <button
                type="button"
                onClick={() => onBuyNow(fragrance, choice())}
                disabled={soldOut}
                className="h-12 rounded-md border border-ink px-6 text-[12px] font-bold tracking-[0.16em] text-ink uppercase transition-colors duration-300 hover:bg-night hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink max-sm:w-full"
              >
                Buy now
              </button>
            </div>

            <p role="status" className="mt-3 text-[13px] font-semibold text-ochre empty:hidden">
              {soldOut
                ? 'This size is sold out. Another size may still be here.'
                : left !== Infinity && `Only ${left} left in this size.`}
            </p>

            <ul className="mt-7 grid grid-cols-[auto_auto_auto] justify-between gap-3 border-t border-line pt-6 text-center text-xs leading-snug text-muted">
              <li className="flex flex-col items-center gap-2">
                <ShieldCheck className="h-[18px] w-[18px] text-ochre" strokeWidth={1.4} />
                100% authentic
              </li>
              <li className="flex flex-col items-center gap-2">
                <Truck className="h-[18px] w-[18px] text-ochre" strokeWidth={1.4} />
                Express delivery in Kathmandu
              </li>
              <li className="flex flex-col items-center gap-2">
                <Gift className="h-[18px] w-[18px] text-ochre" strokeWidth={1.4} />
                Premium box for {formatNpr(PREMIUM_BOX.priceNpr)}
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Notes, character and house */}
        <div className="mt-20 grid grid-cols-1 gap-14 border-t border-line pt-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="title-serif text-[34px] text-ink">Fragrance notes</h2>
            <div className="mt-7">
              <NoteRows
                pyramid={pyramid}
                linkFor={(name) => {
                  const family = familyOfNoteName(name, fragrance);
                  return {
                    href: pagePath('families', familySectionId(family)),
                    onOpen: () => onOpenFamily(family),
                  };
                }}
              />
            </div>
            {pyramid && (
              <div className="mt-6 space-y-2 text-xs text-faint">
                {profile && (
                  <p>
                    Notes from{' '}
                    <a href={profile.pageUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                      Scento
                    </a>
                  </p>
                )}
                <NoteCredits names={[...pyramid.top, ...pyramid.heart, ...pyramid.base]} />
              </div>
            )}

            <section className="mt-14 max-w-xl">
              <p className="eyebrow flex items-center gap-4 text-ochre">
                The house
                <span aria-hidden="true" className="h-px w-12 bg-sand" />
              </p>
              <p className="title-serif mt-4 text-[22px] leading-[1.5] text-ink">
                {details.house.story}
              </p>
              <button
                type="button"
                onClick={() => onBrowse({ brands: [details.house.name] })}
                className="cta tap-area eyebrow mt-5 inline-flex items-center gap-2 text-ink"
              >
                Explore the house
                <ArrowRight className="chevron h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </section>
          </div>

          <aside className="space-y-9 lg:col-span-5">
            <section>
              <h2 className="eyebrow text-ink">When to wear</h2>
              <ul className="mt-4 grid grid-cols-6 gap-1.5 max-sm:grid-cols-3">
                {wearIds.map((option) => {
                  const Icon = WEAR_ICONS[option.id];
                  const on = worn.has(option.id);
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        onClick={() => onBrowse({ wear: [option.id] })}
                        aria-label={`${option.label}: ${on ? 'a good match' : 'less suited'}. Show perfumes for ${option.label}`}
                        className={`flex w-full flex-col items-center gap-1.5 rounded-lg py-3 text-xs font-semibold transition-colors duration-300 ${
                          on ? 'bg-cream text-ink hover:bg-sand-light' : 'bg-paper text-muted hover:text-ink'
                        }`}
                      >
                        <Icon className={`h-[18px] w-[18px] ${on ? 'text-ochre' : ''}`} strokeWidth={1.5} />
                        {option.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="border-t border-line pt-8">
              <h2 className="eyebrow text-ink">Perfect for</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {details.occasions.map((o) => (
                  <li key={o}>
                    <button
                      type="button"
                      onClick={() => onBrowse({ occasions: [o] })}
                      className="h-9 rounded-full border border-line bg-well px-4 text-[12.5px] font-semibold text-muted transition-colors hover:border-ink/40 hover:text-ink"
                    >
                      {labelOf(OCCASIONS, o)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <dl className="grid grid-cols-2 gap-x-8 border-t border-line pt-8">
              {[
                ['Gender', genderLabel],
                ['Concentration', fragrance.concentration],
                ['Brand type', labelOf(COLLECTIONS, details.house.collection)],
                ['Origin', details.house.origin],
              ].map(([term, value]) => (
                <div key={term} className="border-b border-line py-4">
                  <dt className="eyebrow text-faint">{term}</dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <RecommendationRow
          eyebrow="Similar notes"
          title={`If you like ${fragrance.name}, you will like these`}
          intro="Chosen by their notes and fragrance family, closest match first."
          picks={byNotes}
          onViewAll={() => onBrowse({})}
          cardProps={cardProps}
        />
        <RecommendationRow
          eyebrow="Similar feeling"
          title={`They feel like ${fragrance.name}`}
          intro={
            smellsLike
              ? `To us, ${fragrance.name} smells like ${smellsLike}. These bring back some of the same feeling.`
              : 'Chosen by the places and moments they bring to mind.'
          }
          picks={byFeeling}
          cardProps={cardProps}
        />
      </article>
    </div>
  );
}

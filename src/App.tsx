import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrandIntroSection } from './components/BrandIntroSection';
import { BrandMarquee } from './components/BrandMarquee';
import { CuratedEssentials } from './components/CuratedEssentials';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { FloatingActions } from './components/FloatingActions';
import { Footer, type FooterAction } from './components/Footer';
import { FragranceFamilySpotlight } from './components/FragranceFamilySpotlight';
import { HeroSection } from './components/HeroSection';
import { LoadBoundary } from './components/LoadBoundary';
import { MembersSection } from './components/MembersSection';
import { Navbar } from './components/Navbar';
import { ProductSkeleton, ShopSkeleton, TrackSkeleton } from './components/PageSkeletons';
import { ScrollProgress } from './components/ScrollProgress';
import { Toast, type ToastMessage } from './components/Toast';
import { TrustBar } from './components/TrustBar';
import { subscribe, type OrderLookup, type TrackedOrder } from './data/api';
import {
  addItem,
  itemsToReorder,
  loadBag,
  loadWishlist,
  perfumeItem,
  rewardItem,
  saveBag,
  saveWishlist,
} from './data/bag';
import {
  EMPTY_FILTERS,
  fullBottleOf,
  type BagChoice,
  type ShopFilters,
  type ShopPaging,
} from './data/catalogDetails';
import { familySectionId } from './data/families';
import { FULL_CATALOG } from './data/fragrances';
import { rewardPointsIn } from './data/rewards';
import { refreshAccount } from './hooks/useAccount';
import { useRoute, type SimplePage } from './hooks/useRoute';
import { hasStockFor, refreshStock, useLowStock } from './hooks/useStock';
import { useSectionScroll, type SectionDefinition } from './hooks/useSectionScroll';
import type {
  CartItem,
  EssentialCategory,
  Fragrance,
  FragranceFamilyId,
} from './types/fragrance';

const PAGE_SECTIONS: SectionDefinition[] = [
  { id: 'top', label: 'Spring' },
  { id: 'spring-curation', label: 'Highlights' },
  { id: 'fragrance-family', label: 'Families' },
  { id: 'curated-essentials', label: 'Essentials' },
  { id: 'members', label: 'Members' },
  { id: 'brands', label: 'Brands' },
  { id: 'brand-story', label: 'Our Story' },
  { id: 'closing', label: 'Connect' },
];

const NO_SECTIONS: SectionDefinition[] = [];

const PAGE_LOAD_FAILED = (
  <div className="page-shell flex min-h-[60vh] flex-col items-center justify-center gap-5 py-20 text-center">
    <p className="text-lg">This page could not load. Please check your connection.</p>
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="flex h-12 items-center justify-center rounded-md bg-action px-7 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover"
    >
      Try again
    </button>
  </div>
);

// Parts that are not on the first screen load separately, so the home page
// appears sooner on slow connections.

/** Runs an import again after a short wait if a weak connection drops it. */
function withRetry<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return () => {
    pending ??= load()
      .catch(() => new Promise<void>((resolve) => window.setTimeout(resolve, 1500)).then(load))
      .catch((error: unknown) => {
        pending = null; // Let the next attempt try again.
        throw error;
      });
    return pending;
  };
}

const loadProductPage = withRetry(() => import('./components/ProductPage'));
const loadShopPage = withRetry(() => import('./components/ShopPage'));
const loadTrackPage = withRetry(() => import('./components/TrackPage'));
const loadAccountPage = withRetry(() => import('./components/AccountPage'));
const loadInfoPages = withRetry(() => import('./components/InfoPages'));
const loadGuidePage = withRetry(() => import('./components/GuidePage'));
const loadFamiliesPage = withRetry(() => import('./components/FamiliesPage'));
const loadBazaarPage = withRetry(() => import('./components/BazaarPage'));
const loadMembersPage = withRetry(() => import('./components/MembersPage'));
const loadCartDrawer = withRetry(() => import('./components/CartDrawer'));
const loadSearchModal = withRetry(() => import('./components/SearchModal'));
const loadScentQuizModal = withRetry(() => import('./components/ScentQuizModal'));

const ProductPage = lazy(() =>
  loadProductPage().then((m) => ({ default: m.ProductPage })),
);
const ShopPage = lazy(() =>
  loadShopPage().then((m) => ({ default: m.ShopPage })),
);
const TrackPage = lazy(() =>
  loadTrackPage().then((m) => ({ default: m.TrackPage })),
);
const AccountPage = lazy(() =>
  loadAccountPage().then((m) => ({ default: m.AccountPage })),
);
const PrivacyPage = lazy(() =>
  loadInfoPages().then((m) => ({ default: m.PrivacyPage })),
);
const FaqPage = lazy(() =>
  loadInfoPages().then((m) => ({ default: m.FaqPage })),
);
const UnsubscribePage = lazy(() =>
  loadInfoPages().then((m) => ({ default: m.UnsubscribePage })),
);
const GuidePage = lazy(() =>
  loadGuidePage().then((m) => ({ default: m.GuidePage })),
);
const FamiliesPage = lazy(() =>
  loadFamiliesPage().then((m) => ({ default: m.FamiliesPage })),
);
const BazaarPage = lazy(() =>
  loadBazaarPage().then((m) => ({ default: m.BazaarPage })),
);
const MembersPage = lazy(() =>
  loadMembersPage().then((m) => ({ default: m.MembersPage })),
);
const CartDrawer = lazy(() =>
  loadCartDrawer().then((m) => ({ default: m.CartDrawer })),
);
const SearchModal = lazy(() =>
  loadSearchModal().then((m) => ({ default: m.SearchModal })),
);
const ScentQuizModal = lazy(() =>
  loadScentQuizModal().then((m) => ({ default: m.ScentQuizModal })),
);

/**
 * Once the page has loaded and the browser is idle, fetch the parts loaded on
 * demand, so opening them later is instant. Skipped when the visitor has asked
 * to save data.
 */
function usePrefetchOnIdle() {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData) return;

    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const prefetch = () => {
      const run = () => {
        // A failed prefetch is retried when the part is first opened.
        for (const load of [
          loadProductPage,
          loadShopPage,
          loadTrackPage,
          loadAccountPage,
          loadInfoPages,
          loadGuidePage,
          loadFamiliesPage,
          loadBazaarPage,
          loadMembersPage,
          loadCartDrawer,
          loadSearchModal,
          loadScentQuizModal,
        ]) {
          load().catch(() => {});
        }
      };
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(run, { timeout: 4000 });
      } else {
        timeoutId = window.setTimeout(run, 1500);
      }
    };

    if (document.readyState === 'complete') {
      prefetch();
    } else {
      window.addEventListener('load', prefetch, { once: true });
    }
    return () => {
      window.removeEventListener('load', prefetch);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);
}

const INFO_PAGES = { privacy: PrivacyPage, faq: FaqPage, unsubscribe: UnsubscribePage };

/** Pages with their own address that the menu and footer link to, as "#name". */
const LINKED_PAGES: Partial<Record<string, SimplePage>> = {
  '#track': 'track',
  '#account': 'account',
  '#guide': 'guide',
  '#families': 'families',
  '#bazaar': 'bazaar',
  '#members': 'members',
};

/** The menu link to mark as current on these pages, by the home section it names. */
const PAGE_NAV_SECTION: Partial<Record<string, string>> = {
  families: 'fragrance-family',
  guide: 'guide',
  members: 'members',
  bazaar: 'members',
};

const CONTENT_PAGES = new Set<string>(['guide', 'families', 'bazaar', 'members']);

/** True from the first time `open` is true, so a closed panel is never loaded early. */
function useHasOpened(open: boolean) {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened || open;
}

export function App() {
  const { route, navigate } = useRoute();
  const openFragrance =
    route.name === 'perfume'
      ? (FULL_CATALOG.find((item) => item.id === route.id) ?? null)
      : null;
  const onShop = route.name === 'shop';
  const onTrack = route.name === 'track';
  const onAccount = route.name === 'account';
  const InfoPage = route.name in INFO_PAGES ? INFO_PAGES[route.name as keyof typeof INFO_PAGES] : null;
  const onContentPage = CONTENT_PAGES.has(route.name);
  const onHome =
    openFragrance === null && !onShop && !onTrack && !onAccount && !InfoPage && !onContentPage;
  const [shopFilters, setShopFilters] = useState<ShopFilters>(EMPTY_FILTERS);
  // Kept here so Back from a perfume returns to a list of the same length.
  const [shopPaging, setShopPaging] = useState<ShopPaging | null>(null);
  // Kept here so the shop looks the same on coming back from a perfume.
  const [shopFiltersHidden, setShopFiltersHidden] = useState(false);
  const pendingSectionRef = useRef<string | null>(null);
  const [activeTab, setActiveTab] = useState<EssentialCategory>('best-sellers');
  const [activeFamilyFilter, setActiveFamilyFilter] =
    useState<FragranceFamilyId | null>(null);
  const [activeBrandFilter, setActiveBrandFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [cart, setCart] = useState(loadBag);
  const [recentOrder, setRecentOrder] = useState<OrderLookup | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const cartMounted = useHasOpened(cartOpen);
  const searchMounted = useHasOpened(searchOpen);
  const quizMounted = useHasOpened(quizOpen);
  const stock = useLowStock();
  usePrefetchOnIdle();
  useEffect(refreshStock, []);
  useEffect(() => void refreshAccount(), []);
  useEffect(() => saveBag(cart), [cart]);
  useEffect(() => saveWishlist(wishlist), [wishlist]);

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, actionLabel, onAction });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    [setToast],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  /** Clears any message first: on a phone it would cover the total and the button. */
  const openCart = useCallback(() => {
    setToast(null);
    setCartOpen(true);
  }, [setToast, setCartOpen]);

  const hasOverlayOpen = cartOpen || searchOpen || quizOpen || filtersOpen;

  const { activeIndex, scrollToId } = useSectionScroll({
    sections: onHome ? PAGE_SECTIONS : NO_SECTIONS,
    pageKey: route.name === 'perfume' ? `perfume/${route.id}` : route.name,
    headerOffset: 84,
    disabled: hasOverlayOpen,
  });

  const handleOpenProduct = useCallback(
    (fragrance: Fragrance) => navigate({ name: 'perfume', id: fragrance.id }),
    [navigate],
  );

  const handleOpenFamily = useCallback(
    (family: FragranceFamilyId) => navigate({ name: 'families', section: familySectionId(family) }),
    [navigate],
  );

  /** Opens the shop with these filters chosen, or with the current ones kept. */
  const openShop = useCallback(
    (preset?: Partial<ShopFilters>) => {
      if (preset) setShopFilters({ ...EMPTY_FILTERS, ...preset });
      navigate({ name: 'shop' });
    },
    [navigate],
  );

  /** Scrolls to a home section, going back to the home page first if needed. */
  const goToSection = (id: string) => {
    if (onHome) {
      scrollToId(id);
    } else {
      pendingSectionRef.current = id;
      navigate({ name: 'home' });
    }
  };

  useEffect(() => {
    if (!onHome || pendingSectionRef.current === null) return;
    scrollToId(pendingSectionRef.current);
    pendingSectionRef.current = null;
  }, [onHome, scrollToId]);

  const handleToggleWishlist = useCallback(
    (id: string) => {
      const exists = wishlist.includes(id);
      setWishlist((prev) =>
        exists ? prev.filter((item) => item !== id) : [...prev, id],
      );
      showToast(exists ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
    },
    [showToast, wishlist],
  );

  /** False, with a message, when the shelf does not have enough for this too. */
  const addToCart = useCallback(
    (item: CartItem): boolean => {
      const next = addItem(cart, item);
      if (!hasStockFor(stock, next)) {
        showToast(`We do not have that many of ${item.product.name}.`);
        return false;
      }
      setCart(next);
      return true;
    },
    [cart, showToast, stock],
  );

  const addWithToast = useCallback(
    (item: CartItem): boolean => {
      const added = addToCart(item);
      if (added) {
        const size = item.pointsCost === undefined ? ` (${item.sizeLabel})` : '';
        showToast(`Added ${item.product.name}${size} to your cart.`, 'View cart', openCart);
      }
      return added;
    },
    [addToCart, openCart, showToast],
  );

  /** Without a choice, adds one full bottle. */
  const handleAddToBag = useCallback(
    (fragrance: Fragrance, choice?: BagChoice) =>
      addWithToast(
        perfumeItem(fragrance, choice ?? { size: fullBottleOf(fragrance), quantity: 1 }),
      ),
    [addWithToast],
  );

  const handleBuyNow = (fragrance: Fragrance, choice: BagChoice) => {
    if (addToCart(perfumeItem(fragrance, choice))) openCart();
  };

  /** Adds what we still have of a past order, and names anything left out. */
  const handleReorder = (order: TrackedOrder) => {
    const { items, gone } = itemsToReorder(order);
    const missing = [...gone];
    let next = cart;
    for (const item of items) {
      const more = addItem(next, item);
      if (hasStockFor(stock, more)) next = more;
      else missing.push(item.product.name);
    }
    if (next !== cart) {
      setCart(next);
      openCart();
    }
    if (missing.length > 0) showToast(`Not available now: ${missing.join(', ')}.`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveFromCart = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleExploreFamily = (family: FragranceFamilyId) => {
    setActiveFamilyFilter(family);
    setActiveBrandFilter(null);
    setActiveTab('everything');
    goToSection('curated-essentials');
  };

  const handleSelectBrand = (brand: string) => {
    setActiveBrandFilter(brand);
    setActiveFamilyFilter(null);
    setActiveTab('everything');
    goToSection('curated-essentials');
  };

  const handleResetFilters = () => {
    setActiveFamilyFilter(null);
    setActiveBrandFilter(null);
    setActiveTab('best-sellers');
  };

  const handleSelectTab = (tab: EssentialCategory) => {
    setActiveFamilyFilter(null);
    setActiveBrandFilter(null);
    setActiveTab(tab);
  };

  const showTab = (tab: EssentialCategory) => {
    handleSelectTab(tab);
    goToSection('curated-essentials');
  };

  const handleSubscribe = async (email: string) => {
    await subscribe(email);
    showToast(`Welcome to our weekly news, ${email}.`);
  };

  const handleFooterAction = (action: FooterAction) => {
    switch (action) {
      case 'bag':
        openCart();
        break;
      case 'track':
      case 'account':
      case 'faq':
      case 'privacy':
      case 'unsubscribe':
      case 'guide':
      case 'families':
      case 'members':
      case 'bazaar':
        navigate({ name: action });
        break;
      case 'new-arrivals':
      case 'unisex':
        showTab(action);
        break;
      case 'directory':
        openShop({});
        break;
      case 'season':
        goToSection('spring-curation');
        break;
      case 'about':
        goToSection('brand-story');
        break;
      case 'rewards':
        navigate({ name: 'members' });
        break;
    }
  };

  /** Closes a panel that could not be downloaded, so the page stays usable. */
  const handleLoadError = (close: (open: boolean) => void) => {
    close(false);
    showToast('That could not load. Please check your connection and try again.');
  };

  /** Navbar links: "#shop", "#saved" and the linked pages open a page, the rest are home sections. */
  const handleNavigate = (href: string) => {
    const page = LINKED_PAGES[href];
    if (href === '#shop') openShop({});
    else if (href === '#saved') openShop({ savedOnly: true });
    else if (page) navigate({ name: page });
    else goToSection(href);
  };

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const goHome = () => goToSection('top');
  const contentPage =
    route.name === 'guide' ? (
      <GuidePage
        onGoHome={goHome}
        onOpenFamilies={() => navigate({ name: 'families' })}
        onOpenQuiz={() => setQuizOpen(true)}
        onShop={() => openShop({})}
      />
    ) : route.name === 'families' ? (
      <FamiliesPage
        target={route}
        onGoHome={goHome}
        onOpenGuide={() => navigate({ name: 'guide' })}
        onOpenQuiz={() => setQuizOpen(true)}
        wishlist={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
        onOpenProduct={handleOpenProduct}
        onOpenFamily={handleOpenFamily}
      />
    ) : route.name === 'bazaar' ? (
      <BazaarPage
        onGoHome={goHome}
        onOpenMembers={() => navigate({ name: 'members' })}
        onOpenBag={openCart}
        reservedPoints={rewardPointsIn(cart)}
        onRedeem={(reward) => addWithToast(rewardItem(reward))}
      />
    ) : route.name === 'members' ? (
      <MembersPage
        onGoHome={goHome}
        onOpenBazaar={() => navigate({ name: 'bazaar' })}
        onOpenAccount={() => navigate({ name: 'account' })}
        onShop={() => openShop({})}
      />
    ) : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-coal text-ink">
        <ScrollProgress />

        <Navbar
          cartCount={totalCartItems}
          wishlistCount={wishlist.length}
          activeSectionId={
            onHome ? (PAGE_SECTIONS[activeIndex]?.id ?? 'top') : (PAGE_NAV_SECTION[route.name] ?? '')
          }
          onNavigate={handleNavigate}
          onBrowse={openShop}
          onOpenCart={openCart}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQuiz={() => setQuizOpen(true)}
        />

        <FloatingActions
          onOpenQuiz={() => setQuizOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onBackToTop={() =>
            onHome ? scrollToId('top') : window.scrollTo({ top: 0, behavior: 'smooth' })
          }
        />

        <main>
          {openFragrance ? (
            <LoadBoundary
              resetKey={openFragrance.id}
              fallback={PAGE_LOAD_FAILED}
            >
              <Suspense fallback={<ProductSkeleton />}>
                <ProductPage
                  key={openFragrance.id}
                  fragrance={openFragrance}
                  wishlist={wishlist}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToBag={handleAddToBag}
                  onBuyNow={handleBuyNow}
                  onOpenProduct={handleOpenProduct}
                  onOpenFamily={handleOpenFamily}
                  onBrowse={openShop}
                  onGoHome={() => goToSection('top')}
                />
              </Suspense>
            </LoadBoundary>
          ) : onShop ? (
            <LoadBoundary
              resetKey="shop"
              fallback={PAGE_LOAD_FAILED}
            >
              <Suspense fallback={<ShopSkeleton />}>
                <ShopPage
                  filters={shopFilters}
                  setFilters={setShopFilters}
                  paging={shopPaging}
                  onPage={setShopPaging}
                  wishlist={wishlist}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToBag={handleAddToBag}
                  onOpenProduct={handleOpenProduct}
                  onOpenFamily={handleOpenFamily}
                  onGoHome={() => goToSection('top')}
                  onDrawerChange={setFiltersOpen}
                  filtersHidden={shopFiltersHidden}
                  onFiltersHiddenChange={setShopFiltersHidden}
                />
              </Suspense>
            </LoadBoundary>
          ) : onTrack ? (
            <LoadBoundary resetKey="track" fallback={PAGE_LOAD_FAILED}>
              <Suspense fallback={<TrackSkeleton />}>
                <TrackPage
                  key={recentOrder?.reference}
                  recentOrder={recentOrder}
                  onGoHome={() => goToSection('top')}
                />
              </Suspense>
            </LoadBoundary>
          ) : onAccount ? (
            <LoadBoundary resetKey="account" fallback={PAGE_LOAD_FAILED}>
              <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
                <AccountPage
                  onReorder={handleReorder}
                  onGoHome={() => goToSection('top')}
                  onShop={() => openShop({})}
                  onOpenBazaar={() => navigate({ name: 'bazaar' })}
                />
              </Suspense>
            </LoadBoundary>
          ) : InfoPage ? (
            <LoadBoundary resetKey={route.name} fallback={PAGE_LOAD_FAILED}>
              <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
                <InfoPage onGoHome={() => goToSection('top')} />
              </Suspense>
            </LoadBoundary>
          ) : contentPage ? (
            <LoadBoundary resetKey={route.name} fallback={PAGE_LOAD_FAILED}>
              <Suspense fallback={<div className="min-h-screen bg-ivory" />}>{contentPage}</Suspense>
            </LoadBoundary>
          ) : (
            <>
              <HeroSection
                onExplore={() => scrollToId('spring-curation')}
              />


              <FeaturedCarousel
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                onAddToBag={handleAddToBag}
                onOpenProduct={handleOpenProduct}
                onOpenFamily={handleOpenFamily}
              />

              <FragranceFamilySpotlight
                onExploreFamily={handleExploreFamily}
                onOpenFamilies={() => navigate({ name: 'families' })}
              />

              <CuratedEssentials
                activeTab={activeTab}
                onSelectTab={handleSelectTab}
                activeFamilyFilter={activeFamilyFilter}
                activeBrandFilter={activeBrandFilter}
                onResetFilters={handleResetFilters}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                onAddToBag={handleAddToBag}
                onOpenProduct={handleOpenProduct}
                onOpenFamily={handleOpenFamily}
                onOpenQuiz={() => setQuizOpen(true)}
              />

              <MembersSection
                onCheckPoints={() => navigate({ name: 'account' })}
                onOpenMembers={() => navigate({ name: 'members' })}
                onOpenBazaar={() => navigate({ name: 'bazaar' })}
              />

              <BrandMarquee onSelectBrand={handleSelectBrand} />

              <BrandIntroSection />
            </>
          )}

          <div id="closing">
            <TrustBar />
            <Footer onAction={handleFooterAction} onSubscribe={handleSubscribe} />
          </div>
        </main>

        {cartMounted && (
          <LoadBoundary retryWhen={cartOpen} onError={() => handleLoadError(setCartOpen)}>
            <Suspense fallback={null}>
              <CartDrawer
                open={cartOpen}
                items={cart}
                onClose={() => setCartOpen(false)}
                onUpdateQty={handleUpdateQty}
                onRemove={handleRemoveFromCart}
                onAddReward={(reward) => addToCart(rewardItem(reward))}
                onOrderPlaced={(order) => {
                  setCart([]);
                  setRecentOrder(order);
                }}
                onTrackOrder={() => {
                  // Scrolling is paused while the bag is open, so close it first.
                  flushSync(() => setCartOpen(false));
                  navigate({ name: 'track' });
                }}
                onBrowse={() => {
                  // Scrolling is paused while the bag is open, so close it first.
                  flushSync(() => setCartOpen(false));
                  showTab('best-sellers');
                }}
              />
            </Suspense>
          </LoadBoundary>
        )}

        {searchMounted && (
          <LoadBoundary retryWhen={searchOpen} onError={() => handleLoadError(setSearchOpen)}>
            <Suspense fallback={null}>
              <SearchModal
                open={searchOpen}
                onClose={() => setSearchOpen(false)}
                onSelectFragrance={handleOpenProduct}
              />
            </Suspense>
          </LoadBoundary>
        )}

        {quizMounted && (
          <LoadBoundary retryWhen={quizOpen} onError={() => handleLoadError(setQuizOpen)}>
            <Suspense fallback={null}>
              <ScentQuizModal
                open={quizOpen}
                onClose={() => setQuizOpen(false)}
                onAddToBag={handleAddToBag}
                onInspect={handleOpenProduct}
              />
            </Suspense>
          </LoadBoundary>
        )}

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;

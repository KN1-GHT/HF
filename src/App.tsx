import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrandIntroSection } from './components/BrandIntroSection';
import { BrandMarquee } from './components/BrandMarquee';
import { CartDrawer } from './components/CartDrawer';
import { CuratedEssentials } from './components/CuratedEssentials';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { FloatingActions } from './components/FloatingActions';
import { Footer, type FooterAction } from './components/Footer';
import { FragranceFamilySpotlight } from './components/FragranceFamilySpotlight';
import { HeroSection } from './components/HeroSection';
import { MembersSection } from './components/MembersSection';
import { Navbar } from './components/Navbar';
import { ProductPage } from './components/ProductPage';
import { ScentQuizModal } from './components/ScentQuizModal';
import { ScrollProgress } from './components/ScrollProgress';
import { SearchModal } from './components/SearchModal';
import { Toast, type ToastMessage } from './components/Toast';
import { TrustBar } from './components/TrustBar';
import { FULL_CATALOG } from './data/fragrances';
import { useRoute } from './hooks/useRoute';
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

export function App() {
  const { perfumeId, navigate } = useRoute();
  const openFragrance = FULL_CATALOG.find((item) => item.id === perfumeId) ?? null;
  const onHome = openFragrance === null;
  const pendingSectionRef = useRef<string | null>(null);
  const [activeTab, setActiveTab] = useState<EssentialCategory>('best-sellers');
  const [activeFamilyFilter, setActiveFamilyFilter] =
    useState<FragranceFamilyId | null>(null);
  const [activeBrandFilter, setActiveBrandFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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

  const hasOverlayOpen = cartOpen || searchOpen || quizOpen;

  const { activeIndex, scrollToId } = useSectionScroll({
    sections: onHome ? PAGE_SECTIONS : NO_SECTIONS,
    headerOffset: 84,
    disabled: hasOverlayOpen,
  });

  const handleOpenProduct = useCallback(
    (fragrance: Fragrance) => navigate(fragrance.id),
    [navigate],
  );

  /** Scrolls to a home section, going back to the home page first if needed. */
  const goToSection = (id: string) => {
    if (onHome) {
      scrollToId(id);
    } else {
      pendingSectionRef.current = id;
      navigate(null);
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

  const handleAddToBag = useCallback((fragrance: Fragrance) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.fragrance.id === fragrance.id);
      if (existing) {
        return prev.map((entry) =>
          entry.fragrance.id === fragrance.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...prev, { fragrance, quantity: 1 }];
    });
    showToast(`Added ${fragrance.name} to your bag.`, 'View bag', () =>
      setCartOpen(true),
    );
  }, [setCartOpen, showToast]);

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.fragrance.id === id
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.fragrance.id !== id));
  };

  const handleCheckout = () => {
    setCartOpen(false);
    setCart([]);
    showToast('Order request received. Thank you for choosing Himalayan Fragrance.');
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

  const handleSubscribe = (email: string) => {
    showToast(`Welcome to our weekly news, ${email}.`);
  };

  const handleFooterAction = (action: FooterAction) => {
    switch (action) {
      case 'bag':
        setCartOpen(true);
        break;
      case 'new-arrivals':
      case 'unisex':
        showTab(action);
        break;
      case 'directory':
        showTab('everything');
        break;
      case 'season':
        goToSection('spring-curation');
        break;
      case 'about':
        goToSection('brand-story');
        break;
      case 'rewards':
        goToSection('members');
        break;
    }
  };

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-navy text-ink">
        <ScrollProgress />

        <Navbar
          cartCount={totalCartItems}
          wishlistCount={wishlist.length}
          activeSectionId={onHome ? (PAGE_SECTIONS[activeIndex]?.id ?? 'top') : ''}
          onNavigate={goToSection}
          onOpenCart={() => setCartOpen(true)}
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
            <ProductPage
              fragrance={openFragrance}
              isWishlisted={wishlist.includes(openFragrance.id)}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onBackToShop={() => goToSection('curated-essentials')}
            />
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
              />

              <FragranceFamilySpotlight onExploreFamily={handleExploreFamily} />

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
                onOpenQuiz={() => setQuizOpen(true)}
              />

              <MembersSection />

              <BrandMarquee onSelectBrand={handleSelectBrand} />

              <BrandIntroSection />
            </>
          )}

          <div id="closing">
            <TrustBar />
            <Footer onAction={handleFooterAction} onSubscribe={handleSubscribe} />
          </div>
        </main>

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveFromCart}
          onCheckout={handleCheckout}
          onBrowse={() => {
            // Scrolling is paused while the bag is open, so close it first.
            flushSync(() => setCartOpen(false));
            showTab('best-sellers');
          }}
        />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectFragrance={handleOpenProduct}
        />

        <ScentQuizModal
          open={quizOpen}
          onClose={() => setQuizOpen(false)}
          onAddToBag={handleAddToBag}
          onInspect={handleOpenProduct}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;

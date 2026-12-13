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
import { ProductModal } from './components/ProductModal';
import { ScentQuizModal } from './components/ScentQuizModal';
import { ScrollProgress } from './components/ScrollProgress';
import { SearchModal } from './components/SearchModal';
import { Toast, type ToastMessage } from './components/Toast';
import { TrustBar } from './components/TrustBar';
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

export function App() {
  const [activeTab, setActiveTab] = useState<EssentialCategory>('best-sellers');
  const [activeFamilyFilter, setActiveFamilyFilter] =
    useState<FragranceFamilyId | null>(null);
  const [activeBrandFilter, setActiveBrandFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quickViewItem, setQuickViewItem] = useState<Fragrance | null>(null);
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
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const hasOverlayOpen =
    cartOpen || searchOpen || quizOpen || quickViewItem !== null;

  const { activeIndex, scrollToId } = useSectionScroll({
    sections: PAGE_SECTIONS,
    headerOffset: 84,
    disabled: hasOverlayOpen,
  });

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
  }, [showToast]);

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
    scrollToId('curated-essentials');
  };

  const handleSelectBrand = (brand: string) => {
    setActiveBrandFilter(brand);
    setActiveFamilyFilter(null);
    setActiveTab('everything');
    scrollToId('curated-essentials');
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
    scrollToId('curated-essentials');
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
        scrollToId('spring-curation');
        break;
      case 'about':
        scrollToId('brand-story');
        break;
      case 'rewards':
        scrollToId('members');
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
          activeSectionId={PAGE_SECTIONS[activeIndex]?.id ?? 'top'}
          onNavigate={scrollToId}
          onOpenCart={() => setCartOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQuiz={() => setQuizOpen(true)}
        />

        <FloatingActions
          onOpenQuiz={() => setQuizOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onBackToTop={() => scrollToId('top')}
        />

        <main>
          <HeroSection
            onExplore={() => scrollToId('spring-curation')}
          />

          <FeaturedCarousel
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onQuickView={setQuickViewItem}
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
            onQuickView={setQuickViewItem}
            onOpenQuiz={() => setQuizOpen(true)}
          />

          <MembersSection />

          <BrandMarquee onSelectBrand={handleSelectBrand} />

          <BrandIntroSection />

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

        <ProductModal
          fragrance={quickViewItem}
          onClose={() => setQuickViewItem(null)}
          onAddToBag={handleAddToBag}
        />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectFragrance={setQuickViewItem}
        />

        <ScentQuizModal
          open={quizOpen}
          onClose={() => setQuizOpen(false)}
          onAddToBag={handleAddToBag}
          onInspect={setQuickViewItem}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;

import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BrandIntroSection } from './components/BrandIntroSection';
import { BrandMarquee } from './components/BrandMarquee';
import { CartDrawer } from './components/CartDrawer';
import { CuratedEssentials } from './components/CuratedEssentials';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { FragranceFamilySpotlight } from './components/FragranceFamilySpotlight';
import { HeroSection } from './components/HeroSection';
import { MembersSection } from './components/MembersSection';
import { Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { ScentQuizModal } from './components/ScentQuizModal';
import { ScrollProgress } from './components/ScrollProgress';
import { SearchModal } from './components/SearchModal';
import { SectionDots } from './components/SectionDots';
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
  { id: 'brand-marquee', label: 'Brands' },
  { id: 'brand-story', label: 'Our Story' },
  { id: 'closing', label: 'Connect' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<EssentialCategory>('everything');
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

  const { activeIndex, scrollToIndex, scrollToId } = useSectionScroll({
    sections: PAGE_SECTIONS,
    headerOffset: 64,
    disabled: hasOverlayOpen,
  });

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      showToast(
        exists ? 'Removed from saved scents.' : 'Saved to your scent wishlist.',
      );
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleAddToBag = (fragrance: Fragrance) => {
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
    showToast(`Added ${fragrance.name} to your bag.`, 'View Bag', () =>
      setCartOpen(true),
    );
  };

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
    showToast('Concierge order request received — thank you for exploring Himalayan Fragrance.');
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

  const handleSubscribe = (email: string) => {
    showToast(`Welcome to Scent Dispatch, ${email}.`);
  };

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#1C1A17]">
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
          onBackToTop={() => scrollToId('top')}
        />

        <SectionDots
          sections={PAGE_SECTIONS}
          activeIndex={activeIndex}
          onSelect={scrollToIndex}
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
            onSelectTab={setActiveTab}
            activeFamilyFilter={activeFamilyFilter}
            onClearFamilyFilter={() => setActiveFamilyFilter(null)}
            activeBrandFilter={activeBrandFilter}
            onClearBrandFilter={() => setActiveBrandFilter(null)}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onQuickView={setQuickViewItem}
          />

          <MembersSection />

          <BrandMarquee onSelectBrand={handleSelectBrand} />

          <BrandIntroSection />

          <div id="closing" className="bg-[#0B192C]">
            <TrustBar />
            <Footer
              onBackToTop={() => scrollToId('top')}
              onSubscribe={handleSubscribe}
            />
          </div>
        </main>

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveFromCart}
          onCheckout={handleCheckout}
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

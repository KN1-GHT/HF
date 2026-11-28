import { useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface FloatingActionsProps {
  onOpenQuiz: () => void;
  onBackToTop: () => void;
}

export function FloatingActions({
  onOpenQuiz,
  onBackToTop,
}: FloatingActionsProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setShowBackToTop(latest > 400);
  });

  return (
    <div className="fixed right-4 bottom-5 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-7">
      {showBackToTop && (
        <button
          type="button"
          onClick={onBackToTop}
          aria-label="Back to top"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D9B063]/50 bg-[#0B192C] text-[#E6D7BA] shadow-lg transition-colors hover:border-[#D9B063] hover:bg-[#071220] hover:text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={onOpenQuiz}
        className="inline-flex items-center gap-2 rounded-full border border-[#D9B063]/60 bg-[#0B192C] px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#E6D7BA] uppercase shadow-lg transition-all hover:border-[#D9B063] hover:bg-[#071220] hover:text-white"
      >
        <Sparkles className="h-4 w-4 text-[#D9B063]" />
        <span>Find Your Scent</span>
      </button>
    </div>
  );
}

import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SectionDefinition {
  id: string;
  label: string;
}

interface UseSectionScrollOptions {
  sections: SectionDefinition[];
  /** Changes with every page, so each one starts with the scroll at rest. */
  pageKey: string;
  headerOffset?: number;
  disabled?: boolean;
}

const LUXURY_EASE = (t: number) =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

export function useSectionScroll({
  sections,
  pageKey,
  headerOffset = 64,
  disabled = false,
}: UseSectionScrollOptions) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);

  const updateActiveSection = useCallback(() => {
    const probeY = headerOffset + window.innerHeight * 0.34;
    let closestIdx = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    sections.forEach((sec, idx) => {
      const el = document.getElementById(sec.id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        closestIdx = idx;
        bestDistance = 0;
      } else {
        const dist = Math.min(
          Math.abs(rect.top - probeY),
          Math.abs(rect.bottom - probeY),
        );
        if (dist < bestDistance) {
          bestDistance = dist;
          closestIdx = idx;
        }
      }
    });

    setActiveIndex(closestIdx);
  }, [headerOffset, sections]);

  // Free-flowing smooth scroll: the page glides after the wheel and rests wherever it stops.
  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
    // Restarted on every page change, so leftover glide never moves the next page.
  }, [prefersReduced, pageKey]);

  // Pause background smooth scroll while modals/drawers are open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (disabled) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [disabled, prefersReduced, pageKey]);

  // Track which section is in view
  useEffect(() => {
    // Measure at most once a frame, so scrolling never waits on layout reads.
    let frame = 0;
    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateActiveSection();
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [updateActiveSection]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, index));
      const target = sections[clamped];
      if (!target) return;

      const el = document.getElementById(target.id);
      if (!el) return;

      setActiveIndex(clamped);

      if (prefersReduced || !lenisRef.current) {
        const top = Math.max(
          0,
          window.scrollY + el.getBoundingClientRect().top - headerOffset,
        );
        window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }

      lenisRef.current.scrollTo(el, {
        offset: -headerOffset,
        duration: 1.3,
        easing: LUXURY_EASE,
      });
    },
    [headerOffset, prefersReduced, sections],
  );

  const scrollToId = useCallback(
    (id: string) => {
      const cleanId = id.replace(/^#/, '');
      const idx = sections.findIndex((s) => s.id === cleanId);
      if (idx !== -1) {
        scrollToIndex(idx);
      }
    },
    [scrollToIndex, sections],
  );

  return {
    activeIndex,
    scrollToIndex,
    scrollToId,
  };
}

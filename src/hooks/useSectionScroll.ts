import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Snap from 'lenis/snap';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SectionDefinition {
  id: string;
  label: string;
}

interface UseSectionScrollOptions {
  sections: SectionDefinition[];
  headerOffset?: number;
  disabled?: boolean;
}

const LUXURY_EASE = (t: number) =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

export function useSectionScroll({
  sections,
  headerOffset = 64,
  disabled = false,
}: UseSectionScrollOptions) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);
  const snapRef = useRef<Snap | null>(null);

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

  // Initialize continuous Lenis smooth scroll + gentle section-wise Snap settling
  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });

    const snap = new Snap(lenis, {
      type: 'proximity',
      distanceThreshold: '42%',
      debounce: 240,
      duration: 1.15,
      easing: LUXURY_EASE,
    });

    lenisRef.current = lenis;
    snapRef.current = snap;

    let cleanups: Array<() => void> = [];
    const registerSectionSnaps = () => {
      cleanups.forEach((fn) => fn());
      cleanups = [];

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      sections.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        const rawTop = Math.max(
          0,
          Math.round(window.scrollY + el.getBoundingClientRect().top - headerOffset),
        );
        const clampedTop = idx === 0 ? 0 : Math.min(rawTop, maxScroll);
        cleanups.push(snap.add(clampedTop));
      });
    };

    registerSectionSnaps();

    const resizeObserver = new ResizeObserver(() => {
      registerSectionSnaps();
      snap.resize();
    });
    resizeObserver.observe(document.body);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      cleanups.forEach((fn) => fn());
      snap.destroy();
      lenis.destroy();
      snapRef.current = null;
      lenisRef.current = null;
    };
  }, [headerOffset, prefersReduced, sections, updateActiveSection]);

  // Pause background smooth scroll & snapping while modals/drawers are open
  useEffect(() => {
    const lenis = lenisRef.current;
    const snap = snapRef.current;
    if (!lenis || !snap) return;

    if (disabled) {
      snap.stop();
      lenis.stop();
    } else {
      lenis.start();
      snap.start();
    }
  }, [disabled]);

  // Native scroll fallback & keyboard section stepping
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled || !snapRef.current || sections.length === 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'PageDown') {
        e.preventDefault();
        snapRef.current.next();
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        snapRef.current.previous();
      }
    };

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
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [disabled, sections, updateActiveSection]);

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

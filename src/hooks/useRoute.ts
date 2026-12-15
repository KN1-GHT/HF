import { useCallback, useLayoutEffect, useState } from 'react';

const BASE = import.meta.env.BASE_URL;

export const perfumePath = (id: string) => `${BASE}perfume/${id}/`;

function readPerfumeId(): string | null {
  const path = window.location.pathname;
  if (!path.startsWith(BASE)) return null;
  return /^perfume\/([\w-]+)\/?$/.exec(path.slice(BASE.length))?.[1] ?? null;
}

const savedScroll = (): number =>
  (window.history.state as { scrollY?: number } | null)?.scrollY ?? 0;

/** Which page the address bar points at: a perfume, or home when null. */
export function useRoute() {
  const [route, setRoute] = useState(() => ({
    perfumeId: readPerfumeId(),
    // Null on first load, where the browser places the page itself.
    scrollY: null as number | null,
  }));

  useLayoutEffect(() => {
    const onPopState = () =>
      setRoute({ perfumeId: readPerfumeId(), scrollY: savedScroll() });
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    if (route.scrollY !== null) {
      window.scrollTo({ top: route.scrollY, behavior: 'instant' });
    }
  }, [route]);

  const navigate = useCallback((perfumeId: string | null) => {
    // Remember where we were, so Back returns to the same card.
    window.history.replaceState({ scrollY: window.scrollY }, '');
    window.history.pushState(null, '', perfumeId ? perfumePath(perfumeId) : BASE);
    setRoute({ perfumeId, scrollY: 0 });
  }, []);

  return { perfumeId: route.perfumeId, navigate };
}

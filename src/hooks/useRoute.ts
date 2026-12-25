import { useCallback, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const BASE = import.meta.env.BASE_URL;

export type Route =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'track' }
  | { name: 'perfume'; id: string };

export const perfumePath = (id: string) => `${BASE}perfume/${id}/`;
export const shopPath = () => `${BASE}shop/`;
export const trackPath = () => `${BASE}track/`;

function pathOf(route: Route): string {
  switch (route.name) {
    case 'home':
      return BASE;
    case 'shop':
      return shopPath();
    case 'track':
      return trackPath();
    case 'perfume':
      return perfumePath(route.id);
  }
}

function readRoute(): Route {
  const path = window.location.pathname;
  if (!path.startsWith(BASE)) return { name: 'home' };
  const rest = path.slice(BASE.length);
  if (/^shop\/?$/.test(rest)) return { name: 'shop' };
  if (/^track\/?$/.test(rest)) return { name: 'track' };
  const id = /^perfume\/([\w-]+)\/?$/.exec(rest)?.[1];
  return id ? { name: 'perfume', id } : { name: 'home' };
}

const savedScroll = (): number =>
  (window.history.state as { scrollY?: number } | null)?.scrollY ?? 0;

/** Cross-fades from the old page to the new one, where the browser supports it. */
function withPageTransition(update: () => void) {
  if (
    typeof document.startViewTransition !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // Rejects when another navigation interrupts the fade, which is harmless.
  transition.ready.catch(() => {});
}

/** Which page the address bar points at: home, the shop, order tracking, or a perfume. */
export function useRoute() {
  const [state, setState] = useState(() => ({
    route: readRoute(),
    // Null on first load, where the browser places the page itself.
    scrollY: null as number | null,
  }));

  useLayoutEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const update = () => setState({ route: readRoute(), scrollY: savedScroll() });
      // Swiping back on a phone already animates the page.
      if (event.hasUAVisualTransition) update();
      else withPageTransition(update);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    if (state.scrollY !== null) {
      window.scrollTo({ top: state.scrollY, behavior: 'instant' });
    }
  }, [state]);

  const navigate = useCallback((route: Route) => {
    // Remember where we were, so Back returns to the same card.
    window.history.replaceState({ scrollY: window.scrollY }, '');
    window.history.pushState(null, '', pathOf(route));
    withPageTransition(() => setState({ route, scrollY: 0 }));
  }, []);

  return { route: state.route, navigate };
}

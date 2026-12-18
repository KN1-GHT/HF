import { useCallback, useLayoutEffect, useState } from 'react';

const BASE = import.meta.env.BASE_URL;

export type Route =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'perfume'; id: string };

export const perfumePath = (id: string) => `${BASE}perfume/${id}/`;
export const shopPath = () => `${BASE}shop/`;

const pathOf = (route: Route) =>
  route.name === 'perfume' ? perfumePath(route.id) : route.name === 'shop' ? shopPath() : BASE;

function readRoute(): Route {
  const path = window.location.pathname;
  if (!path.startsWith(BASE)) return { name: 'home' };
  const rest = path.slice(BASE.length);
  if (/^shop\/?$/.test(rest)) return { name: 'shop' };
  const id = /^perfume\/([\w-]+)\/?$/.exec(rest)?.[1];
  return id ? { name: 'perfume', id } : { name: 'home' };
}

const savedScroll = (): number =>
  (window.history.state as { scrollY?: number } | null)?.scrollY ?? 0;

/** Which page the address bar points at: home, the shop, or a perfume. */
export function useRoute() {
  const [state, setState] = useState(() => ({
    route: readRoute(),
    // Null on first load, where the browser places the page itself.
    scrollY: null as number | null,
  }));

  useLayoutEffect(() => {
    const onPopState = () => setState({ route: readRoute(), scrollY: savedScroll() });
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
    setState({ route, scrollY: 0 });
  }, []);

  return { route: state.route, navigate };
}

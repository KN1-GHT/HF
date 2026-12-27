import { useCallback, useLayoutEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

const BASE = import.meta.env.BASE_URL;

/** Pages at an address of the same name. */
const SIMPLE_PAGES = [
  'shop',
  'track',
  'account',
  'faq',
  'privacy',
  'unsubscribe',
  'guide',
  'families',
  'bazaar',
  'members',
] as const;
export type SimplePage = (typeof SIMPLE_PAGES)[number];

export type Route =
  | { name: 'home' }
  /** The section is the id of an element to scroll to. */
  | { name: SimplePage; section?: string }
  | { name: 'perfume'; id: string };

export const perfumePath = (id: string) => `${BASE}perfume/${id}/`;
export const pagePath = (name: SimplePage, section?: string) =>
  `${BASE}${name}/${section ? `#${section}` : ''}`;

/** Opens a link in the app, but leaves "open in a new tab" clicks to the browser. */
export const onPlainClick = (open: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  open();
};

function pathOf(route: Route): string {
  switch (route.name) {
    case 'home':
      return BASE;
    case 'perfume':
      return perfumePath(route.id);
    default:
      return pagePath(route.name, route.section);
  }
}

function readRoute(): Route {
  const path = window.location.pathname;
  if (!path.startsWith(BASE)) return { name: 'home' };
  const rest = path.slice(BASE.length);
  const page = SIMPLE_PAGES.find((name) => rest.replace(/\/$/, '') === name);
  if (page) return { name: page, section: window.location.hash.slice(1) || undefined };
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

/** Which page the address bar points at: home, a perfume, or one of the simple pages. */
export function useRoute() {
  const [state, setState] = useState(() => ({
    route: readRoute(),
    // Null on first load, where the browser places the page itself.
    scrollY: null as number | null,
  }));

  useLayoutEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const route = readRoute();
      // Back returns to where the visitor was, not to the section they arrived at.
      if ('section' in route) route.section = undefined;
      const update = () => setState({ route, scrollY: savedScroll() });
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

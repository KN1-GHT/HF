import { useEffect, useRef } from 'react';

/** Names the browser tab while a page is open. Returns a ref for its heading, which gets focus. */
export function usePageTitle(title: string) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} — Himalayan Fragrance`;
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
  return headingRef;
}

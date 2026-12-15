import type { ReactNode } from 'react';
import { perfumePath } from '../hooks/useRoute';
import type { Fragrance } from '../types/fragrance';

interface ProductLinkProps {
  fragrance: Fragrance;
  onOpen: (fragrance: Fragrance) => void;
  className?: string;
  label?: string;
  children: ReactNode;
}

/** A real link, so it can also be opened in a new tab or copied. */
export function ProductLink({ fragrance, onOpen, className, label, children }: ProductLinkProps) {
  return (
    <a
      href={perfumePath(fragrance.id)}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen(fragrance);
      }}
    >
      {children}
    </a>
  );
}

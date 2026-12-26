import type { ReactNode } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { Breadcrumb } from './Breadcrumb';

interface PageHeroProps {
  /** The page title, also used in the breadcrumb and browser tab. */
  title: string;
  eyebrow: string;
  intro: string;
  onGoHome: () => void;
  /** Shown beside the text on wide screens, or below it on phones. */
  aside?: ReactNode;
  children?: ReactNode;
}

/** The opening of a content page, in the same voice as Your Account and Questions. */
export function PageHero({ title, eyebrow, intro, onGoHome, aside, children }: PageHeroProps) {
  const headingRef = usePageTitle(title);
  return (
    <div className="on-light bg-ivory text-ink">
      <div className="page-shell pt-8 pb-14 lg:pt-12 lg:pb-20">
        <Breadcrumb page={title} onGoHome={onGoHome} />
        <div
          className={`mt-6 grid items-center gap-10 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16' : ''}`}
        >
          <div className="max-w-2xl">
            <p className="eyebrow text-ochre">{eyebrow}</p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="title-serif mt-3 text-[44px] text-ink outline-none sm:text-[56px]"
            >
              {title}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">{intro}</p>
            {children}
          </div>
          {aside}
        </div>
      </div>
    </div>
  );
}

export const PRIMARY_BUTTON =
  'cta inline-flex h-12 items-center justify-center gap-2 rounded-md bg-action px-7 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:opacity-50 disabled:hover:bg-action';

export const SECONDARY_BUTTON =
  'inline-flex h-12 items-center justify-center gap-2 rounded-md border border-ink/25 px-7 text-[13px] font-semibold text-ink uppercase transition-colors hover:border-ink hover:bg-ink/5';

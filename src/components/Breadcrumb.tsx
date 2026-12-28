interface BreadcrumbProps {
  page: string;
  onGoHome: () => void;
}

/** "Home / This page", for pages directly below the home page. */
export function Breadcrumb({ page, onGoHome }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-faint">
      <ol className="flex items-center gap-2">
        <li>
          <a
            href={import.meta.env.BASE_URL}
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="tap-area hover:text-ink"
          >
            Home
          </a>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-ink">
          {page}
        </li>
      </ol>
    </nav>
  );
}

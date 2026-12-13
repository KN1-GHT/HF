/** Put inside an element with the `cta` class: the arms open on hover. */
export function ChevronOpen({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`chevron shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="9" y1="6" x2="15" y2="12" />
      <line x1="15" y1="12" x2="9" y2="18" />
    </svg>
  );
}

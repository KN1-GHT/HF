import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ArrowButtonsProps {
  label: string;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const CLASSES =
  'grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-ink text-ink transition-colors hover:bg-ink hover:text-action-text disabled:border-ink/35 disabled:bg-transparent disabled:text-ink/45';

/** The paired round carousel arrows used across sections. */
export function ArrowButtons({
  label,
  canPrev,
  canNext,
  onPrev,
  onNext,
}: ArrowButtonsProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label={`Previous ${label}`}
        className={CLASSES}
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        aria-label={`Next ${label}`}
        className={CLASSES}
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

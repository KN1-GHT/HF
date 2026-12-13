import { motion } from 'framer-motion';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/** Native checkbox underneath, with a check that draws itself. */
export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#B27D2E] ${
          checked ? 'border-action bg-action' : 'border-faint bg-transparent'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4">
          <motion.path
            d="M5.5 12.5l4.3 4.3 8.7-9.3"
            fill="none"
            stroke="var(--color-action-text)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{
              pathLength: { duration: 0.28, ease: 'easeOut' },
              opacity: { duration: 0.08 },
            }}
          />
        </svg>
      </span>
      {label}
    </label>
  );
}

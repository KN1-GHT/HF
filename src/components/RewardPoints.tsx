import { useState } from 'react';
import { errorMessage, findRewards, type AppliedRewards } from '../data/api';
import { formatNpr } from '../data/fragrances';
import { bestUse } from '../data/rewards';

interface RewardPointsProps {
  /** As typed in the checkout form. */
  phone: string;
  subtotalNpr: number;
  applied: AppliedRewards | null;
  onApply: (applied: AppliedRewards | null) => void;
}

/** Unlocks a returning customer's points with the number of an earlier order. */
export function RewardPoints({ phone, subtotalNpr, applied, onApply }: RewardPointsProps) {
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async () => {
    if (checking) return;
    if (!phone.trim() || !reference.trim()) {
      setError('Enter your phone number above and an earlier order number here.');
      return;
    }
    setChecking(true);
    setError(null);
    try {
      const rewards = await findRewards({ reference, phone });
      if (bestUse(rewards, subtotalNpr).points > 0) onApply({ reference, phone, rewards });
      else setError('There are no points to use yet. They arrive once an order is delivered.');
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setChecking(false);
    }
  };

  if (applied) {
    const { points, discountNpr } = bestUse(applied.rewards, subtotalNpr);
    return (
      <div className="flex items-start justify-between gap-4 rounded-lg border border-sand/50 p-4 text-[13px] font-medium text-ink">
        <p>
          <span className="block font-bold text-sand">{applied.rewards.tier}</span>
          {points.toLocaleString('en-NP')} of your {applied.rewards.balance.toLocaleString('en-NP')}{' '}
          points take {formatNpr(discountNpr)} off.
        </p>
        <button
          type="button"
          onClick={() => onApply(null)}
          className="font-semibold underline underline-offset-4 hover:text-sand"
        >
          Remove
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[13px] font-semibold text-sand underline underline-offset-4 hover:text-sand-light"
      >
        Use reward points
      </button>
    );
  }

  return (
    <div>
      <label className="block text-[13px] font-semibold text-ink">
        An earlier order number
        <span className="mt-1.5 flex gap-2">
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            onKeyDown={(e) => {
              // Enter would otherwise place the order.
              if (e.key !== 'Enter') return;
              e.preventDefault();
              void handleApply();
            }}
            placeholder="HF-XXXXXXXX"
            autoComplete="off"
            autoFocus
            maxLength={30}
            className="h-11 min-w-0 flex-1 rounded-md border border-line bg-navy-deep px-3 text-base tracking-wider text-ink uppercase placeholder:text-faint sm:text-sm"
          />
          <button
            type="button"
            onClick={handleApply}
            disabled={checking}
            className="rounded-md border border-line px-4 font-semibold transition-colors hover:bg-white/10"
          >
            {checking ? 'Checking…' : 'Apply'}
          </button>
        </span>
      </label>
      <p role="alert" className="mt-2 text-[13px] font-medium text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

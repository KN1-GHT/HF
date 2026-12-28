import type { ReactNode } from 'react';
import { formatNpr } from '../data/fragrances';
import {
  BAZAAR_REWARDS,
  fromBazaarPoints,
  toBazaarPoints,
  type BazaarReward,
} from '../data/rewards';

/** What to do with points on this order. */
export type PointsUse = 'save' | 'cashback' | 'bazaar';

const format = (value: number) => value.toLocaleString('en-NP');

interface PointsChoiceProps {
  value: PointsUse;
  onChange: (use: PointsUse) => void;
  disabled: boolean;
  balance: number;
  /** The most cashback this order can take. */
  cashback: { points: number; discountNpr: number };
  /** What the rewards in the bag cost, in bazaar points. */
  bagBazaarPoints: number;
  /** Points this order will earn. */
  earns: number;
  /** Whether the shelf has one more of this reward. */
  inStock: (reward: BazaarReward) => boolean;
  onAddReward: (reward: BazaarReward) => void;
}

/** At checkout: take points off the price, spend them on rewards, or keep them. */
export function PointsChoice({
  value,
  onChange,
  disabled,
  balance,
  cashback,
  bagBazaarPoints,
  earns,
  inStock,
  onAddReward,
}: PointsChoiceProps) {
  const affordable = BAZAAR_REWARDS.filter(
    ({ pointsCost }) => fromBazaarPoints(bagBazaarPoints + pointsCost) <= balance,
  );
  const bazaarLeft = toBazaarPoints(Math.max(0, balance - fromBazaarPoints(bagBazaarPoints)));
  const hasRewards = bagBazaarPoints > 0;

  return (
    <fieldset disabled={disabled} className="mt-8 border-t border-line pt-6 disabled:opacity-60">
      <legend className="sr-only">Your reward points</legend>
      <h3 className="font-display text-2xl text-ink">Your reward points</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-muted">
        You have <strong className="text-ink">{format(balance)}</strong>.
        {earns > 0 && ` This order earns ${format(earns)} more once it is delivered.`}
      </p>
      <div className="mt-4 space-y-2.5">
        <Option
          use="cashback"
          value={value}
          onChange={onChange}
          title="Use as cashback"
          disabled={cashback.points === 0}
        >
          {cashback.points > 0
            ? `${format(cashback.points)} points take ${formatNpr(cashback.discountNpr)} off this order.`
            : 'You have no points to take off this order yet.'}
        </Option>
        <Option
          use="bazaar"
          value={value}
          onChange={onChange}
          title="Use in the Points Bazaar"
          disabled={affordable.length === 0 && !hasRewards}
        >
          Get more products instead. Every 7 points count as 10 there, so you have{' '}
          {format(bazaarLeft)} bazaar points{hasRewards && ' left'}.
        </Option>
        {value === 'bazaar' && (
          <div className="rounded-md border border-line p-3">
            {affordable.length > 0 ? (
              <ul aria-label="Rewards you can add" className="divide-y divide-line">
                {affordable.map((reward) => {
                  const available = inStock(reward);
                  return (
                    <li key={reward.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                      <img
                        src={reward.image}
                        alt=""
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-md bg-well object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-snug font-semibold text-ink">{reward.name}</p>
                        <p className="text-xs font-medium text-muted">
                          {format(reward.pointsCost)} bazaar points
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!available}
                        onClick={() => onAddReward(reward)}
                        aria-label={available ? `Add ${reward.name}` : `${reward.name} is out of stock`}
                        className="h-9 shrink-0 rounded-md border border-line px-3 text-xs font-semibold text-ink transition-colors hover:bg-white/10 disabled:opacity-50"
                      >
                        {available ? 'Add' : 'Out of stock'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[13px] font-medium text-muted">
                The rewards in your cart use nearly all your points.
              </p>
            )}
          </div>
        )}
        <Option
          use="save"
          value={value}
          onChange={onChange}
          title="Save them for later"
          disabled={hasRewards}
        >
          {hasRewards
            ? 'To save your points, first remove the rewards from your cart.'
            : 'They stay in your account and do not expire.'}
        </Option>
      </div>
    </fieldset>
  );
}

interface OptionProps {
  use: PointsUse;
  value: PointsUse;
  onChange: (use: PointsUse) => void;
  title: string;
  disabled: boolean;
  children: ReactNode;
}

function Option({ use, value, onChange, title, disabled, children }: OptionProps) {
  return (
    <label
      className={`flex items-start gap-3 rounded-md border p-3 transition-colors ${
        value === use ? 'border-sand bg-white/5' : 'border-line'
      } ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
    >
      <input
        type="radio"
        name="points-use"
        value={use}
        checked={value === use}
        disabled={disabled}
        onChange={() => onChange(use)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-sand"
      />
      <span>
        <span className="block text-[13px] font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed font-medium text-muted">{children}</span>
      </span>
    </label>
  );
}

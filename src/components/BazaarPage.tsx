import { useEffect, useState } from 'react';
import {
  BAZAAR_REWARDS,
  REWARD_CATEGORIES,
  fromBazaarPoints,
  toBazaarPoints,
  type BazaarReward,
  type RewardCategory,
} from '../data/rewards';
import { refreshAccount, useAccount } from '../hooks/useAccount';
import { BottleVisual } from './BottleVisual';
import { Checkbox } from './fx/Checkbox';
import { ChevronOpen } from './fx/ChevronOpen';
import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { GoogleSignIn } from './GoogleSignIn';
import { PageHero, PRIMARY_BUTTON, SECONDARY_BUTTON } from './PageHero';
import { Reveal } from './Reveal';

interface BazaarPageProps {
  onGoHome: () => void;
  onOpenMembers: () => void;
  onOpenBag: () => void;
  /** Bazaar points already set aside for rewards in the bag. */
  reservedPoints: number;
  /** False when it could not be added. */
  onRedeem: (reward: BazaarReward) => boolean;
}

const points = (value: number) =>
  `${value.toLocaleString('en-NP')} bazaar ${value === 1 ? 'point' : 'points'}`;

const STEPS = [
  { title: 'Choose', text: 'Add any reward you have the points for, here or at checkout. It goes in your cart like a perfume.' },
  { title: 'Check out', text: 'Order it alone or with perfumes. The points are set aside when you place the order.' },
  { title: 'Receive', text: 'It arrives with your order. If the order is cancelled, every point comes back.' },
];

export function BazaarPage({
  onGoHome,
  onOpenMembers,
  onOpenBag,
  reservedPoints,
  onRedeem,
}: BazaarPageProps) {
  const { account, loading } = useAccount();
  const [category, setCategory] = useState<RewardCategory | 'all'>('all');
  const [affordableOnly, setAffordableOnly] = useState(false);

  useEffect(() => {
    void refreshAccount();
  }, []);

  const rewards = account?.rewards ?? null;
  const available = rewards
    ? toBazaarPoints(Math.max(0, rewards.balance - fromBazaarPoints(reservedPoints)))
    : 0;
  const canRedeem = (reward: BazaarReward) =>
    rewards !== null && reward.pointsCost <= available;

  const shown = BAZAAR_REWARDS.filter(
    (reward) =>
      (category === 'all' || reward.category === category) &&
      (!affordableOnly || canRedeem(reward)),
  );

  return (
    <>
      <PageHero
        title="Points Bazaar"
        eyebrow="The Collector’s Circle"
        intro="Your points go further here than as cashback: every 7 count as 10, so Rs. 100 of shopping is worth 10 bazaar points. Spend them on samples, accessories, bottles of our house scent and evenings with our perfumer."
        onGoHome={onGoHome}
        aside={
          <div className="on-dark rounded-2xl bg-coal p-6 text-ink shadow-card sm:p-8">
            {rewards ? (
              <>
                <p className="eyebrow text-sand">Your balance</p>
                <p className="mt-2 text-4xl font-bold text-sand">{points(available)}</p>
                <p className="mt-1 text-[13px] font-medium text-muted">
                  From the {rewards.balance.toLocaleString('en-NP')} points in your account
                </p>
                {reservedPoints > 0 && (
                  <p className="mt-4 rounded-lg bg-white/5 p-3 text-[13px] font-medium text-muted">
                    {points(reservedPoints)} set aside for rewards in your cart.{' '}
                    <button type="button" onClick={onOpenBag} className="tap-area font-semibold text-sand underline underline-offset-4">
                      View cart
                    </button>
                  </p>
                )}
              </>
            ) : loading ? (
              <p role="status" className="text-[15px] text-muted">Loading your points…</p>
            ) : (
              <>
                <p className="eyebrow text-sand">Sign in to redeem</p>
                <p className="mt-2 mb-6 text-[14px] leading-relaxed text-muted">
                  Points belong to your account. Sign in with your Gmail to see your balance
                  and what it can buy.
                </p>
                <GoogleSignIn />
              </>
            )}
          </div>
        }
      />

      <section aria-labelledby="how-heading" className="bg-coal py-12">
        <div className="page-shell">
          <h2 id="how-heading" className="sr-only">How redeeming works</h2>
          <ol className="grid gap-6 text-center sm:grid-cols-3">
            {STEPS.map(({ title, text }, idx) => (
              <li key={title}>
                <p className="text-xs font-medium text-sand">0{idx + 1}</p>
                <h3 className="mt-1 font-display text-2xl">{title}</h3>
                <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed font-medium text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="rewards-heading" className="on-light bg-linen py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="rewards-heading" className="font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['Rewards']} />
            </h2>
            {rewards && (
              <Checkbox
                checked={affordableOnly}
                onChange={setAffordableOnly}
                label="Only what I can redeem now"
              />
            )}
          </div>

          <div role="group" aria-label="Kind of reward" className="mt-6 flex flex-wrap gap-2.5">
            {REWARD_CATEGORIES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() => setCategory(id)}
                className="h-10 rounded-full border border-line bg-well px-5 text-[13px] font-semibold text-ink transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ivory"
              >
                {label}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <p className="mt-10 rounded-xl border border-line bg-paper p-6 text-[14px] text-muted">
              Nothing here fits your points yet. Every Rs. 100 you spend is worth 10 bazaar points.
            </p>
          ) : (
            <ul className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((reward, idx) => (
                <li key={reward.id}>
                  <Reveal delay={0.04 * (idx % 4)} className="h-full">
                    <RewardCard
                      reward={reward}
                      signedIn={rewards !== null}
                      available={available}
                      onRedeem={onRedeem}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="on-light bg-blush py-14 text-center text-ink lg:py-20">
        <div className="page-shell">
          <h2 className="font-display text-[34px] leading-[1.1] sm:text-[42px]">More points, more bazaar</h2>
          <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
            Every reward is open to every member. See how points are earned, and the two ways to
            spend them.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onOpenMembers} className={PRIMARY_BUTTON}>
              How points work
              <ChevronOpen />
            </button>
            <button type="button" onClick={onOpenBag} className={SECONDARY_BUTTON}>
              View your cart
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

interface RewardCardProps {
  reward: BazaarReward;
  signedIn: boolean;
  available: number;
  onRedeem: (reward: BazaarReward) => boolean;
}

function RewardCard({ reward, signedIn, available, onRedeem }: RewardCardProps) {
  const short = Math.max(0, reward.pointsCost - available);
  const progress = Math.min(1, available / reward.pointsCost);

  let action: { label: string; enabled: boolean };
  if (!signedIn) action = { label: 'Sign in to redeem', enabled: false };
  else if (short > 0) action = { label: `${points(short)} to go`, enabled: false };
  else action = { label: 'Redeem', enabled: true };

  return (
    <TiltCard
      max={3}
      className="flex h-full flex-col rounded-xl border border-line/70 bg-paper p-[18px] transition-shadow duration-500 hover:shadow-soft"
    >
      <div className="relative aspect-[277/183] w-full overflow-hidden rounded-md bg-well">
        <BottleVisual src={reward.image} alt="" brand={reward.label} name={reward.name} fit="cover" />
      </div>
      <p className="mt-3 text-xs font-bold text-ochre uppercase">
        {REWARD_CATEGORIES.find(({ id }) => id === reward.category)?.label}
      </p>
      <h3 className="font-display text-[22px] leading-tight">{reward.name}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-muted">{reward.description}</p>
      <div className="mt-auto pt-4">
        <p className="text-[15px] font-bold">{points(reward.pointsCost)}</p>
        {signedIn && short > 0 && (
          <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line">
            <span className="block h-full origin-left rounded-full bg-ochre" style={{ transform: `scaleX(${progress})` }} />
          </span>
        )}
        <button
          type="button"
          disabled={!action.enabled}
          onClick={() => onRedeem(reward)}
          className="mt-3 flex h-11 w-full items-center justify-center rounded-md bg-action text-[12.5px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:bg-ink/10 disabled:text-muted disabled:hover:bg-ink/10"
        >
          {action.label}
        </button>
      </div>
    </TiltCard>
  );
}

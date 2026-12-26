import { Check, ChevronDown, Minus } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { formatNpr, MEMBER_TIERS } from '../data/fragrances';
import { BAZAAR_REWARDS, tierAllows } from '../data/rewards';
import { refreshAccount, useAccount } from '../hooks/useAccount';
import { ChevronOpen } from './fx/ChevronOpen';
import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { GoogleSignIn } from './GoogleSignIn';
import { PageHero, PRIMARY_BUTTON, SECONDARY_BUTTON } from './PageHero';
import { Reveal } from './Reveal';

interface MembersPageProps {
  onGoHome: () => void;
  onOpenBazaar: () => void;
  onOpenAccount: () => void;
  onShop: () => void;
}

/** Rupees spent for each point earned. The server uses the same rate. */
const NPR_PER_POINT = 100;

const points = (value: number) => `${value.toLocaleString('en-NP')} ${value === 1 ? 'point' : 'points'}`;

/** Each benefit, and the first tier (by index) that has it. */
const BENEFITS: { label: string; from: number }[] = [
  { label: 'Points on every order', from: 0 },
  { label: 'Welcome 2 ml decant credit', from: 0 },
  { label: 'Early access to seasonal drops', from: 0 },
  { label: 'Fragrance care support', from: 0 },
  { label: 'Complimentary express delivery across Nepal', from: 1 },
  { label: 'Two discovery samples with every order', from: 1 },
  { label: 'Private scent wardrobe consultation', from: 2 },
  { label: 'Priority on limited niche releases', from: 2 },
  { label: 'Annual bespoke fragrance gift', from: 3 },
  { label: 'Monogrammed luxury gift wrap', from: 3 },
  { label: 'Invitations to Kathmandu scent salons', from: 3 },
];

const rewardsOpenAt = (tierName: string) =>
  BAZAAR_REWARDS.filter((reward) => tierAllows(reward, tierName)).length;

const QUESTIONS = [
  {
    q: 'How do I join?',
    a: 'Sign in with your Gmail when you order or on Your Account. Every account is a member from the first order, at The Explorer.',
  },
  {
    q: 'When do points arrive?',
    a: 'When your order is delivered. Until then you can see the points on their way in Your Account.',
  },
  {
    q: 'What counts towards my tier?',
    a: 'Every point you have ever earned. Spending points never lowers your tier, so you can redeem freely.',
  },
  {
    q: 'How do I spend points?',
    a: 'Two ways. Tick Use points at checkout to pay for up to half of an order, at your tier’s rate. Or redeem rewards in the Points Bazaar, which are paid for with points alone.',
  },
  {
    q: 'What happens if I cancel an order?',
    a: 'Points you spent on it come back to your balance straight away. Points it would have earned are not added.',
  },
  {
    q: 'Do points expire?',
    a: 'No. They stay with your account for as long as it is open.',
  },
];

export function MembersPage({ onGoHome, onOpenBazaar, onOpenAccount, onShop }: MembersPageProps) {
  const { account, loading } = useAccount();

  useEffect(() => {
    void refreshAccount();
  }, []);

  const rewards = account?.rewards ?? null;
  const currentIdx = rewards ? MEMBER_TIERS.findIndex(({ name }) => name === rewards.tier) : -1;

  return (
    <>
      <PageHero
        title="Members"
        eyebrow="The Collector’s Circle"
        intro="Our membership rewards every order. Earn a point for each Rs. 100 you spend, rise through four tiers as your collection grows, and spend your points on your next bottle or in the Points Bazaar. There is nothing to pay and nothing to sign up for beyond your Gmail."
        onGoHome={onGoHome}
        aside={
          <div className="on-dark rounded-2xl bg-navy p-6 text-ink shadow-card sm:p-8">
            {rewards ? (
              <Status
                tierIdx={currentIdx}
                balance={rewards.balance}
                next={rewards.next}
                onOpenAccount={onOpenAccount}
              />
            ) : loading ? (
              <p role="status" className="text-[15px] text-muted">Loading your membership…</p>
            ) : (
              <>
                <p className="eyebrow text-sand">Join in a moment</p>
                <p className="mt-2 font-display text-3xl">Sign in to see your tier</p>
                <p className="mt-2 mb-6 text-[14px] leading-relaxed text-muted">
                  Use your Gmail. Your orders, points and tier stay together, with no password to remember.
                </p>
                <GoogleSignIn />
              </>
            )}
          </div>
        }
      />

      {/* Tiers */}
      <section aria-labelledby="tiers-heading" className="on-light bg-linen py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="text-center">
            <p className="text-[15px] font-medium text-muted">Four tiers</p>
            <h2 id="tiers-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['Rise as you collect']} />
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[13px] font-medium">
              Your tier comes from every point you have earned. The higher it is, the more each
              point is worth, and the more of the Points Bazaar is open to you.
            </p>
          </div>
          <ol className="mt-[30px] grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
            {MEMBER_TIERS.map((tier, idx) => {
              const isTop = idx === MEMBER_TIERS.length - 1;
              const isYours = idx === currentIdx;
              return (
                <li key={tier.id}>
                  <Reveal delay={0.07 * idx} className="h-full">
                    <TiltCard
                      max={4}
                      className={`h-full rounded-xl p-[18px] pb-8 ${isTop ? 'on-dark bg-navy' : 'bg-well'} ${
                        isYours ? 'ring-2 ring-ochre' : ''
                      }`}
                    >
                      <div className="flex h-5 items-center justify-between gap-2">
                        <p className="text-[11.5px] font-medium text-ochre uppercase">{tier.levelLabel}</p>
                        {isYours && (
                          <span className="rounded-full bg-ochre px-2 py-0.5 text-[10.5px] font-bold text-well uppercase">
                            You
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-2xl text-ink">{tier.name}</h3>
                      <p className="mt-1.5 text-[11.5px] font-medium text-ochre">{tier.subtitle}</p>
                      <dl className="mt-4 space-y-1 text-[13px]">
                        <div className="flex justify-between gap-3">
                          <dt className="font-medium text-muted">Each point worth</dt>
                          <dd className="font-bold text-ink">{formatNpr(tier.pointValueNpr)}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-medium text-muted">Reached after</dt>
                          <dd className="font-bold text-ink">
                            {tier.minPoints === 0 ? 'First order' : `${formatNpr(tier.minPoints * NPR_PER_POINT)} spent`}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-medium text-muted">Bazaar rewards</dt>
                          <dd className="font-bold text-ink">
                            {rewardsOpenAt(tier.name)} of {BAZAAR_REWARDS.length}
                          </dd>
                        </div>
                      </dl>
                      <hr className="mt-4 border-t border-ochre" />
                      <ul className="mt-5 space-y-2.5">
                        {tier.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-2 text-[13px] leading-4 font-medium text-ink">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-ochre" strokeWidth={3} aria-hidden="true" />
                            {perk}
                          </li>
                        ))}
                      </ul>
                    </TiltCard>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Comparison */}
      <section aria-labelledby="compare-heading" className="on-light bg-ivory py-14 text-ink lg:py-20">
        <div className="page-shell">
          <h2 id="compare-heading" className="font-display text-[34px] leading-[1.1] sm:text-[42px]">
            Every benefit, side by side
          </h2>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-line/70 bg-paper shadow-soft">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-4 font-semibold text-muted">
                    <span className="sr-only">Benefit</span>
                  </th>
                  {MEMBER_TIERS.map((tier, idx) => (
                    <th
                      key={tier.id}
                      scope="col"
                      className={`px-4 py-4 text-center font-display text-lg font-normal ${idx === currentIdx ? 'bg-ochre/10' : ''}`}
                    >
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <th scope="row" className="px-5 py-3.5 font-semibold">Each point worth</th>
                  {MEMBER_TIERS.map((tier, idx) => (
                    <td key={tier.id} className={`px-4 py-3.5 text-center font-bold ${idx === currentIdx ? 'bg-ochre/10' : ''}`}>
                      {formatNpr(tier.pointValueNpr)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-3.5 font-semibold">Points earned to reach</th>
                  {MEMBER_TIERS.map((tier, idx) => (
                    <td key={tier.id} className={`px-4 py-3.5 text-center font-medium ${idx === currentIdx ? 'bg-ochre/10' : ''}`}>
                      {tier.minPoints.toLocaleString('en-NP')}
                    </td>
                  ))}
                </tr>
                {BENEFITS.map(({ label, from }) => (
                  <tr key={label}>
                    <th scope="row" className="px-5 py-3.5 font-medium">{label}</th>
                    {MEMBER_TIERS.map((tier, idx) => (
                      <td key={tier.id} className={`px-4 py-3.5 text-center ${idx === currentIdx ? 'bg-ochre/10' : ''}`}>
                        {idx >= from ? (
                          <Check className="mx-auto h-4 w-4 text-ochre" strokeWidth={3} aria-label="Included" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-faint" aria-label="Not included" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How points work, with a calculator */}
      <section aria-labelledby="earn-heading" className="bg-navy py-14 lg:py-20">
        <div className="page-shell grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-sand">How points work</p>
            <h2 id="earn-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['Earn, rise, spend']} />
            </h2>
            <ol className="mt-8 space-y-6">
              {[
                ['Earn', '1 point for every Rs. 100 of an order, added when it is delivered. You can see the points on their way in Your Account.'],
                ['Rise', 'Points you earn add up for life. Pass 1,001, 3,501 and 7,501 to reach the next tier, where every point you hold is worth more.'],
                ['Spend', 'Use points for up to half of any order at checkout, or redeem rewards in the Points Bazaar. Spending never lowers your tier.'],
              ].map(([title, text], idx) => (
                <li key={title} className="flex gap-5">
                  <span className="font-display text-4xl text-sand">0{idx + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl">{title}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed font-medium text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Calculator />
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="member-questions" className="on-light bg-blush py-14 text-ink lg:py-20">
        <div className="page-shell grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <h2 id="member-questions" className="font-display text-[34px] leading-[1.1] sm:text-[42px]">
              Member questions
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              Anything else, ask us when we call to confirm your order.
            </p>
          </div>
          <ul className="space-y-3">
            {QUESTIONS.map(({ q, a }) => (
              <li key={q}>
                <details className="group rounded-xl bg-well shadow-soft">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-xl">{q}</h3>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-4 text-[13.5px] leading-relaxed font-medium text-muted">{a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-light bg-linen py-14 text-center text-ink lg:py-20">
        <div className="page-shell">
          <h2 className="font-display text-[34px] leading-[1.1] sm:text-[42px]">Ready to spend your points?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
            Samples, accessories, our house scent and evenings with our perfumer, waiting in the
            Points Bazaar.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onOpenBazaar} className={PRIMARY_BUTTON}>
              Visit the Points Bazaar
              <ChevronOpen />
            </button>
            <button type="button" onClick={onShop} className={SECONDARY_BUTTON}>
              Shop all perfumes
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

interface StatusProps {
  tierIdx: number;
  balance: number;
  next: { tier: string; pointsNeeded: number } | null;
  onOpenAccount: () => void;
}

/** The signed-in member's tier, and how far they are from the next. */
function Status({ tierIdx, balance, next, onOpenAccount }: StatusProps) {
  const tier = MEMBER_TIERS[tierIdx];
  const nextTier = MEMBER_TIERS[tierIdx + 1];
  // Points earned so far, worked out from how many the next tier still needs.
  const progress =
    tier && nextTier && next
      ? Math.min(
          1,
          Math.max(0, (nextTier.minPoints - next.pointsNeeded - tier.minPoints) / (nextTier.minPoints - tier.minPoints)),
        )
      : 1;

  return (
    <>
      <p className="eyebrow text-sand">Your tier</p>
      <p className="mt-2 font-display text-4xl">{tier?.name ?? 'Member'}</p>
      <p className="mt-3 text-3xl font-bold text-sand">{points(balance)}</p>
      {tier && (
        <p className="mt-1 text-[13px] font-medium text-muted">
          Worth {formatNpr(Math.floor(balance * tier.pointValueNpr))} at checkout
        </p>
      )}
      <div className="mt-6">
        <div className="flex justify-between text-[12px] font-medium text-muted">
          <span>{tier?.name}</span>
          <span>{nextTier ? nextTier.name : 'Highest tier'}</span>
        </div>
        <div
          role="progressbar"
          aria-label={nextTier ? `Progress to ${nextTier.name}` : 'Highest tier reached'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full origin-left rounded-full bg-sand transition-transform duration-700" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p className="mt-2 text-[13px] font-medium text-muted">
          {next ? `${points(next.pointsNeeded)} more to reach ${next.tier}.` : 'You have reached the Inner Circle. Thank you.'}
        </p>
      </div>
      <button type="button" onClick={onOpenAccount} className="mt-6 text-[13px] font-semibold text-sand underline underline-offset-4 hover:text-white">
        See your orders and points
      </button>
    </>
  );
}

const SPEND_STEPS = [2500, 5000, 10000, 15000, 25000, 40000, 60000];

/** What a monthly spend earns in a year, and the tier it reaches. */
function Calculator() {
  const id = useId();
  const [step, setStep] = useState(2);
  const monthly = SPEND_STEPS[step];
  const yearly = Math.floor((monthly * 12) / NPR_PER_POINT);
  const reached = MEMBER_TIERS.findLast(({ minPoints }) => yearly >= minPoints) ?? MEMBER_TIERS[0];
  const nextTier = MEMBER_TIERS[MEMBER_TIERS.indexOf(reached) + 1];

  return (
    <div className="on-light rounded-2xl bg-well p-6 text-ink shadow-card sm:p-8">
      <h3 className="font-display text-3xl">What could you earn?</h3>
      <label htmlFor={id} className="mt-5 block text-[13px] font-semibold">
        I spend about <span className="text-ochre">{formatNpr(monthly)}</span> a month on fragrance
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={SPEND_STEPS.length - 1}
        step={1}
        value={step}
        aria-valuetext={`${formatNpr(monthly)} a month`}
        onChange={(e) => setStep(Number(e.target.value))}
        className="mt-3 w-full accent-[#0E1B29]"
      />
      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">Points in a year</dt>
          <dd className="mt-1 text-2xl font-bold">{yearly.toLocaleString('en-NP')}</dd>
        </div>
        <div className="rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">Tier by year’s end</dt>
          <dd className="mt-1 font-display text-2xl">{reached.name}</dd>
        </div>
        <div className="col-span-2 rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">Those points are worth</dt>
          <dd className="mt-1 text-2xl font-bold">{formatNpr(Math.floor(yearly * reached.pointValueNpr))}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[12.5px] leading-relaxed font-medium text-muted">
        {nextTier
          ? `${points(nextTier.minPoints - yearly)} more would reach ${nextTier.name}.`
          : 'That is the highest tier, where every point is worth the most.'}{' '}
        An estimate: points arrive as each order is delivered.
      </p>
    </div>
  );
}

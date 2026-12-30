import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { formatNpr } from '../data/fragrances';
import { formatPoints, POINT_RATES, pointsEarnedBy, toBazaarPoints } from '../data/rewards';
import { refreshAccount, useAccount } from '../hooks/useAccount';
import { ChevronOpen } from './fx/ChevronOpen';
import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { GoogleSignIn } from './GoogleSignIn';
import { PageHero, PRIMARY_BUTTON, SECONDARY_BUTTON } from './PageHero';
import { PurchaseHistory } from './PurchaseHistory';
import { Reveal } from './Reveal';

interface MembersPageProps {
  onGoHome: () => void;
  onOpenBazaar: () => void;
  onOpenAccount: () => void;
  onShop: () => void;
}

/** How many orders this page shows. Your Account has the rest. */
const RECENT_ORDERS = 3;

const WAYS_TO_SPEND = [
  {
    title: 'Cashback',
    rate: 'Rs. 100 = 7 points',
    details: ['1 point takes Rs. 1 off', 'Pays for up to half of an order', 'Choose it at checkout'],
  },
  {
    title: 'Points Bazaar',
    rate: 'Rs. 100 = 10 bazaar points',
    details: [
      'Every 7 points count as 10',
      'Samples, accessories, bottles and experiences',
      'Add rewards at checkout or in the bazaar',
    ],
  },
];

const QUESTIONS = [
  {
    q: 'How do I join?',
    a: 'Sign in with your Gmail when you order or on Your Account. Every account is a member from the first order.',
  },
  {
    q: 'When do points arrive?',
    a: 'When your order is delivered. Until then you can see the points on their way in Your Account.',
  },
  {
    q: 'How do I spend points?',
    a: 'Choose at checkout. Cashback takes Rs. 1 off for each point, for up to half of an order. Or use them in the Points Bazaar for more products, where every 7 points count as 10.',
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

  return (
    <>
      <PageHero
        title="Members"
        eyebrow="The Collector’s Circle"
        intro="Our membership rewards every order. Earn 7 points for each Rs. 100 you spend, then use them as cashback on your next bottle or for more products in the Points Bazaar. There is nothing to pay and nothing to sign up for beyond your Gmail."
        onGoHome={onGoHome}
        aside={
          <div className="on-dark rounded-2xl bg-coal p-6 text-ink shadow-card sm:p-8">
            {rewards ? (
              <Status
                balance={rewards.balance}
                pointValueNpr={rewards.pointValueNpr}
                onOpenAccount={onOpenAccount}
              />
            ) : loading ? (
              <p role="status" className="text-[15px] text-muted">Loading your membership…</p>
            ) : (
              <>
                <p className="eyebrow text-sand">Join in a moment</p>
                <p className="mt-2 font-display text-3xl">Sign in to see your points</p>
                <p className="mt-2 mb-6 text-[14px] leading-relaxed text-muted">
                  Use your Gmail. Your orders and points stay together, with no password to remember.
                </p>
                <GoogleSignIn />
              </>
            )}
          </div>
        }
      />

      {account && (
        <section aria-labelledby="purchases-heading" className="on-light bg-ivory pb-14 text-ink lg:pb-20">
          <div className="page-shell">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="purchases-heading" className="font-display text-[34px] leading-[1.1] sm:text-[42px]">
                Purchase history
              </h2>
              {account.orders.length > RECENT_ORDERS && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="tap-area text-[13px] font-semibold underline underline-offset-4 hover:text-ochre"
                >
                  See all {account.orders.length} orders
                </button>
              )}
            </div>
            <PurchaseHistory orders={account.orders.slice(0, RECENT_ORDERS)} onShop={onShop} />
          </div>
        </section>
      )}

      <section aria-labelledby="ways-heading" className="on-light bg-linen py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="text-center">
            <p className="text-[15px] font-medium text-muted">One balance</p>
            <h2 id="ways-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['Two ways to spend']} />
            </h2>
          </div>
          <ul className="mx-auto mt-[30px] grid max-w-4xl gap-[22px] sm:grid-cols-2">
            {WAYS_TO_SPEND.map(({ title, rate, details }, idx) => (
              <li key={title}>
                <Reveal delay={0.07 * idx} className="h-full">
                  <TiltCard
                    max={4}
                    className={`h-full rounded-xl p-6 sm:p-8 ${idx === 1 ? 'on-dark bg-coal' : 'bg-well'}`}
                  >
                    <p className="text-[13px] font-semibold text-ochre">{rate}</p>
                    <h3 className="mt-2 font-display text-3xl text-ink">{title}</h3>
                    <CheckList items={details} />
                  </TiltCard>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How points work, with a calculator */}
      <section aria-labelledby="earn-heading" className="bg-coal py-14 lg:py-20">
        <div className="page-shell grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-sand">How points work</p>
            <h2 id="earn-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['Earn, choose, spend']} />
            </h2>
            <ol className="mt-8 space-y-6">
              {[
                ['Earn', '7 points for every Rs. 100 of an order, added when it is delivered. You can see the points on their way in Your Account.'],
                ['Choose', 'At checkout, decide what your points do: cashback on the order, more products from the Points Bazaar, or nothing yet. They never expire.'],
                ['Spend', 'Cashback pays for up to half of an order. Rewards go in your cart and arrive with it. If the order is cancelled, your points come back.'],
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

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-[13.5px] leading-5 font-medium text-ink">
          <Check className="mt-1 h-3 w-3 shrink-0 text-ochre" strokeWidth={3} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

interface StatusProps {
  balance: number;
  pointValueNpr: number;
  onOpenAccount: () => void;
}

/** The signed-in member's points, and what they are worth each way. */
function Status({ balance, pointValueNpr, onOpenAccount }: StatusProps) {
  return (
    <>
      <p className="eyebrow text-sand">Your points</p>
      <p className="mt-2 text-4xl font-bold text-sand">{formatPoints(balance)}</p>
      <dl className="mt-5 space-y-2 text-[13.5px]">
        <div className="flex justify-between gap-3">
          <dt className="font-medium text-muted">As cashback</dt>
          <dd className="font-bold text-ink">{formatNpr(Math.floor(balance * pointValueNpr))}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="font-medium text-muted">In the Points Bazaar</dt>
          <dd className="font-bold text-ink">
            {toBazaarPoints(balance).toLocaleString('en-NP')} bazaar points
          </dd>
        </div>
      </dl>
      <button type="button" onClick={onOpenAccount} className="tap-area mt-6 text-[13px] font-semibold text-sand underline underline-offset-4 hover:text-white">
        See your orders and points
      </button>
    </>
  );
}

const SPEND_STEPS = [2500, 5000, 10000, 15000, 25000, 40000, 60000];

/** What a monthly spend earns in a year. */
function Calculator() {
  const id = useId();
  const [step, setStep] = useState(2);
  const monthly = SPEND_STEPS[step];
  const yearly = pointsEarnedBy(monthly * 12);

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
        className="mt-3 w-full accent-night"
      />
      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div className="col-span-2 rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">Points in a year</dt>
          <dd className="mt-1 text-2xl font-bold">{yearly.toLocaleString('en-NP')}</dd>
        </div>
        <div className="rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">As cashback</dt>
          <dd className="mt-1 text-2xl font-bold">{formatNpr(yearly * POINT_RATES.cashbackNpr)}</dd>
        </div>
        <div className="rounded-xl bg-paper p-4">
          <dt className="text-[12px] font-medium text-muted">Or bazaar points</dt>
          <dd className="mt-1 text-2xl font-bold">{toBazaarPoints(yearly).toLocaleString('en-NP')}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[12.5px] leading-relaxed font-medium text-muted">
        An estimate: points arrive as each order is delivered.
      </p>
    </div>
  );
}

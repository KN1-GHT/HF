import { CircleAlert } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  errorMessage,
  trackOrder,
  wakeServer,
  type OrderLookup,
  type TrackedOrder,
} from '../data/api';
import { FULL_CATALOG, formatNpr } from '../data/fragrances';
import { NEW_YEAR_SET } from '../data/sets';
import { usePageTitle } from '../hooks/usePageTitle';
import { BottleVisual } from './BottleVisual';
import { Breadcrumb } from './Breadcrumb';
import { TextSwap } from './fx/TextSwap';
import { OrderTimeline } from './OrderTimeline';

/** How long a lookup may take before we explain the wait. */
const SLOW_AFTER_MS = 4000;

const INPUT =
  'mt-1.5 h-12 w-full rounded-md border border-line bg-well px-3.5 text-base text-ink placeholder:text-faint';

interface Answer {
  lookup: OrderLookup;
  order?: TrackedOrder;
  error?: string;
}

interface TrackPageProps {
  /** An order placed on this visit, looked up straight away. */
  recentOrder: OrderLookup | null;
  onGoHome: () => void;
}

export function TrackPage({ recentOrder, onGoHome }: TrackPageProps) {
  const [reference, setReference] = useState(recentOrder?.reference ?? '');
  const [phone, setPhone] = useState(recentOrder?.phone ?? '');
  // Each search is a new object, so asking again for the same order looks again.
  const [lookup, setLookup] = useState(recentOrder);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [slow, setSlow] = useState(false);
  const headingRef = usePageTitle('Track your order');
  const resultRef = useRef<HTMLHeadingElement>(null);

  const searching = lookup !== null && answer?.lookup !== lookup;
  const order = answer?.order ?? null;
  const error = searching ? null : answer?.error;

  useEffect(() => {
    if (lookup === null) {
      wakeServer();
      return;
    }
    let ignore = false;
    const slowTimer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    trackOrder(lookup)
      .then((found): Answer => ({ lookup, order: found }))
      .catch((reason: unknown): Answer => ({ lookup, error: errorMessage(reason) }))
      .then((next) => {
        window.clearTimeout(slowTimer);
        if (!ignore) setAnswer(next);
      });
    return () => {
      ignore = true;
      window.clearTimeout(slowTimer);
    };
  }, [lookup]);

  useEffect(() => {
    if (!order) return;
    resultRef.current?.focus({ preventScroll: true });
    // On small screens the result is below the form, so bring it into view.
    if (window.matchMedia('(width < 64rem)').matches) {
      resultRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [order]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searching) return;
    setSlow(false);
    setLookup({ reference, phone });
  };

  return (
    <div className="on-light bg-ivory text-ink">
      <div className="page-shell pt-8 pb-20 lg:pt-12">
        <Breadcrumb page="Track your order" onGoHome={onGoHome} />

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ochre">Your order</p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="title-serif mt-3 text-[44px] text-ink outline-none sm:text-[56px]"
            >
              Track your order
            </h1>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
              Enter your order number and the phone number you ordered with. You will see your
              reward points here too.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 max-w-md space-y-5">
              <label className="block text-[13px] font-semibold">
                Order number
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="HF-XXXXXXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={30}
                  required
                  className={`${INPUT} tracking-wider uppercase`}
                />
              </label>
              <label className="block text-[13px] font-semibold">
                Phone
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  maxLength={30}
                  required
                  className={INPUT}
                />
              </label>
              <button
                type="submit"
                aria-disabled={searching}
                className="flex h-12 w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover aria-disabled:cursor-default aria-disabled:opacity-70"
              >
                <TextSwap swapKey={searching ? 'searching' : 'idle'}>
                  {searching ? 'Finding your order…' : 'Track order'}
                </TextSwap>
              </button>
              <div className="min-h-10 text-[13px] leading-relaxed font-medium">
                <p role="alert" className="flex items-start gap-2 text-danger empty:hidden">
                  {error && (
                    <>
                      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {error}
                    </>
                  )}
                </p>
                <p role="status" className="text-muted">
                  {slow && searching && 'Still connecting. This can take up to a minute.'}
                </p>
              </div>
            </form>
          </div>

          <section
            aria-label={order ? 'Order progress' : 'How it works'}
            aria-busy={searching}
            className={`rounded-2xl border border-line/70 bg-paper p-6 shadow-soft transition-opacity sm:p-9 lg:col-span-7 ${
              searching ? 'opacity-60' : ''
            }`}
          >
            {order ? (
              <>
                <p className="eyebrow text-ochre">Order number</p>
                <h2
                  ref={resultRef}
                  tabIndex={-1}
                  className="mt-2 scroll-mt-28 text-2xl font-bold tracking-wider outline-none"
                >
                  {order.reference}
                </h2>
              </>
            ) : (
              <h2 className="font-display text-3xl">From our shelf to your door</h2>
            )}
            <div className="mt-8">
              <OrderTimeline key={order?.reference} order={order} />
            </div>
            {order && (
              <>
                <OrderSummary order={order} />
                <RewardSummary order={order} />
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function OrderSummary({ order }: { order: TrackedOrder }) {
  return (
    <div className="mt-9 border-t border-line pt-7">
      <h3 className="font-display text-2xl">In this order</h3>
      <ul className="mt-4 divide-y divide-line">
        {order.items.map((item, idx) => {
          const product = [...FULL_CATALOG, NEW_YEAR_SET].find(({ id }) => id === item.perfumeId);
          return (
            <li key={idx} className="flex items-center gap-4 py-3">
              {product && (
                <span className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-well">
                  <BottleVisual
                    src={product.image}
                    alt=""
                    brand={product.brand}
                    name={product.name}
                  />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-snug font-semibold">{item.perfumeName}</p>
                <p className="mt-0.5 text-xs font-medium text-muted">
                  {item.atomizerLabel
                    ? `${item.sizeLabel} decant, ${item.atomizerLabel} atomizer`
                    : item.sizeLabel}
                  {item.quantity > 1 && ` × ${item.quantity}`}
                </p>
                {item.contents && (
                  <p className="mt-0.5 text-xs font-medium text-muted">{item.contents}</p>
                )}
              </div>
              <p className="text-[13px] font-bold whitespace-nowrap">
                {formatNpr(item.unitPriceNpr * item.quantity)}
              </p>
            </li>
          );
        })}
      </ul>
      {order.discountNpr > 0 && (
        <div className="flex items-baseline justify-between border-t border-line py-3 text-[13px]">
          <span className="font-medium text-muted">Paid with points</span>
          <span className="font-bold text-success">−{formatNpr(order.discountNpr)}</span>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-[13px] font-medium text-muted">
          Total{order.giftWrap && ', with free gift wrap'}
        </span>
        <span className="text-lg font-bold">{formatNpr(order.totalNpr)}</span>
      </div>
    </div>
  );
}

function RewardSummary({ order }: { order: TrackedOrder }) {
  const { balance, tier, pointValueNpr, next } = order.rewards;
  return (
    <div className="on-dark mt-8 rounded-xl bg-navy p-5 text-ink sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-2xl">{tier}</h3>
        <p className="text-lg font-bold text-sand">
          {balance.toLocaleString('en-NP')} {balance === 1 ? 'point' : 'points'}
        </p>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed font-medium text-muted">
        {balance > 0 &&
          `Worth ${formatNpr(Math.floor(balance * pointValueNpr))} off your next order. Use them at checkout. `}
        {order.status !== 'cancelled' &&
          order.points > 0 &&
          (order.status === 'delivered'
            ? `This order earned ${order.points.toLocaleString('en-NP')} points. `
            : `This order adds ${order.points.toLocaleString('en-NP')} points once it is delivered. `)}
        {next && `${next.pointsNeeded.toLocaleString('en-NP')} more to reach ${next.tier}.`}
      </p>
    </div>
  );
}

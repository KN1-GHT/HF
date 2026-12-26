import { ChevronDown } from 'lucide-react';
import { useEffect } from 'react';
import type { Account, OrderStatus, TrackedOrder } from '../data/api';
import { formatNpr } from '../data/fragrances';
import { refreshAccount, signOut, useAccount } from '../hooks/useAccount';
import { usePageTitle } from '../hooks/usePageTitle';
import { Breadcrumb } from './Breadcrumb';
import { GoogleSignIn } from './GoogleSignIn';
import { OrderSummary } from './OrderSummary';
import { OrderTimeline } from './OrderTimeline';

const BUTTON =
  'flex h-12 items-center justify-center rounded-md bg-action px-7 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover';

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Order received',
  confirmed: 'Confirmed',
  dispatched: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Kathmandu' });
const formatPoints = (points: number, more = '') =>
  `${points.toLocaleString('en-NP')} ${more}${points === 1 ? 'point' : 'points'}`;

interface AccountPageProps {
  onGoHome: () => void;
  onShop: () => void;
  onOpenBazaar: () => void;
}

export function AccountPage({ onGoHome, onShop, onOpenBazaar }: AccountPageProps) {
  const headingRef = usePageTitle('Your account');
  const { account, loading, error } = useAccount();

  useEffect(() => {
    void refreshAccount();
  }, []);

  return (
    <div className="on-light min-h-[70vh] bg-ivory text-ink">
      <div className="page-shell pt-8 pb-20 lg:pt-12">
        <Breadcrumb page="Your account" onGoHome={onGoHome} />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="title-serif mt-6 text-[44px] text-ink outline-none sm:text-[56px]"
        >
          Your account
        </h1>
        {account ? (
          <>
            {error && (
              <p role="alert" className="mt-4 text-[13px] font-medium text-danger">
                {error} You are seeing what we last loaded.
              </p>
            )}
            <SignedIn account={account} onShop={onShop} onOpenBazaar={onOpenBazaar} />
          </>
        ) : loading ? (
          <p role="status" className="mt-8 text-[15px] text-muted">
            Loading your account…
          </p>
        ) : (
          <SignedOut />
        )}
      </div>
    </div>
  );
}

function SignedOut() {
  return (
    <div className="mt-8 max-w-lg rounded-2xl border border-line/70 bg-paper p-6 shadow-soft sm:p-9">
      <h2 className="font-display text-3xl">Sign in or join</h2>
      <p className="mt-3 mb-7 text-[14px] leading-relaxed text-muted">
        Use your Gmail to order, collect reward points and see everything you have bought. There is
        no password to remember.
      </p>
      <GoogleSignIn />
    </div>
  );
}

interface SignedInProps {
  account: Account;
  onShop: () => void;
  onOpenBazaar: () => void;
}

function SignedIn({ account, onShop, onOpenBazaar }: SignedInProps) {
  const { email, name, orders } = account;
  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-lg font-bold">{name}</p>
            <p className="text-[13px] font-medium break-words text-muted">{email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="shrink-0 text-[13px] font-semibold underline underline-offset-4 hover:text-ochre"
          >
            Sign out
          </button>
        </div>
        <Points account={account} onOpenBazaar={onOpenBazaar} />
      </div>

      <section aria-labelledby="history-heading" className="lg:col-span-8">
        <h2 id="history-heading" className="font-display text-3xl">
          Purchase history
        </h2>
        {orders.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-line/70 bg-paper p-6 sm:p-9">
            <p className="text-[14px] text-muted">Your orders will appear here.</p>
            <button type="button" onClick={onShop} className={`mt-5 ${BUTTON}`}>
              Shop all perfumes
            </button>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {orders.map((order) => (
              <li key={order.reference}>
                <PastOrder order={order} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Points({
  account: { rewards, orders },
  onOpenBazaar,
}: {
  account: Account;
  onOpenBazaar: () => void;
}) {
  const { balance, tier, pointValueNpr, next } = rewards;
  const onTheWay = orders
    .filter(({ status }) => status !== 'delivered' && status !== 'cancelled')
    .reduce((sum, { points }) => sum + points, 0);
  return (
    <div className="on-dark rounded-2xl bg-navy p-6 text-ink">
      <h2 className="font-display text-2xl">{tier}</h2>
      <p className="mt-3 text-3xl font-bold text-sand">{formatPoints(balance)}</p>
      <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed font-medium text-muted">
        {balance > 0 && (
          <li>
            Worth {formatNpr(Math.floor(balance * pointValueNpr))}. Use them at checkout, for up to
            half of an order.
          </li>
        )}
        {onTheWay > 0 && <li>{formatPoints(onTheWay, 'more ')} once your orders are delivered.</li>}
        {next && (
          <li>
            Earn {formatPoints(next.pointsNeeded, 'more ')} to reach {next.tier}.
          </li>
        )}
      </ul>
      <button
        type="button"
        onClick={onOpenBazaar}
        className="mt-4 text-[13px] font-semibold text-sand underline underline-offset-4 hover:text-white"
      >
        Spend points in the Points Bazaar
      </button>
    </div>
  );
}

function PastOrder({ order }: { order: TrackedOrder }) {
  return (
    <details className="group rounded-2xl border border-line/70 bg-paper shadow-soft">
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-5 sm:px-7 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-bold tracking-wider">{order.reference}</span>
          <span className="mt-0.5 block text-[13px] font-medium text-muted">
            {date.format(new Date(order.placedAt))} · {STATUS_LABELS[order.status]}
          </span>
        </span>
        <span className="font-bold whitespace-nowrap">{formatNpr(order.totalNpr)}</span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-line px-5 py-7 sm:px-7">
        <OrderTimeline order={order} />
        <OrderSummary order={order} />
        {order.points > 0 && order.status !== 'cancelled' && (
          <p className="mt-4 text-[13px] font-semibold text-ochre">
            {order.status === 'delivered'
              ? `Earned ${formatPoints(order.points)}`
              : `Adds ${formatPoints(order.points)} once delivered`}
          </p>
        )}
      </div>
    </details>
  );
}

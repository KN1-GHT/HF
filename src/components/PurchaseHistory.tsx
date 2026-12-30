import { ChevronDown, RotateCcw } from 'lucide-react';
import type { OrderStatus, TrackedOrder } from '../data/api';
import { itemsToReorder } from '../data/bag';
import { formatNpr } from '../data/fragrances';
import { formatPoints } from '../data/rewards';
import { OrderSummary } from './OrderSummary';
import { OrderTimeline } from './OrderTimeline';
import { PRIMARY_BUTTON } from './PageHero';

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Order received',
  confirmed: 'Confirmed',
  dispatched: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Kathmandu' });

interface PurchaseHistoryProps {
  /** Newest first. */
  orders: TrackedOrder[];
  onShop: () => void;
  /** Puts what was in the order in the cart. */
  onReorder: (order: TrackedOrder) => void;
}

/** What a customer has bought, and the points each order earned and used. */
export function PurchaseHistory({ orders, onShop, onReorder }: PurchaseHistoryProps) {
  if (orders.length === 0) {
    return (
      <div className="mt-5 rounded-2xl border border-line/70 bg-paper p-6 sm:p-9">
        <p className="text-[14px] text-muted">
          Your orders will appear here, with the points each one earns.
        </p>
        <button type="button" onClick={onShop} className={`mt-5 ${PRIMARY_BUTTON}`}>
          Shop all perfumes
        </button>
      </div>
    );
  }
  return (
    <ul className="mt-5 space-y-4">
      {orders.map((order) => (
        <li key={order.reference}>
          <PastOrder order={order} onReorder={() => onReorder(order)} />
        </li>
      ))}
    </ul>
  );
}

function PastOrder({ order, onReorder }: { order: TrackedOrder; onReorder: () => void }) {
  const canReorder = itemsToReorder(order).items.length > 0;
  return (
    <div className="rounded-2xl border border-line/70 bg-paper shadow-soft">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-5 sm:px-7 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-snug font-bold">
              {order.items
                .map(({ perfumeName, quantity }) =>
                  quantity > 1 ? `${perfumeName} × ${quantity}` : perfumeName,
                )
                .join(', ')}
            </span>
            <span className="mt-1 block text-[13px] font-medium text-muted">
              {date.format(new Date(order.placedAt))} · {STATUS_LABELS[order.status]} ·{' '}
              <span className="whitespace-nowrap">{order.reference}</span>
            </span>
            <OrderPoints order={order} />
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
        </div>
      </details>
      {canReorder && (
        <div className="border-t border-line px-5 py-3 sm:px-7">
          <button
            type="button"
            onClick={onReorder}
            aria-label={`Order ${order.reference} again`}
            className="tap-area inline-flex items-center gap-2 text-[13px] font-semibold hover:text-ochre"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Order again
          </button>
        </div>
      )}
    </div>
  );
}

function OrderPoints({ order: { status, points, pointsSpent } }: { order: TrackedOrder }) {
  const cancelled = status === 'cancelled';
  const changes = [
    points > 0 &&
      !cancelled &&
      (status === 'delivered'
        ? `Earned ${formatPoints(points)}`
        : `Adds ${formatPoints(points)} once delivered`),
    pointsSpent > 0 &&
      (cancelled ? `${formatPoints(pointsSpent)} returned` : `Used ${formatPoints(pointsSpent)}`),
  ].filter(Boolean);
  if (changes.length === 0) return null;
  return (
    <span className="mt-1 block text-[13px] font-semibold text-ochre">{changes.join(' · ')}</span>
  );
}

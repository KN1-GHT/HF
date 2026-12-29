import type { TrackedOrder } from '../data/api';
import { FULL_CATALOG, formatNpr } from '../data/fragrances';
import { PREMIUM_BOX } from '../data/premiumBox';
import { BAZAAR_REWARDS } from '../data/rewards';
import { NEW_YEAR_SET } from '../data/sets';
import { BottleVisual } from './BottleVisual';

/** What is in an order, and what it came to. */
export function OrderSummary({ order }: { order: TrackedOrder }) {
  return (
    <div className="mt-9 border-t border-line pt-7">
      <h3 className="font-display text-2xl">In this order</h3>
      <ul className="mt-4 divide-y divide-line">
        {order.items.map((item, idx) => {
          const reward = BAZAAR_REWARDS.find(({ id }) => id === item.perfumeId);
          const product = reward
            ? { image: reward.image, brand: reward.label, name: reward.name }
            : [...FULL_CATALOG, NEW_YEAR_SET, PREMIUM_BOX].find(({ id }) => id === item.perfumeId);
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
                {reward ? 'Reward' : formatNpr(item.unitPriceNpr * item.quantity)}
              </p>
            </li>
          );
        })}
      </ul>
      {order.discountNpr > 0 && (
        <div className="flex items-baseline justify-between border-t border-line py-3 text-[13px]">
          <span className="font-medium text-muted">Cashback from points</span>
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

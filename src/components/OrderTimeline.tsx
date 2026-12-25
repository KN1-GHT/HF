import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { OrderStatus, TrackedOrder } from '../data/api';

interface Step {
  status: OrderStatus;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  {
    status: 'new',
    title: 'Order received',
    text: 'We have your order and will call you to confirm it.',
  },
  {
    status: 'confirmed',
    title: 'Confirmed',
    text: 'Everything is agreed, and we are preparing your parcel.',
  },
  {
    status: 'dispatched',
    title: 'On its way',
    text: 'Your parcel has left us. Please keep your phone close by.',
  },
  {
    status: 'delivered',
    title: 'Delivered',
    text: 'Your parcel has arrived. We hope you love it.',
  },
];

const CANCELLED: Step = {
  status: 'cancelled',
  title: 'Cancelled',
  text: 'This order will not be sent.',
};

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kathmandu',
});

/** The steps an order goes through, filled in as far as this one has come. */
export function OrderTimeline({ order }: { order: TrackedOrder | null }) {
  const cancelled = order?.status === 'cancelled';
  const steps = cancelled ? [STEPS[0], CANCELLED] : STEPS;
  const currentIndex = order ? steps.findIndex(({ status }) => status === order.status) : -1;

  return (
    <ol>
      {steps.map(({ status, title, text }, idx) => {
        const reached = idx <= currentIndex;
        const isCurrent = idx === currentIndex;
        const time = reached
          ? status === 'new'
            ? order?.placedAt
            : order?.reachedAt[status]
          : undefined;
        const Icon = status === 'cancelled' ? X : Check;

        return (
          <li
            key={status}
            aria-current={isCurrent ? 'step' : undefined}
            className="relative flex gap-4 pb-8 last:pb-0"
          >
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-line"
              >
                {idx < currentIndex && (
                  <motion.span
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.4, delay: idx * 0.25, ease: 'easeOut' }}
                    className="block h-full origin-top bg-ochre"
                  />
                )}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                !reached
                  ? 'border-line bg-well text-faint'
                  : status === 'cancelled'
                    ? 'border-danger bg-danger text-white'
                    : 'border-ochre bg-ochre text-white'
              } ${isCurrent ? 'ring-4 ring-sand/30' : ''}`}
              style={{ transitionDelay: reached ? `${idx * 250}ms` : undefined }}
            >
              {reached ? (
                <Icon className="h-4 w-4" strokeWidth={2.4} />
              ) : (
                <span className="text-xs font-bold">{idx + 1}</span>
              )}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className={`text-[15px] font-bold ${order && !reached ? 'text-faint' : 'text-ink'}`}>
                  {title}
                  {order && (
                    <span className="sr-only">{reached ? ', done' : ', not yet'}</span>
                  )}
                </p>
                {time && (
                  <time dateTime={time} className="text-xs font-medium text-muted">
                    {dateTime.format(new Date(time))}
                  </time>
                )}
              </div>
              {(isCurrent || !order) && (
                <p className="mt-1 text-[13px] leading-relaxed text-muted">{text}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

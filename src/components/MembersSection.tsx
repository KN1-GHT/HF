import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { Reveal } from './Reveal';

const HOW_IT_WORKS = [
  { title: 'Earn', text: '7 points for every Rs. 100, added when your order is delivered.' },
  { title: 'Choose', text: 'At checkout, pick cashback or more products from the Points Bazaar.' },
  { title: 'Spend', text: 'Pay for up to half of an order with cashback, or add rewards to your cart.' },
];

const WAYS_TO_SPEND = [
  {
    rate: 'Rs. 100 = 7 points',
    title: 'Cashback',
    text: 'Each point takes Rs. 1 off your order, for up to half of it.',
  },
  {
    rate: 'Rs. 100 = 10 bazaar points',
    title: 'Points Bazaar',
    text: 'Your points go further on samples, accessories and bottles of our house scent.',
  },
];

interface MembersSectionProps {
  onCheckPoints: () => void;
  onOpenMembers: () => void;
  onOpenBazaar: () => void;
}

export function MembersSection({ onCheckPoints, onOpenMembers, onOpenBazaar }: MembersSectionProps) {
  return (
    <section id="members" className="on-light bg-linen py-[60px]">
      <div className="page-shell">
        <div className="text-center">
          <p className="text-[15px] font-medium text-muted">The Collector’s Circle</p>
          <h2 className="mt-2 font-display text-[34px] leading-[1.1] text-ink sm:text-[42px]">
            <TextReveal lines={['Points on every order']} />
          </h2>
          <p className="mt-3 text-[13px] font-medium text-ink">
            Every member earns the same, from the first order. You decide how to spend it
          </p>
        </div>

        <div className="mx-auto mt-[30px] grid max-w-4xl gap-[22px] sm:grid-cols-2">
          {WAYS_TO_SPEND.map(({ rate, title, text }, idx) => (
            <Reveal key={title} delay={0.07 * idx}>
              <TiltCard
                max={4}
                className={`h-full rounded-xl p-6 sm:p-8 ${idx === 1 ? 'on-dark bg-navy' : 'bg-well'}`}
              >
                <p className="text-[13px] font-semibold text-ochre">{rate}</p>
                <h3 className="mt-2 font-display text-3xl text-ink">{title}</h3>
                <p className="mt-3 text-[13.5px] leading-relaxed font-medium text-muted">{text}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <ol className="mx-auto mt-12 grid max-w-4xl gap-6 text-center sm:grid-cols-3">
          {HOW_IT_WORKS.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-display text-2xl text-ink">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onCheckPoints}
            className="h-12 rounded-md bg-action px-8 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover"
          >
            Check your points
          </button>
          <button
            type="button"
            onClick={onOpenBazaar}
            className="h-12 rounded-md border border-ink/25 px-8 text-[13px] font-semibold text-ink uppercase transition-colors hover:border-ink hover:bg-ink/5"
          >
            Points Bazaar
          </button>
        </div>
        <p className="mt-4 text-center">
          <button
            type="button"
            onClick={onOpenMembers}
            className="tap-area text-[13px] font-semibold text-ink underline underline-offset-4 hover:text-ochre"
          >
            See how membership works
          </button>
        </p>
      </div>
    </section>
  );
}

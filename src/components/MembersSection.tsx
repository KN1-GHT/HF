import { Check } from 'lucide-react';
import { MEMBER_TIERS } from '../data/fragrances';
import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { Reveal } from './Reveal';

const HOW_IT_WORKS = [
  { title: 'Earn', text: '1 point for every Rs. 100, added when your order is delivered.' },
  { title: 'Rise', text: 'Points you earn add up to a higher tier, where each one is worth more.' },
  { title: 'Spend', text: 'Pay for up to half of your next order with points, at checkout.' },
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
            <TextReveal lines={['Choose your tier']} />
          </h2>
          <p className="mt-3 text-[13px] font-medium text-ink">
            From curious explorers to dedicated collectors, find the tier crafted
            for your scent journey
          </p>
        </div>

        <div className="mt-[30px] grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
          {MEMBER_TIERS.map((tier, idx) => (
            <Reveal key={tier.id} delay={0.07 * idx}>
              <TiltCard
                max={4}
                className={`h-full rounded-xl p-[18px] pb-8 lg:min-h-[345px] ${
                  idx === MEMBER_TIERS.length - 1 ? 'on-dark bg-navy' : 'bg-well'
                }`}
              >
                <div className="flex h-5 items-center justify-between gap-2">
                  <p className="text-[11.5px] font-medium text-ochre uppercase">
                    {tier.levelLabel}
                  </p>
                </div>
                <h3 className="mt-1.5 font-display text-2xl text-ink">
                  {tier.name}
                </h3>
                <p className="mt-1.5 text-[11.5px] font-medium text-ochre">
                  {tier.subtitle}
                </p>
                <p className="mt-3 text-[15px] font-bold text-ink">
                  Each point is worth Rs. {tier.pointValueNpr}
                </p>
                <hr className="mt-4 border-t border-ochre" />
                <ul className="mt-5 space-y-2.5">
                  {tier.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2 text-[13px] leading-4 font-medium text-ink"
                    >
                      <Check
                        className="mt-0.5 h-3 w-3 shrink-0 text-ochre"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                      {perk}
                    </li>
                  ))}
                </ul>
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
            className="text-[13px] font-semibold text-ink underline underline-offset-4 hover:text-ochre"
          >
            Compare every benefit
          </button>
        </p>
      </div>
    </section>
  );
}

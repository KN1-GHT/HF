import { Check } from 'lucide-react';
import { MEMBER_TIERS } from '../data/fragrances';
import { TextReveal } from './fx/TextReveal';
import { TiltCard } from './fx/TiltCard';
import { Reveal } from './Reveal';

export function MembersSection() {
  return (
    <section id="members" className="on-light bg-linen py-[60px]">
      <div className="page-shell">
        <div className="text-center">
          <p className="text-[15px] font-medium text-muted">The Collector’s Circle</p>
          <h2 className="mt-2 font-display text-[26px] leading-tight font-bold text-ink sm:text-[30px]">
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
                  tier.isCurrent ? 'on-dark bg-navy' : 'bg-well'
                }`}
              >
                <div className="flex h-5 items-center justify-between gap-2">
                  <p className="text-[11.5px] font-medium text-ochre uppercase">
                    {tier.levelLabel}
                  </p>
                  {tier.isCurrent && (
                    <span className="bg-sand px-2 py-0.5 text-[11px] font-semibold text-night">
                      Current
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-ink">
                  {tier.name}
                </h3>
                <p className="mt-1.5 text-[11.5px] font-medium text-ochre">
                  {tier.subtitle}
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
      </div>
    </section>
  );
}

import { motion } from 'framer-motion';
import { Award, Check, Crown, Gem, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { MEMBER_TIERS } from '../data/fragrances';
import { Reveal } from './Reveal';

const TIER_ICONS = [Sparkles, Gem, Award, Crown];

export function MembersSection() {
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const progressPercent = (selectedTierIdx / (MEMBER_TIERS.length - 1)) * 100;

  return (
    <section
      id="members"
      className="bg-[#FAF8F4] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="font-serif text-4xl font-medium tracking-tight text-[#8F6523] sm:text-[42px]">
            Members
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-[#6E665C]">
            Step into a world of curated scents, exclusive benefits, and bespoke
            perks tailored for true fragrance connoisseurs.
          </p>
        </Reveal>

        {/* Horizontal 4-node Milestone Stepper */}
        <Reveal delay={0.1} className="mt-12">
          <div className="relative mx-auto hidden max-w-4xl items-center justify-between px-12 md:flex">
            {/* Base Line */}
            <div className="absolute right-16 left-16 top-1/2 h-[2px] -translate-y-1/2 bg-[#E5DDD0]" />
            {/* Animated Active Progress */}
            <div className="absolute right-16 left-16 top-1/2 h-[2px] -translate-y-1/2">
              <motion.div
                className="h-full bg-[#8F6523]"
                initial={{ width: '0%' }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {MEMBER_TIERS.map((tier, idx) => {
              const Icon = TIER_ICONS[idx];
              const isReached = idx <= selectedTierIdx;
              const isCurrent = idx === selectedTierIdx;

              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierIdx(idx)}
                  aria-label={`Select ${tier.name}`}
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-sm border transition-all duration-300 ${
                    isCurrent
                      ? 'scale-110 border-[#8F6523] bg-[#8F6523] text-white shadow-[0_6px_16px_rgba(143,101,35,0.28)]'
                      : isReached
                        ? 'border-[#8F6523] bg-[#F3E9D8] text-[#8F6523]'
                        : 'border-[#DFD7C9] bg-white text-[#9D9488] hover:border-[#C49343]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* 4 Tier Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MEMBER_TIERS.map((tier, idx) => {
            const isSelected = idx === selectedTierIdx;
            return (
              <Reveal key={tier.id} delay={0.07 * idx}>
                <motion.button
                  type="button"
                  onClick={() => setSelectedTierIdx(idx)}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className={`relative flex h-full w-full flex-col justify-between border bg-white p-5 text-left transition-all duration-300 ${
                    isSelected
                      ? 'border-[#8F6523] shadow-[0_14px_30px_rgba(143,101,35,0.1)]'
                      : 'border-[#EAE2D6] hover:border-[#D4C3A7]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold tracking-[0.18em] text-[#9A9084] uppercase">
                        {tier.levelLabel}
                      </span>
                      {tier.isCurrent && (
                        <span className="bg-[#8F6523] px-2 py-0.5 text-[8.5px] font-semibold tracking-[0.14em] text-white uppercase">
                          Current
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1A17]">
                      {tier.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-[#A87628]">
                      {tier.subtitle}
                    </p>

                    <ul className="mt-4 space-y-2.5">
                      {tier.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2 text-[11.5px] leading-snug text-[#5A534A]"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8F6523]" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}


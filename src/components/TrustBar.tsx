import { Gift, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Reveal } from './Reveal';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    label: '100% Authentic',
  },
  {
    icon: Sparkles,
    label: 'Expert Curation',
  },
  {
    icon: Truck,
    label: 'Fast Delivery',
  },
  {
    icon: Gift,
    label: 'Luxury Packaging',
  },
];

export function TrustBar() {
  return (
    <section className="border-y border-[#ECE6DB] bg-white py-10">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 sm:grid-cols-4 sm:px-8">
        {TRUST_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Reveal
              key={item.label}
              delay={idx * 0.06}
              y={14}
              className="flex flex-col items-center gap-2.5 text-center"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DDD0] bg-[#FAF8F5] text-[#1C1A17]">
                <Icon className="h-4 w-4 stroke-[1.6]" />
              </div>
              <span className="text-[11.5px] font-medium tracking-wide text-[#4E473F]">
                {item.label}
              </span>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}


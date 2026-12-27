import { CreditCard, HeartHandshake, MapPin, Truck } from 'lucide-react';
import { Reveal } from './Reveal';

const TRUST_ITEMS = [
  { icon: MapPin, label: 'Find our location' },
  { icon: CreditCard, label: 'Secure payment' },
  { icon: Truck, label: 'Fast delivery' },
  { icon: HeartHandshake, label: 'Quality and savings' },
];

export function TrustBar() {
  return (
    <section aria-label="Why shop with us" className="on-light bg-paper py-[30px]">
      <ul className="mx-auto grid max-w-[1112px] grid-cols-2 gap-6 px-5 sm:grid-cols-4">
        {TRUST_ITEMS.map(({ icon: Icon, label }, idx) => (
          <li key={label}>
            <Reveal
              delay={idx * 0.06}
              y={14}
              className="flex flex-col items-center gap-3.5 text-center"
            >
              <Icon className="h-7 w-7 text-ink" strokeWidth={1.8} aria-hidden="true" />
              <span className="text-[13px] font-semibold text-ink">{label}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

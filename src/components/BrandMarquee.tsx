import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { TextReveal } from './fx/TextReveal';
import { Reveal } from './Reveal';

interface BrandMarqueeProps {
  onSelectBrand: (brand: string) => void;
}

const BRANDS = [
  { name: 'Le Labo', logo: 'le-labo' },
  { name: 'Calvin Klein', logo: 'calvin-klein' },
  { name: 'Guerlain', logo: 'guerlain' },
  { name: 'Maison 21G', logo: 'maison-21g' },
  { name: 'Amouage', logo: 'amouage' },
  { name: 'Sospiro', logo: 'sospiro' },
  { name: 'Xerjoff', logo: 'xerjoff' },
  { name: 'Afnan', logo: 'afnan' },
];

// Enough repeats to fill very wide screens while one set scrolls away.
const COPIES = [0, 1, 2, 3];

export function BrandMarquee({ onSelectBrand }: BrandMarqueeProps) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(marqueeRef);

  return (
    <section id="brands" className="bg-navy py-[60px]">
      <div className="page-shell">
        <div className="text-center">
          <h2 className="font-display text-[26px] leading-tight font-bold text-ink sm:text-[30px]">
            <TextReveal lines={['Brands we carry']} />
          </h2>
          <p className="mt-3 text-[13px] font-medium text-ink">
            Clear, direct, and high-trust for everyday shoppers
          </p>
        </div>
      </div>

      <Reveal y={14} className="mt-[30px]">
        <div
          ref={marqueeRef}
          className={`marquee ${inView ? '' : 'marquee-offscreen'}`}
          // Tabbing to a logo can scroll the strip; put it back afterwards.
          onBlur={(event) => {
            event.currentTarget.scrollLeft = 0;
          }}
        >
          <div className="marquee-track">
            {COPIES.map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy > 0 || undefined}
                className={`flex shrink-0 ${copy > 0 ? 'marquee-copy' : ''}`}
              >
                {BRANDS.map((brand) => (
                  <li key={brand.name} className="w-[138px] shrink-0 pr-[18px] sm:w-[168px]">
                    <button
                      type="button"
                      tabIndex={copy > 0 ? -1 : undefined}
                      onClick={() => onSelectBrand(brand.name)}
                      aria-label={`Shop ${brand.name} fragrances`}
                      className="grid aspect-square w-full place-items-center overflow-hidden rounded-md border-2 border-paper bg-paper p-1.5 -outline-offset-4 transition-colors duration-300 hover:border-sand"
                    >
                      <img
                        src={`${import.meta.env.BASE_URL}images/figma/brands/${brand.logo}.webp`}
                        alt=""
                        width={411}
                        height={411}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

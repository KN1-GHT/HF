import { CURATED_ESSENTIALS, SPRING_HIGHLIGHTS } from '../data/fragrances';
import diorLogo from '../assets/brands/Dior.png';
import gucciLogo from '../assets/brands/Gucci.png';
import versaceLogo from '../assets/brands/Versace.png';

interface BrandMarqueeProps {
  onSelectBrand: (brand: string) => void;
}

const BRANDS = Array.from(
  new Set([...CURATED_ESSENTIALS, ...SPRING_HIGHLIGHTS].map((item) => item.brand)),
);

const BRAND_LOGOS: Record<string, string> = {
  DIOR: diorLogo,
  GUCCI: gucciLogo,
  VERSACE: versaceLogo,
};

export function BrandMarquee({ onSelectBrand }: BrandMarqueeProps) {
  const renderBrands = (duplicate = false) => (
    <div
      className="flex shrink-0 items-center gap-16 px-8 sm:gap-24 sm:px-12"
      aria-hidden={duplicate || undefined}
    >
      {BRANDS.map((brand) => {
        const logo = BRAND_LOGOS[brand.toUpperCase()];

        return (
          <a
            key={`${duplicate ? 'duplicate-' : ''}${brand}`}
            href="#curated-essentials"
            tabIndex={duplicate ? -1 : undefined}
            aria-label={`Shop ${brand} fragrances`}
            onClick={(event) => {
              event.preventDefault();
              onSelectBrand(brand);
            }}
            className={`flex h-20 shrink-0 items-center justify-center transition-opacity hover:opacity-70 sm:h-24 ${
              logo
                ? 'w-40 sm:w-48'
                : 'whitespace-nowrap px-4 font-serif text-xl font-semibold tracking-[0.12em] text-[#29251F] sm:text-2xl'
            }`}
          >
            {logo ? (
              <img
                src={logo}
                alt=""
                aria-hidden="true"
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            ) : (
              brand
            )}
          </a>
        );
      })}
    </div>
  );

  return (
    <section
      id="brand-marquee"
      aria-label="Shop by fragrance house"
      className="flex min-h-[calc(100svh-4rem)] flex-col justify-center border-y border-[#EBE4D9] bg-[#FAF8F5] py-14 sm:py-16"
    >
      <p className="mb-8 text-center text-[11px] font-semibold tracking-[0.24em] text-[#8F6523] uppercase">
        Explore Our Fragrance Houses
      </p>
      <div className="brand-marquee overflow-hidden">
        <div className="brand-marquee-track flex w-max">
          {renderBrands()}
          {renderBrands(true)}
        </div>
      </div>
    </section>
  );
}

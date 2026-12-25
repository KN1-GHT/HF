import type { ReactNode } from 'react';
import { NewsletterForm } from './NewsletterForm';

const IMAGES = `${import.meta.env.BASE_URL}images/figma`;
const CURRENT_YEAR = new Date().getFullYear();

export type FooterAction =
  | 'bag'
  | 'track'
  | 'new-arrivals'
  | 'unisex'
  | 'directory'
  | 'season'
  | 'about'
  | 'rewards';

interface FooterLink {
  label: string;
  /** Omitted until the destination page exists. */
  action?: FooterAction;
}

const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Order',
    links: [
      { label: 'View Bag', action: 'bag' },
      { label: 'My Account' },
      { label: 'Track Your Order', action: 'track' },
      { label: 'Shipping & Delivery' },
      { label: 'Giveaway' },
      { label: 'Returns Policy' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { label: 'Gift Card' },
      { label: 'Collection Boxes' },
      { label: 'New Arrivals', action: 'new-arrivals' },
      { label: 'Product by Season', action: 'season' },
      { label: 'Unisex Fragrances', action: 'unisex' },
      { label: 'Perfumes Directory', action: 'directory' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Cookies Policy' },
      { label: 'Terms & Conditions' },
      { label: 'Privacy Policy' },
      { label: 'About Us', action: 'about' },
      { label: 'Become an Ambassador' },
      { label: 'Rewards Program', action: 'rewards' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'FAQ' },
      { label: 'Return & Exchange' },
      { label: 'Shipping' },
      { label: 'Size Charts' },
    ],
  },
];

const SOCIAL_ICONS: { name: string; art: ReactNode }[] = [
  {
    name: 'YouTube',
    art: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="4" />
        <path d="M10.5 9.5v5l4-2.5z" fill="currentColor" />
      </>
    ),
  },
  {
    name: 'Instagram',
    art: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.6" />
        <path d="M16.6 7.4h.01" />
      </>
    ),
  },
  {
    name: 'Facebook',
    art: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <path d="M12.5 20v-8.5c0-1.6.9-2.5 2.6-2.5M10 13h5" />
      </>
    ),
  },
  {
    name: 'WhatsApp',
    art: (
      <>
        <path d="M4.5 19.5l1-3.7A8 8 0 1 1 8.4 18.6z" />
        <path d="M9.3 9.2c-.3 2.7 2.8 5.8 5.5 5.5" />
      </>
    ),
  },
];

interface FooterProps {
  onAction: (action: FooterAction) => void;
  onSubscribe: (email: string) => Promise<void>;
}

export function Footer({ onAction, onSubscribe }: FooterProps) {
  return (
    <footer className="bg-navy text-white">
      <div className="page-shell grid grid-cols-1 gap-10 pt-14 pb-14 lg:grid-cols-[337px_1fr] lg:gap-[100px]">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src={`${IMAGES}/hf-logo.webp`}
              alt=""
              width={258}
              height={258}
              loading="lazy"
              className="h-[84px] w-[84px] shrink-0"
            />
            <div>
              <p className="text-[17px] leading-tight font-bold uppercase sm:text-[19px]">
                Himalayan Fragrance
              </p>
              <p className="mt-1 text-[11px] font-medium text-white/75 uppercase sm:text-[11.5px]">
                Fragrances from around the world
              </p>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-[1.35] font-medium text-white/75">
            Nepal’s premier destination for authentic, world-class scents. Born out
            of a passion for fine perfumery.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-2 border-t border-white/30 pt-3.5 text-[12.5px] font-medium">
            <span>100% Authentic</span>
            <span aria-hidden="true">|</span>
            <span>Samples Available</span>
            <span aria-hidden="true">|</span>
            <span>Premium Prices</span>
          </p>
          <ul className="mt-4 flex gap-2.5">
            {SOCIAL_ICONS.map(({ name, art }) => (
              <li
                key={name}
                className="grid h-6 w-6 place-items-center rounded-full bg-white/20 text-sand"
              >
                <svg
                  viewBox="0 0 24 24"
                  role="img"
                  aria-label={name}
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {art}
                </svg>
              </li>
            ))}
          </ul>
          <NewsletterForm onSubscribe={onSubscribe} />
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:pt-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="eyebrow text-sand">{col.title}</h3>
              <ul className="mt-3.5 space-y-1.5">
                {col.links.map(({ label, action }) => (
                  <li key={label} className="text-[13px] font-medium text-white/70">
                    {action ? (
                      <button
                        type="button"
                        onClick={() => onAction(action)}
                        className="transition-colors hover:text-sand"
                      >
                        {label}
                      </button>
                    ) : (
                      label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-sand/60">
        {/* Extra bottom padding on small screens keeps clear of the floating button. */}
        <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-3 max-lg:pb-20">
          <p className="text-[13px] font-medium text-white/75">
            © {CURRENT_YEAR}{' '}
            <strong className="text-sand">Himalayan Fragrance</strong>. All rights
            reserved.
          </p>
          <ul className="flex gap-2.5 lg:mr-12">
            {[
              { file: 'visa', name: 'Visa' },
              { file: 'khalti', name: 'Khalti' },
              { file: 'esewa', name: 'eSewa' },
            ].map(({ file, name }) => (
              <li key={file}>
                <img
                  src={`${IMAGES}/pay-${file}.webp`}
                  alt={name}
                  width={111}
                  height={63}
                  loading="lazy"
                  className="h-[21px] w-[36px] rounded-[4px]"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

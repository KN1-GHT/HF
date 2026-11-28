import { ArrowUp, Globe, Mail, MapPin, Phone, Share2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Reveal } from './Reveal';

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_COLUMNS = [
  {
    title: 'Shop',
    links: [
      'New Arrivals',
      'Best Sellers',
      'Niche Perfumes',
      'Discovery Decants',
      'Incense & Aromas',
      'Gift Sets',
    ],
  },
  {
    title: 'Explore',
    links: [
      'Spring Curation',
      'Fragrance Families',
      'Scent Quiz',
      'Members Club',
      'Wellbeing Journal',
      'Kathmandu Salon',
    ],
  },
  {
    title: 'Legal',
    links: [
      'Authenticity Guarantee',
      'Terms of Service',
      'Privacy Policy',
      'Shipping Policy',
      'Return & Exchange',
      'Cookie Settings',
    ],
  },
  {
    title: 'Support',
    links: [
      'Track Order',
      'Scent Consultation',
      'Contact Us',
      'FAQs',
    ],
  },
];

interface FooterProps {
  onBackToTop: () => void;
  onSubscribe: (email: string) => void;
}

export function Footer({ onBackToTop, onSubscribe }: FooterProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    onSubscribe(trimmed);
    setEmail('');
  };

  return (
    <footer className="bg-[#0B192C] pt-14 pb-10 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
            {/* Brand Crest & Mission */}
            <div className="md:col-span-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B063]/60 bg-[#071220]">
                  <svg viewBox="0 0 40 40" className="h-8 w-8 text-[#D9B063]" fill="none">
                    <circle cx="20" cy="20" r="17" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
                    <path d="M9 24l6.5-9.5 4.5 6 4-5.5 7 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="17" y="25" width="6" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </div>
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.16em] text-white uppercase">
                    Himalayan Fragrance
                  </p>
                  <p className="text-[9.5px] tracking-[0.2em] text-[#D9B063] uppercase">
                    Luxury Perfumery For Nepal
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-white/65">
                Curated niche, designer, and artisanal scents delivered with
                verified provenance across Kathmandu Valley and Nepal.
              </p>

              {/* Scent Dispatch Newsletter */}
              <form onSubmit={handleSubmit} className="mt-5 max-w-xs">
                <label
                  htmlFor="hf-newsletter"
                  className="block text-[10px] font-semibold tracking-[0.16em] text-[#D9B063] uppercase"
                >
                  Scent Dispatch
                </label>
                <div className="mt-2 flex border border-white/15 bg-[#071220]">
                  <input
                    id="hf-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email for private drops"
                    className="w-full bg-transparent px-3 py-2 text-[11.5px] text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 bg-[#D9B063] px-3.5 text-[10px] font-semibold tracking-[0.14em] text-[#0B192C] uppercase transition hover:bg-[#E7C682]"
                  >
                    Join
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-[11px] text-white/65">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-[#D9B063]" /> Durbar Marg, Kathmandu
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-[#D9B063]" /> +977 1-5900000
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3 text-[#D9B063]" /> concierge@himalayanfragrance.com
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href="#top"
                  aria-label="Website"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-[#D9B063] hover:text-[#D9B063]"
                >
                  <Globe className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#top"
                  aria-label="Share"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-[#D9B063] hover:text-[#D9B063]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* 4 Link Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.title}>
                  <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#D9B063] uppercase">
                    {col.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link}>
                        <a
                          href="#top"
                          className="text-[11.5px] text-white/65 transition-colors hover:text-white"
                        >
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/45 sm:flex-row">
          <p>© {CURRENT_YEAR} Himalayan Fragrance. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>100% Authentic Luxury Perfumery • Nepal</span>
            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-1 text-[#D9B063] transition hover:text-white"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

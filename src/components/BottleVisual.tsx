import { SmartImage } from './fx/SmartImage';

interface BottleVisualProps {
  src: string;
  alt: string;
  brand: string;
  name: string;
  fit?: 'contain' | 'cover';
}

function VectorBottle({ variant, brand, name }: { variant: string; brand: string; name: string }) {
  if (variant.includes('noir')) {
    return (
      <svg viewBox="0 0 180 240" className="h-full w-full drop-shadow-[0_14px_18px_rgba(60,44,20,0.2)]" aria-label={name}>
        <defs>
          <linearGradient id="noirBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#141416" />
            <stop offset="30%" stopColor="#2D2E32" />
            <stop offset="65%" stopColor="#161618" />
            <stop offset="100%" stopColor="#0B0B0D" />
          </linearGradient>
        </defs>
        <rect x="72" y="24" width="36" height="30" rx="3" fill="#171719" />
        <rect x="76" y="54" width="28" height="10" fill="#29292D" />
        <path d="M56 76 C56 64 70 62 76 62 L104 62 C110 62 124 64 124 76 L124 202 C124 210 118 214 110 214 L70 214 C62 214 56 210 56 202 Z" fill="url(#noirBody)" />
        <rect x="64" y="88" width="52" height="92" rx="1.5" fill="#F4F0E8" />
        <text x="90" y="114" textAnchor="middle" fontSize="6.5" letterSpacing="1.6" fill="#2A2622" fontWeight="600">
          {brand.slice(0, 14)}
        </text>
        <line x1="74" y1="122" x2="106" y2="122" stroke="#C49343" strokeWidth="0.8" />
        <text x="90" y="140" textAnchor="middle" fontSize="7.5" fill="#1C1A17" fontFamily="serif">
          {name.slice(0, 13)}
        </text>
        <text x="90" y="164" textAnchor="middle" fontSize="5.2" letterSpacing="1" fill="#7D746A">
          EAU DE PARFUM
        </text>
        <rect x="64" y="72" width="4" height="130" rx="2" fill="white" fillOpacity="0.14" />
      </svg>
    );
  }

  if (variant.includes('midnight-oud')) {
    return (
      <svg viewBox="0 0 180 240" className="h-full w-full drop-shadow-[0_14px_18px_rgba(11,25,44,0.25)]" aria-label={name}>
        <defs>
          <linearGradient id="oudGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B3C59" />
            <stop offset="48%" stopColor="#0E2038" />
            <stop offset="100%" stopColor="#1B5E63" />
          </linearGradient>
        </defs>
        <rect x="68" y="34" width="44" height="36" rx="2" fill="#121316" />
        <rect x="78" y="70" width="24" height="8" fill="#C49343" />
        <rect x="44" y="78" width="92" height="132" rx="6" fill="url(#oudGlass)" stroke="#2A5876" strokeWidth="1" />
        <rect x="52" y="86" width="76" height="116" rx="3" fill="none" stroke="white" strokeOpacity="0.14" />
        <rect x="60" y="106" width="60" height="72" rx="2" fill="#0A1422" fillOpacity="0.72" stroke="#C49343" strokeWidth="0.8" />
        <text x="90" y="132" textAnchor="middle" fontSize="6.5" letterSpacing="1.5" fill="#D9B063" fontWeight="600">
          {brand.slice(0, 12)}
        </text>
        <text x="90" y="150" textAnchor="middle" fontSize="7" fill="#FAF8F5" fontFamily="serif">
          {name.slice(0, 14)}
        </text>
        <rect x="50" y="84" width="6" height="118" rx="3" fill="white" fillOpacity="0.18" />
      </svg>
    );
  }

  if (variant.includes('rose-ribbon')) {
    return (
      <svg viewBox="0 0 180 240" className="h-full w-full drop-shadow-[0_14px_18px_rgba(120,75,85,0.16)]" aria-label={name}>
        <defs>
          <linearGradient id="roseJuice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5DDE2" />
            <stop offset="100%" stopColor="#E6BEC8" />
          </linearGradient>
        </defs>
        <rect x="72" y="28" width="36" height="34" rx="14" fill="#1D1B1C" />
        <rect x="77" y="62" width="26" height="9" fill="#D4B27A" />
        {/* Silk ribbon */}
        <path d="M74 68 C58 58 52 72 74 71 C58 78 58 88 76 73" fill="#2A2628" fillOpacity="0.85" />
        <path d="M106 68 C122 58 128 72 106 71 C122 78 122 88 104 73" fill="#2A2628" fillOpacity="0.85" />
        <rect x="54" y="74" width="72" height="136" rx="5" fill="#FAF7F5" stroke="#DFD5D2" strokeWidth="1.5" />
        <rect x="59" y="82" width="62" height="118" rx="3" fill="url(#roseJuice)" />
        <rect x="65" y="108" width="50" height="62" rx="1.5" fill="#FFFDFB" stroke="#E6DCD5" strokeWidth="0.8" />
        <text x="90" y="132" textAnchor="middle" fontSize="6.5" letterSpacing="1.6" fill="#2A2622" fontWeight="600">
          {brand.slice(0, 12)}
        </text>
        <text x="90" y="148" textAnchor="middle" fontSize="6.5" fill="#8C5965" fontFamily="serif">
          {name.slice(0, 14)}
        </text>
      </svg>
    );
  }

  // Default: amber-gold ribbed cylindrical cap bottle
  return (
    <svg viewBox="0 0 180 240" className="h-full w-full drop-shadow-[0_14px_18px_rgba(140,100,40,0.18)]" aria-label={name}>
      <defs>
        <linearGradient id="goldCap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A67C37" />
          <stop offset="35%" stopColor="#E6C67D" />
          <stop offset="70%" stopColor="#B88B40" />
          <stop offset="100%" stopColor="#8C6324" />
        </linearGradient>
        <linearGradient id="amberLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4E2BE" />
          <stop offset="100%" stopColor="#D7A757" />
        </linearGradient>
      </defs>
      <rect x="70" y="34" width="40" height="48" rx="3" fill="url(#goldCap)" />
      <path d="M76 34v48M84 34v48M92 34v48M100 34v48" stroke="#7A561E" strokeOpacity="0.25" strokeWidth="1" />
      <rect x="52" y="84" width="76" height="126" rx="12" fill="#F8F6F2" stroke="#E4DDD2" strokeWidth="1.5" />
      <rect x="57" y="94" width="66" height="106" rx="9" fill="url(#amberLiquid)" />
      <rect x="64" y="114" width="52" height="66" rx="2" fill="#FCF9F2" stroke="#D2B47C" strokeWidth="0.8" />
      <text x="90" y="138" textAnchor="middle" fontSize="6" letterSpacing="1.4" fill="#2A2622" fontWeight="600">
        {brand.slice(0, 12)}
      </text>
      <text x="90" y="155" textAnchor="middle" fontSize="6.5" fill="#9E6F24" fontFamily="serif">
        {name.slice(0, 14)}
      </text>
      <rect x="60" y="92" width="5" height="108" rx="2.5" fill="white" fillOpacity="0.38" />
    </svg>
  );
}

/** Artwork keys that have no photo yet and are drawn as vectors instead. */
const VECTOR_ARTWORK = /bottle-(noir|amber-gold|midnight-oud|rose-ribbon)\.jpg$/;

export function BottleVisual({ src, alt, brand, name, fit = 'contain' }: BottleVisualProps) {
  if (VECTOR_ARTWORK.test(src)) {
    return (
      <span className="flex h-full w-full items-center justify-center p-2">
        <VectorBottle variant={src} brand={brand} name={name} />
      </span>
    );
  }

  return (
    <SmartImage
      src={src}
      alt={alt}
      className={fit === 'cover' ? 'object-cover' : 'object-contain'}
    />
  );
}

import { useId } from 'react';

interface DecantVialProps {
  /** Colour of the atomizer sleeve and cap. */
  color: string;
  name: string;
  /** Size in ml, written on the label. */
  ml: number;
  className?: string;
}

/** Shade a hex colour: positive amounts lighten, negative darken. */
function shade(hex: string, amount: number) {
  const n = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const c = (n >> shift) & 255;
    const next = amount >= 0 ? c + (255 - c) * amount : c * (1 + amount);
    return Math.round(next).toString(16).padStart(2, '0');
  };
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

/** A travel decant: glass vial with a metal atomizer in the chosen colour. */
export function DecantVial({ color, name, ml, className = '' }: DecantVialProps) {
  const id = useId().replace(/:/g, '');
  const light = Number.parseInt(color.slice(1, 3), 16) > 180;
  const ink = light ? '#5B3A40' : '#F5EFE4';

  return (
    <svg viewBox="0 0 120 300" className={className} role="img" aria-label={`${ml} ml decant of ${name}`}>
      <defs>
        <linearGradient id={`metal-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={shade(color, -0.35)} />
          <stop offset="0.28" stopColor={shade(color, 0.28)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="0.82" stopColor={shade(color, -0.25)} />
          <stop offset="1" stopColor={shade(color, -0.45)} />
        </linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`juice-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3DDB0" />
          <stop offset="1" stopColor="#D9A659" />
        </linearGradient>
        <radialGradient id={`shadow-${id}`}>
          <stop offset="0" stopColor="#3C2C14" stopOpacity="0.22" />
          <stop offset="1" stopColor="#3C2C14" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="60" cy="286" rx="34" ry="5" fill={`url(#shadow-${id})`} />

      {/* Cap */}
      <rect x="44" y="14" width="32" height="52" rx="5" fill={`url(#metal-${id})`} />
      <rect x="48" y="18" width="3" height="44" rx="1.5" fill="#FFFFFF" opacity="0.35" />
      {/* Sleeve */}
      <rect x="40" y="68" width="40" height="72" rx="3" fill={`url(#metal-${id})`} />
      <rect x="40" y="68" width="40" height="5" fill="#000" opacity="0.12" />
      <rect x="45" y="74" width="3" height="62" rx="1.5" fill="#FFFFFF" opacity="0.3" />

      {/* Vial */}
      <rect x="43" y="136" width="34" height="144" rx="7" fill="#F7F3EA" stroke="#D9CFBF" strokeWidth="1" />
      <rect x="46" y="162" width="28" height="115" rx="5" fill={`url(#juice-${id})`} />
      <rect x="43" y="136" width="34" height="144" rx="7" fill={`url(#glass-${id})`} />
      <rect x="47" y="142" width="3" height="132" rx="1.5" fill="#FFFFFF" opacity="0.7" />

      {/* Label */}
      <rect x="49" y="188" width="22" height="78" rx="1.5" fill={light ? '#FFF7F8' : color} opacity="0.94" />
      <text
        x="62"
        y="220"
        fill={ink}
        fontSize="5.4"
        fontFamily="Georgia, serif"
        letterSpacing="0.6"
        textAnchor="middle"
        transform="rotate(-90 62 220)"
      >
        {name.length > 18 ? `${name.slice(0, 17)}…` : name}
      </text>
      <text x="60" y="260" fill={ink} fontSize="4.6" textAnchor="middle" letterSpacing="0.8" opacity="0.8">
        {ml} ML
      </text>
    </svg>
  );
}

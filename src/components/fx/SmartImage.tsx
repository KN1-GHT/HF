import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

/** Shows a shimmering placeholder, then cross-fades to the image once loaded. */
export function SmartImage({ src, alt, className = '' }: SmartImageProps) {
  const [settledSrc, setSettledSrc] = useState<string | null>(null);
  const settled = settledSrc === src;
  const [clearedSrc, setClearedSrc] = useState<string | null>(null);

  return (
    <span className="relative block h-full w-full overflow-hidden rounded-[inherit]">
      {clearedSrc !== src && (
        <span
          aria-hidden="true"
          onTransitionEnd={() => {
            if (settled) setClearedSrc(src);
          }}
          className={`skeleton ${settled ? 'skeleton-done' : ''}`}
        />
      )}
      <img
        // Cached images can finish before React attaches onLoad.
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setSettledSrc(src);
        }}
        src={src}
        alt={alt}
        draggable={false}
        loading="lazy"
        decoding="async"
        onLoad={() => setSettledSrc(src)}
        onError={() => setSettledSrc(src)}
        className={`img-reveal relative h-full w-full ${
          settled ? 'img-reveal-done' : ''
        } ${className}`}
      />
    </span>
  );
}

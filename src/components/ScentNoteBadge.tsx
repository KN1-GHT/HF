import type { ScentNote } from '../types/fragrance';

interface ScentNoteBadgeProps {
  note: ScentNote;
  compact?: boolean;
}

function NoteArtwork({ kind, accent }: { kind: ScentNote['kind']; accent: string }) {
  switch (kind) {
    case 'citrus':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <circle cx="12" cy="12" r="8" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.5" />
          <path d="M12 4v16M4 12h16M6.5 6.5l11 11M17.5 6.5l-11 11" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 5c1.8 0 3 1.4 3 3 1.6 0 3 1.2 3 3s-1.4 3-3 3c0 1.6-1.2 3-3 3s-3-1.4-3-3c-1.6 0-3-1.2-3-3s1.4-3 3-3c0-1.6 1.2-3 3-3Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="1.4"
          />
          <circle cx="12" cy="11" r="1.8" fill={accent} />
        </svg>
      );
    case 'wood':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <rect x="6" y="4.5" width="12" height="15" rx="3" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.4" />
          <path d="M9.5 7.5c1 2.5 1 6.5 0 9M14 7c-.8 3-.8 7 0 10" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'spice':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 4l2.2 4.8L19 10l-3.6 3.5.9 5-4.3-2.4-4.3 2.4.9-5L5 10l4.8-1.2L12 4Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'resin':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 4.2c3.2 4 5.5 6.8 5.5 10.2a5.5 5.5 0 1 1-11 0C6.5 11 8.8 8.2 12 4.2Z"
            fill={accent}
            fillOpacity="0.25"
            stroke={accent}
            strokeWidth="1.45"
          />
        </svg>
      );
    case 'marine':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M4 10c2.2-1.8 4.4-1.8 6.6 0 2.2 1.8 4.4 1.8 6.6 0 1-.8 2-1.2 2.8-1.2M4 15c2.2-1.8 4.4-1.8 6.6 0 2.2 1.8 4.4 1.8 6.6 0 1-.8 2-1.2 2.8-1.2"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'fruit':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <circle cx="12" cy="13.5" r="6" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.45" />
          <path d="M12 7.5c0-2 1.5-3.3 3.5-3.5-.3 2-1.5 3.3-3.5 3.5Z" fill={accent} />
        </svg>
      );
    case 'herb':
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 19V7M12 14c-3.2 0-5.2-1.8-5.5-5 3.2.2 5 1.8 5.5 5ZM12 11.5c3.2 0 5.2-1.8 5.5-5-3.2.2-5 1.8-5.5 5Z"
            fill={accent}
            fillOpacity="0.2"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function ScentNoteBadge({ note, compact = false }: ScentNoteBadgeProps) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div
        className={`flex items-center justify-center rounded-full border border-black/5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-transform duration-300 group-hover:scale-105 ${
          compact ? 'h-8 w-8' : 'h-9 w-9'
        }`}
        style={{ backgroundColor: note.color }}
        title={note.name}
      >
        <NoteArtwork kind={note.kind} accent={note.accent} />
      </div>
      <span className="max-w-[54px] truncate text-[9px] font-medium tracking-wide text-[#5B544B]">
        {note.name}
      </span>
    </div>
  );
}


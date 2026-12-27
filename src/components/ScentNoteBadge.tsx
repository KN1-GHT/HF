import { motion } from 'framer-motion';
import { useState, type MouseEvent } from 'react';
import { findNoteImage } from '../data/noteImages';
import type { ScentNote } from '../types/fragrance';

/** Photo of the ingredient, or a drawn icon when there is no photo of it. */
export function NotePicture({ note }: { note: ScentNote }) {
  const image = findNoteImage(note.name);
  if (!image) return <NoteArtwork kind={note.kind} />;
  return (
    <img
      src={image.src}
      alt=""
      width={200}
      height={200}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-contain"
    />
  );
}

function NoteArtwork({ kind }: { kind: ScentNote['kind'] }) {
  switch (kind) {
    case 'citrus':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 4v16M4 12h16M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 5c1.8 0 3 1.4 3 3 1.6 0 3 1.2 3 3s-1.4 3-3 3c0 1.6-1.2 3-3 3s-3-1.4-3-3c-1.6 0-3-1.2-3-3s1.4-3 3-3c0-1.6 1.2-3 3-3Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="12" cy="11" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'wood':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <rect x="6" y="4.5" width="12" height="15" rx="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M9.5 7.5c1 2.5 1 6.5 0 9M14 7c-.8 3-.8 7 0 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'spice':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 4l2.2 4.8L19 10l-3.6 3.5.9 5-4.3-2.4-4.3 2.4.9-5L5 10l4.8-1.2L12 4Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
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
            fill="currentColor"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="1.45"
          />
        </svg>
      );
    case 'marine':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M4 10c2.2-1.8 4.4-1.8 6.6 0 2.2 1.8 4.4 1.8 6.6 0 1-.8 2-1.2 2.8-1.2M4 15c2.2-1.8 4.4-1.8 6.6 0 2.2 1.8 4.4 1.8 6.6 0 1-.8 2-1.2 2.8-1.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'fruit':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <circle cx="12" cy="13.5" r="6" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.45" />
          <path d="M12 7.5c0-2 1.5-3.3 3.5-3.5-.3 2-1.5 3.3-3.5 3.5Z" fill="currentColor" />
        </svg>
      );
    case 'herb':
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M12 19V7M12 14c-3.2 0-5.2-1.8-5.5-5 3.2.2 5 1.8 5.5 5ZM12 11.5c3.2 0 5.2-1.8 5.5-5-3.2.2-5 1.8-5.5 5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

interface NoteRowProps {
  notes: ScentNote[];
  /** Makes each note a link. */
  linkFor?: (note: ScentNote) => { href: string; onOpen: () => void };
  className?: string;
}

const NOTE_BOX =
  'grid h-11 w-11 shrink-0 place-items-center';

/** How far a note lifts, by its distance from the hovered one. */
const LIFT = [-7, -3.5, -1.5];

/** Row of scent notes. Hovering one names and lifts it, and lifts its neighbours a little less. */
export function NoteRow({
  notes,
  linkFor,
  className = '',
}: NoteRowProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const liftFor = (idx: number) =>
    hovered === null ? 0 : (LIFT[Math.abs(idx - hovered)] ?? 0);

  return (
    <ul
      className={`flex gap-3 max-[360px]:gap-1 ${className}`}
      onPointerLeave={() => setHovered(null)}
    >
      {notes.map((note, idx) => {
        const link = linkFor?.(note);
        const content = (
          <>
            <NotePicture note={note} />
            <span className="sr-only">{note.name}</span>
          </>
        );
        return (
          <motion.li
            key={note.name}
            onPointerEnter={() => setHovered(idx)}
            animate={{ y: liftFor(idx) }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            className={`${NOTE_BOX} group/note relative text-ochre focus-within:z-10 ${hovered === idx ? 'z-10' : ''}`}
          >
            {link ? (
              <a
                href={link.href}
                onClick={(e: MouseEvent) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  link.onOpen();
                }}
                className="grid h-full w-full place-items-center rounded-md"
              >
                {content}
              </a>
            ) : (
              content
            )}
            {/* Follows the pointer state, not CSS hover, which touch-screen laptops may not report. */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-full left-1/2 -mt-0.5 -translate-x-1/2 rounded-md bg-night px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap text-white shadow-soft transition-opacity duration-150 group-has-[:focus-visible]/note:opacity-100 ${
                hovered === idx ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {note.name}
            </span>
          </motion.li>
        );
      })}
    </ul>
  );
}

/** One note with its name underneath. */
export function ScentNoteBadge({ note }: { note: ScentNote }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <span className="grid h-[72px] w-[72px] place-items-center text-ochre">
        <NotePicture note={note} />
      </span>
      <span className="text-xs font-medium text-muted">{note.name}</span>
    </div>
  );
}

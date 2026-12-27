import { motion } from 'framer-motion';
import { findNoteImage } from '../data/noteImages';
import { toScentNote } from '../data/scento';
import { onPlainClick } from '../hooks/useRoute';
import type { Fragrance } from '../types/fragrance';
import { NotePicture, type NoteLink } from './ScentNoteBadge';

const TIERS = [
  { id: 'top', label: 'Top notes' },
  { id: 'heart', label: 'Heart notes' },
  { id: 'base', label: 'Base notes' },
] as const;

interface NoteRowsProps {
  pyramid: Fragrance['pyramid'] | undefined;
  linkFor: (name: string) => NoteLink;
}

/** The three tiers as rows of note pills. Each pill is a link, and lifts like the notes on a card. */
export function NoteRows({ pyramid, linkFor }: NoteRowsProps) {
  if (!pyramid) {
    return (
      <div role="status" className="space-y-5 motion-safe:animate-pulse">
        <span className="sr-only">Loading scent notes</span>
        {TIERS.map((tier) => (
          <div key={tier.id} className="flex items-center gap-3">
            <div className="h-3 w-20 rounded bg-line" />
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-10 w-28 rounded-full bg-line/70" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <dl className="divide-y divide-line">
      {TIERS.map((tier) => (
        <div
          key={tier.id}
          className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[112px_1fr] sm:items-center"
        >
          <dt className="eyebrow text-ink">{tier.label}</dt>
          <dd>
            <ul className="flex flex-wrap gap-2">
              {pyramid[tier.id].map((name, idx) => {
                const link = linkFor(name);
                return (
                  <motion.li
                    key={name}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <motion.a
                      href={link.href}
                      onClick={onPlainClick(link.onOpen)}
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                      className="flex items-center gap-2 rounded-full border border-line bg-well py-1 pr-4 pl-1 text-[13px] font-medium text-ink transition-colors hover:border-sand"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-paper text-ochre">
                        <NotePicture note={toScentNote(name)} />
                      </span>
                      {name}
                    </motion.a>
                  </motion.li>
                );
              })}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function NoteCredits({ names }: { names: string[] }) {
  const credits = new Map(
    names.flatMap((name) => {
      const image = findNoteImage(name);
      return image?.credit ? [[image.src, { name, ...image.credit }] as const] : [];
    }),
  );
  if (credits.size === 0) return null;

  return (
    <details>
      <summary className="cursor-pointer hover:text-ink">Photo credits</summary>
      <ul className="mt-2 space-y-1">
        {[...credits].map(([src, credit]) => (
          <li key={src} className="break-words">
            {credit.name}:{' '}
            <a href={credit.page} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
              {credit.title}
            </a>{' '}
            by {credit.artist},{' '}
            {credit.licenseUrl ? (
              <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                {credit.license}
              </a>
            ) : (
              credit.license
            )}
            , background removed
          </li>
        ))}
      </ul>
    </details>
  );
}

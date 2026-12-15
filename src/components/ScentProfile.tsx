import { useEffect, useState } from 'react';
import { findNoteImage } from '../data/noteImages';
import { loadScentoProfile, toScentNote, type ScentoProfile } from '../data/scento';
import type { Fragrance } from '../types/fragrance';
import { ScentNoteBadge } from './ScentNoteBadge';

/** Side padding keeps each tier's notes inside the slanted edges. */
const TIERS = [
  { id: 'top', label: 'Top notes', className: 'bg-[#2A4763] px-[14%] pt-6 sm:px-[24%]' },
  { id: 'heart', label: 'Heart notes', className: 'bg-[#213A52] px-[8%] sm:px-[14%]' },
  { id: 'base', label: 'Base notes', className: 'bg-raised px-[3%] sm:px-[6%]' },
] as const;

function NotePyramid({ pyramid }: { pyramid: Fragrance['pyramid'] }) {
  return (
    <div className="mx-auto flex max-w-[620px] flex-col gap-1 [clip-path:polygon(12%_0,88%_0,100%_100%,0_100%)] sm:[clip-path:polygon(22%_0,78%_0,100%_100%,0_100%)]">
      {TIERS.map((tier) => (
        <section key={tier.id} className={`py-5 text-center ${tier.className}`}>
          <h2 className="text-[13px] font-bold text-ochre uppercase">{tier.label}</h2>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-1 gap-y-4 sm:gap-x-3">
            {pyramid[tier.id].map((name) => (
              <li key={name} className="w-[76px] sm:w-[88px]">
                <ScentNoteBadge note={toScentNote(name)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function NoteCredits({ names }: { names: string[] }) {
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

/**
 * Description and notes from Scento, or our own copy when Scento has none.
 * Give it a key per fragrance so its state starts fresh for each one.
 */
export function ScentProfile({ fragrance }: { fragrance: Fragrance }) {
  // undefined while loading, null when falling back to our own copy.
  const [profile, setProfile] = useState<ScentoProfile | null | undefined>();

  useEffect(() => {
    let current = true;
    void loadScentoProfile(fragrance).then((result) => {
      if (current) setProfile(result);
    });
    return () => {
      current = false;
    };
  }, [fragrance]);

  if (profile === undefined) {
    return (
      <div role="status" className="mt-6 space-y-3 motion-safe:animate-pulse">
        <span className="sr-only">Loading scent notes</span>
        <div className="h-3.5 w-full rounded bg-line" />
        <div className="h-3.5 w-4/5 rounded bg-line" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex gap-4 pt-6">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-[72px] w-[72px] rounded-full bg-line" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  const pyramid = profile?.pyramid ?? fragrance.pyramid;

  return (
    <>
      <p className="mt-6 max-w-prose text-[15px] leading-relaxed text-muted">
        {profile?.description ?? fragrance.description}
      </p>

      <div className="mt-8 border-t border-line pt-8">
        <NotePyramid pyramid={pyramid} />
      </div>

      <div className="mt-8 space-y-2 text-xs text-faint">
        {profile && (
          <p>
            Notes from{' '}
            <a
              href={profile.pageUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-ink"
            >
              Scento
            </a>
          </p>
        )}
        <NoteCredits names={[...pyramid.top, ...pyramid.heart, ...pyramid.base]} />
      </div>
    </>
  );
}

import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FAMILY_WEAR, SEASONS, TIMES, labelOf, type BagChoice } from '../data/catalogDetails';
import { FAMILY_DETAILS, familySectionId } from '../data/families';
import { FRAGRANCE_FAMILIES, FULL_CATALOG } from '../data/fragrances';
import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { ChevronOpen } from './fx/ChevronOpen';
import { SmartImage } from './fx/SmartImage';
import { TextReveal } from './fx/TextReveal';
import { PageHero, PRIMARY_BUTTON, SECONDARY_BUTTON } from './PageHero';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { NoteRow } from './ScentNoteBadge';
import { OCCASION_ICONS, WEAR_ICONS } from './wearIcons';

interface FamiliesPageProps {
  /** Where to open the page. A new object scrolls again, even to the same section. */
  target: { section?: string };
  onGoHome: () => void;
  onOpenGuide: () => void;
  onOpenQuiz: () => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToBag: (fragrance: Fragrance, choice?: BagChoice) => boolean;
  onOpenProduct: (fragrance: Fragrance) => void;
  onOpenFamily: (family: FragranceFamilyId) => void;
}

const PHOTO_POSITION = { left: 'object-left', right: 'object-right' };
const titleOf = (id: FragranceFamilyId) =>
  FRAGRANCE_FAMILIES.find((family) => family.id === id)?.title ?? id;

/** Five dots, filled up to the family's strength. */
function Intensity({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((dot) => (
        <span
          key={dot}
          className={`h-2 w-2 rounded-full ${dot <= value ? 'bg-ochre' : 'bg-ink/15'}`}
        />
      ))}
    </span>
  );
}

/** Icon tiles that look like the shop's "When to wear" filter. */
function IconTiles({ items }: { items: { label: string; icon: LucideIcon }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-4">
      {items.map(({ label, icon: Icon }) => (
        <li
          key={label}
          className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-paper px-1.5 py-3 text-center text-[12px] leading-tight font-semibold"
        >
          <Icon className="h-[18px] w-[18px] shrink-0 text-ochre" strokeWidth={1.5} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

/** When a family is at its best, as the shop's filters have it. */
const wearTilesOf = (id: FragranceFamilyId) =>
  [...FAMILY_WEAR[id].seasons, ...FAMILY_WEAR[id].times].map((wear) => ({
    label: labelOf([...SEASONS, ...TIMES], wear),
    icon: WEAR_ICONS[wear],
  }));

export function FamiliesPage({
  target,
  onGoHome,
  onOpenGuide,
  onOpenQuiz,
  wishlist,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onOpenFamily,
}: FamiliesPageProps) {
  const [jumpTo, setJumpTo] = useState<FragranceFamilyId | null>(null);

  useEffect(() => {
    if (target.section) {
      document.getElementById(target.section)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, [target]);

  const jump = (id: FragranceFamilyId) => {
    setJumpTo(id);
    document.getElementById(familySectionId(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PageHero
        title="Fragrance families"
        eyebrow="Botanical study"
        intro="Every perfume belongs to a family: a group of scents built from the same kind of ingredients. Knowing which families you love is the quickest way to find your next bottle, and to know what to try when you want something new."
        onGoHome={onGoHome}
      >
        <nav aria-label="Families on this page" className="mt-8">
          <ul className="flex flex-wrap gap-2.5">
            {FRAGRANCE_FAMILIES.map((family) => (
              <li key={family.id}>
                <button
                  type="button"
                  onClick={() => jump(family.id)}
                  aria-current={jumpTo === family.id ? 'true' : undefined}
                  className="h-10 rounded-full border border-line bg-well px-5 text-[13px] font-semibold text-ink transition-colors hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-ivory"
                >
                  {family.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <section aria-labelledby="wheel-heading" className="bg-coal py-14 lg:py-20">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-sand">At a glance</p>
            <h2 id="wheel-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['From fresh to rich']} />
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              Families run from the lightest and brightest to the deepest and longest-lasting.
              Neighbours on this scale blend easily, so if you love one, try the next one along.
            </p>
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[...FRAGRANCE_FAMILIES]
              .sort((a, b) => FAMILY_DETAILS[a.id].intensity - FAMILY_DETAILS[b.id].intensity)
              .map((family, idx) => (
                <li key={family.id} className="h-full">
                  <Reveal delay={0.06 * idx} className="h-full">
                    <button
                      type="button"
                      onClick={() => jump(family.id)}
                      className="group flex h-full w-full flex-col rounded-xl border border-white/10 bg-raised p-5 text-left transition-colors hover:border-sand/60"
                    >
                      <span className="text-xs font-medium text-sand">0{idx + 1}</span>
                      <span className="mt-1 font-display text-2xl text-white">{family.title}</span>
                      <span className="mt-1.5 text-[13px] font-medium whitespace-normal text-muted">
                        {FAMILY_DETAILS[family.id].mood}
                      </span>
                      <span className="on-dark mt-auto pt-5">
                        <Intensity value={FAMILY_DETAILS[family.id].intensity} />
                      </span>
                    </button>
                  </Reveal>
                </li>
              ))}
          </ol>
        </div>
      </section>

      {FRAGRANCE_FAMILIES.map((family, idx) => {
        const details = FAMILY_DETAILS[family.id];
        const perfumes = FULL_CATALOG.filter((fragrance) => fragrance.family === family.id);
        const tint = idx % 2 === 0 ? 'bg-ivory' : 'bg-blush';
        return (
          <section
            key={family.id}
            id={familySectionId(family.id)}
            aria-labelledby={`family-${family.id}-heading`}
            className={`on-light scroll-mt-24 py-14 text-ink lg:py-20 ${tint}`}
          >
            <div className="page-shell">
              <div
                className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${
                  idx % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
                }`}
              >
                <Reveal>
                  <div className="aspect-[4/3] overflow-hidden rounded-[26px] shadow-soft lg:aspect-[5/4]">
                    <SmartImage
                      src={family.image}
                      alt={`${family.title} ingredients`}
                      className={`object-cover ${
                        family.imagePosition ? PHOTO_POSITION[family.imagePosition] : ''
                      }`}
                    />
                  </div>
                </Reveal>
                <div>
                  <p className="eyebrow text-ochre">{details.mood}</p>
                  <h2
                    id={`family-${family.id}-heading`}
                    className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]"
                  >
                    {family.title}
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed font-medium">{family.description}</p>
                  <p className="mt-3 text-[14px] leading-[1.75] text-muted">{details.character}</p>
                  <NoteRow notes={family.notes} className="mt-6 flex-wrap" />
                  <dl className="mt-7 grid gap-x-8 gap-y-4 border-t border-line pt-6 text-[13px] sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-ochre">Strength</dt>
                      <dd className="mt-1.5">
                        <Intensity value={details.intensity} />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ochre">Layers well with</dt>
                      <dd className="mt-1 flex flex-wrap gap-x-2 font-medium">
                        {details.pairsWith.map((id, i) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => jump(id)}
                            className="underline decoration-ochre/50 underline-offset-4 hover:text-ochre"
                          >
                            {titleOf(id)}
                            {i < details.pairsWith.length - 1 && ','}
                          </button>
                        ))}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-semibold text-ochre">Best in</dt>
                      <dd className="mt-2">
                        <IconTiles items={wearTilesOf(family.id)} />
                        <p className="mt-2 font-medium text-muted">{details.seasons}</p>
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-semibold text-ochre">Wear it for</dt>
                      <dd className="mt-2">
                        <IconTiles
                          items={details.occasions.map(({ kind, label }) => ({
                            label,
                            icon: OCCASION_ICONS[kind],
                          }))}
                        />
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-6 rounded-xl border border-line bg-well p-4 text-[13px] leading-relaxed font-medium">
                    <span className="font-bold text-ochre">How to wear it. </span>
                    {details.tip}
                  </p>
                </div>
              </div>

              {perfumes.length > 0 && (
                <div className="mt-12">
                  <h3 className="font-display text-2xl">
                    {family.title} perfumes in our shop
                  </h3>
                  <ul className="mt-5 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
                    {perfumes.slice(0, 4).map((fragrance) => (
                      <li key={fragrance.id}>
                        <ProductCard
                          fragrance={fragrance}
                          isWishlisted={wishlist.includes(fragrance.id)}
                          onToggleWishlist={onToggleWishlist}
                          onAddToBag={onAddToBag}
                          onOpenProduct={onOpenProduct}
                          onOpenFamily={onOpenFamily}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section className="on-light bg-linen py-14 text-center text-ink lg:py-20">
        <div className="page-shell">
          <h2 className="font-display text-[34px] leading-[1.1] sm:text-[42px]">
            Not sure where you belong?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
            Answer a few short questions and we will suggest perfumes to match, or read our
            guide to learn how notes, strengths and families fit together.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onOpenQuiz} className={PRIMARY_BUTTON}>
              Take the scent quiz
              <ChevronOpen />
            </button>
            <button type="button" onClick={onOpenGuide} className={SECONDARY_BUTTON}>
              Read the fragrance guide
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

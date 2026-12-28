import { FlaskRound } from 'lucide-react';
import { useState } from 'react';
import { FRAGRANCE_FAMILIES } from '../data/fragrances';
import { pagePath } from '../hooks/useRoute';
import type { FragranceFamilyId } from '../types/fragrance';
import { ArrowButtons } from './fx/ArrowButtons';
import { ChevronOpen } from './fx/ChevronOpen';
import { SmartImage } from './fx/SmartImage';
import { TextReveal } from './fx/TextReveal';
import { NoteRow } from './ScentNoteBadge';

interface FragranceFamilySpotlightProps {
  onExploreFamily: (family: FragranceFamilyId) => void;
  onOpenFamilies: () => void;
}

const SLIDE_WIDTH = 'min(885px, calc(100vw - 40px))';
const SLIDE_GAP = 30;

const PHOTO_POSITION = { left: 'object-left', right: 'object-right' };

export function FragranceFamilySpotlight({
  onExploreFamily,
  onOpenFamilies,
}: FragranceFamilySpotlightProps) {
  // Opens on the second slide so a neighbour shows on both sides.
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <section id="fragrance-family" className="on-light overflow-x-clip bg-blush py-12">
      <div className="page-shell flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[15px] font-medium text-muted">
            <FlaskRound className="h-4 w-4" aria-hidden="true" />
            Botanical study
          </p>
          <h2 className="mt-1.5 font-display text-[34px] leading-[1.1] text-ink sm:text-[42px]">
            <TextReveal lines={['Fragrance families']} />
          </h2>
          <a
            href={pagePath('families')}
            onClick={(e) => {
              e.preventDefault();
              onOpenFamilies();
            }}
            className="tap-area mt-2 inline-block text-[13px] font-semibold text-ink underline underline-offset-4 hover:text-ochre"
          >
            Learn about every family
          </a>
        </div>
        <ArrowButtons
          label="fragrance family"
          canPrev={activeIndex > 0}
          canNext={activeIndex < FRAGRANCE_FAMILIES.length - 1}
          onPrev={() => setActiveIndex((idx) => Math.max(0, idx - 1))}
          onNext={() =>
            setActiveIndex((idx) => Math.min(FRAGRANCE_FAMILIES.length - 1, idx + 1))
          }
        />
      </div>

      <div
        className="mt-8 flex transition-transform duration-700 ease-out-soft motion-reduce:transition-none"
        style={{
          gap: SLIDE_GAP,
          transform: `translateX(calc(50% - ${activeIndex + 0.5} * ${SLIDE_WIDTH} - ${
            activeIndex * SLIDE_GAP
          }px))`,
        }}
      >
        {FRAGRANCE_FAMILIES.map((family, idx) => {
          const isActive = idx === activeIndex;
          return (
            // Faded as one group, so the card never shows the photo through it.
            <article
              key={family.id}
              inert={!isActive}
              className={`isolate flex shrink-0 flex-col-reverse items-center justify-end transition-opacity duration-700 md:flex-row md:justify-start ${
                isActive ? 'opacity-100' : 'opacity-30'
              }`}
              style={{ width: SLIDE_WIDTH }}
            >
              <div className="on-light relative z-10 -mt-10 w-[calc(100%-32px)] rounded-[26px] bg-well p-6 shadow-card md:mt-0 md:-mr-[15px] md:flex md:min-h-[331px] md:w-[450px] md:shrink-0 md:flex-col md:justify-center md:rounded-r-none md:shadow-none">
                <h3 className="font-display text-[30px] leading-tight text-ink">
                  {family.title} profile
                </h3>
                <p className="mt-2.5 text-[13px] leading-[17px] font-medium text-ink">
                  {family.description}
                </p>
                <NoteRow notes={family.notes} className="mt-5 flex-wrap max-sm:gap-2.5 max-sm:[&>li]:h-9 max-sm:[&>li]:w-9" />
                <button
                  type="button"
                  onClick={() => onExploreFamily(family.id)}
                  className="cta mt-[18px] inline-flex h-[39px] items-center gap-2 self-start rounded-md bg-action px-5 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover md:px-[26px]"
                >
                  Explore {family.title} family
                  <ChevronOpen />
                </button>
              </div>
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[26px] md:aspect-auto md:h-[442px] md:w-auto md:min-w-0 md:flex-1 md:rounded-l-none">
                <SmartImage
                  src={family.image}
                  alt={`${family.title} ingredients`}
                  className={`object-cover ${
                    family.imagePosition ? PHOTO_POSITION[family.imagePosition] : ''
                  }`}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

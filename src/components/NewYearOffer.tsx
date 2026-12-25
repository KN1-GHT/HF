import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatNpr } from '../data/fragrances';
import { NEW_YEAR_SET } from '../data/sets';
import { leftOf, useLowStock } from '../hooks/useStock';
import { SmartImage } from './fx/SmartImage';
import { TextReveal } from './fx/TextReveal';

const { image, picks, priceNpr, scents, sizeId, sizeLabel } = NEW_YEAR_SET;

const ROUND_BUTTON =
  'grid h-9 w-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-sand hover:text-sand disabled:opacity-25 disabled:hover:border-line disabled:hover:text-ink';

interface NewYearOfferProps {
  /** False when it could not be added. */
  onAddSet: (scentIds: string[]) => boolean;
}

/** The New Year set: choose five scents, in any mix, for one price. */
export function NewYearOffer({ onAddSet }: NewYearOfferProps) {
  const [chosen, setChosen] = useState<string[]>([]);
  const stock = useLowStock();
  const remaining = picks - chosen.length;

  const removeOne = (id: string) =>
    setChosen((prev) => prev.toSpliced(prev.lastIndexOf(id), 1));

  return (
    <section id="new-year" aria-labelledby="new-year-heading" className="bg-navy-deep py-14 lg:py-20">
      <div className="page-shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="mx-auto aspect-[900/1126] w-full max-w-[460px] overflow-hidden rounded-2xl shadow-overlay">
          <SmartImage
            src={image}
            alt="New Year Sale poster: five Mykonos decants side by side, any five at a better price"
            className="object-cover"
          />
        </div>

        <div className="max-w-xl">
          <p className="eyebrow text-sand">New Year Sale</p>
          <h2
            id="new-year-heading"
            className="mt-3 font-display text-[38px] leading-[1.1] text-ink sm:text-[50px]"
          >
            <TextReveal lines={['Choose any five']} />
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Five Mykonos decants of {sizeLabel} each. Take one of every scent, or more of the ones
            you love.
          </p>

          <ul className="mt-7 divide-y divide-line border-y border-line">
            {scents.map(({ id, name, color }) => {
              const count = chosen.filter((scent) => scent === id).length;
              const left = leftOf(stock, id, sizeId);
              return (
                <li key={id} className="flex items-center gap-4 py-3">
                  <span
                    aria-hidden="true"
                    className="h-8 w-3.5 rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: color }}
                  />
                  <span className="flex-1 font-display text-xl text-ink">
                    {name}
                    {left !== Infinity && (
                      <span className="ml-3 font-sans text-xs font-semibold text-sand">
                        {left === 0 ? 'Sold out' : `Only ${left} left`}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeOne(id)}
                    disabled={count === 0}
                    aria-label={`One fewer ${name}`}
                    className={ROUND_BUTTON}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    aria-label={`${count} ${name} chosen`}
                    className="w-4 text-center font-bold text-ink tabular-nums"
                  >
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChosen((prev) => [...prev, id])}
                    disabled={remaining === 0 || count >= left}
                    aria-label={`One more ${name}`}
                    className={ROUND_BUTTON}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-5">
            <p>
              <span className="block text-[28px] font-bold text-ink">{formatNpr(priceNpr)}</span>
              <span role="status" className="text-[13px] font-medium text-muted">
                {remaining === 0 ? 'Your set is ready' : `${chosen.length} of ${picks} chosen`}
              </span>
            </p>
            <button
              type="button"
              disabled={remaining > 0}
              onClick={() => {
                if (onAddSet(chosen)) setChosen([]);
              }}
              className="h-12 rounded-md bg-sand px-8 text-[13px] font-bold text-night uppercase transition-colors hover:bg-sand-light disabled:opacity-40 disabled:hover:bg-sand max-sm:w-full"
            >
              {remaining === 0 ? 'Add set to bag' : `Choose ${remaining} more`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

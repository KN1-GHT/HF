import { ChevronDown } from 'lucide-react';
import { FAMILY_DETAILS } from '../data/families';
import { FRAGRANCE_FAMILIES, publicImage } from '../data/fragrances';
import { ChevronOpen } from './fx/ChevronOpen';
import { SmartImage } from './fx/SmartImage';
import { TextReveal } from './fx/TextReveal';
import { PageHero, PRIMARY_BUTTON, SECONDARY_BUTTON } from './PageHero';
import { Reveal } from './Reveal';

interface GuidePageProps {
  onGoHome: () => void;
  onOpenFamilies: () => void;
  onOpenQuiz: () => void;
  onShop: () => void;
}

const CHAPTERS = [
  { id: 'pyramid', label: 'Notes' },
  { id: 'strength', label: 'Strength' },
  { id: 'families', label: 'Families' },
  { id: 'wearing', label: 'Wearing' },
  { id: 'decants', label: 'Decants' },
  { id: 'care', label: 'Care' },
  { id: 'words', label: 'Words' },
];

const PYRAMID = [
  {
    name: 'Top notes',
    when: 'The first 15 minutes',
    text: 'What you smell as soon as you spray. Light, quick to fade and made to catch your attention: citrus, fresh herbs, pink pepper and fruits.',
    width: 'w-[46%]',
  },
  {
    name: 'Heart notes',
    when: 'From 20 minutes to about 4 hours',
    text: 'The character of the perfume, which appears as the top notes fade. Flowers, spices and green notes live here.',
    width: 'w-[72%]',
  },
  {
    name: 'Base notes',
    when: 'From about 2 hours to the next morning',
    text: 'The foundation that stays on your skin and clothes longest: woods, resins, vanilla, amber, musk and oud.',
    width: 'w-full',
  },
];

const STRENGTHS = [
  { name: 'Eau Fraîche', oil: '1–3%', lasts: '1 hour', note: 'A light splash, mostly water.' },
  { name: 'Eau de Cologne', oil: '2–5%', lasts: '2 hours', note: 'Bright and brief, often citrus.' },
  { name: 'Eau de Toilette', oil: '5–15%', lasts: '3–5 hours', note: 'Fresh, everyday, easy to wear.' },
  { name: 'Eau de Parfum', oil: '15–20%', lasts: '6–8 hours', note: 'The most popular strength. Fuller and richer.' },
  { name: 'Parfum / Extrait', oil: '20–40%', lasts: '8–12+ hours', note: 'The most concentrated. Sits closer, lasts longest.' },
];

const STRENGTH_BAR = ['w-[8%]', 'w-[14%]', 'w-[38%]', 'w-[60%]', 'w-full'];

const WEARING = [
  {
    title: 'Where to spray',
    text: 'Pulse points are warmest and lift the scent: the sides of the neck, behind the ears, the inner wrists and the inside of the elbows. Hold the bottle 10 to 15 cm away.',
  },
  {
    title: 'How much',
    text: 'Two to four sprays for an Eau de Parfum, one to two for an Extrait. If you can no longer smell it, others usually still can: your nose simply gets used to it.',
  },
  {
    title: 'Do not rub',
    text: 'Rubbing your wrists together warms and crushes the top notes, so the opening fades faster. Let it dry by itself.',
  },
  {
    title: 'Start with moisturised skin',
    text: 'Perfume lasts longer on skin that is not dry. An unscented lotion first, then perfume, adds hours.',
  },
  {
    title: 'Clothes and hair',
    text: 'Fabric holds scent for days, and hair carries it as you move. Spray from a distance and avoid silk, which can stain.',
  },
  {
    title: 'Layering',
    text: 'Wear a lasting base, such as a woody or amber scent, and a brighter one above it. Start with the heavier one, and keep to two at a time.',
  },
];

const BUYING = [
  {
    step: '01',
    title: 'Try on skin, not paper',
    text: 'A paper strip shows the opening. Your skin shows how it changes. Wear a sample for a full day before you decide.',
  },
  {
    step: '02',
    title: 'Live with a decant',
    text: 'Our 3 ml and 5 ml decants are poured from the original bottle into a travel atomizer. Enough for a week or two of wearing, for a fraction of the full price.',
  },
  {
    step: '03',
    title: 'Choose the full bottle',
    text: 'When you reach for the same decant every morning, you have found it. The points from every order count towards your next.',
  },
];

const CARE = [
  'Keep bottles away from sunlight and heat. A drawer or a box is better than a sunny shelf or the bathroom.',
  'Close the cap after use. Air slowly changes the top notes.',
  'Most perfumes last three to five years unopened, and a year or more once opened. Citrus scents age fastest.',
  'If a perfume smells sharp or sour, or has changed colour a great deal, it has turned.',
];

const GLOSSARY = [
  { word: 'Accord', meaning: 'Several notes blended to make one new impression, like a chord in music.' },
  { word: 'Dry down', meaning: 'How a perfume smells after an hour or more, once the base notes take over.' },
  { word: 'Longevity', meaning: 'How long a perfume lasts on your skin.' },
  { word: 'Sillage', meaning: 'Said "see-yahj". The trail of scent you leave as you move through a room.' },
  { word: 'Projection', meaning: 'How far the scent reaches from your skin while you stand still.' },
  { word: 'Oud', meaning: 'A dark, precious resin from agarwood. Rich, smoky and long-lasting.' },
  { word: 'Musk', meaning: 'Soft, skin-like base notes, today made in the laboratory. They make other notes last.' },
  { word: 'Fougère', meaning: 'A classic family built on lavender, oakmoss and coumarin, behind many fresh scents for men.' },
  { word: 'Chypre', meaning: 'A family built on bergamot, oakmoss and woods: elegant, mossy and dry.' },
  { word: 'Gourmand', meaning: 'Scents of things to eat: vanilla, caramel, coffee, chocolate, almond.' },
  { word: 'Niche', meaning: 'Perfumes from smaller houses that focus on fragrance alone, usually in limited numbers.' },
  { word: 'Decant', meaning: 'A small amount of a perfume moved from its original bottle into a travel atomizer.' },
];

export function GuidePage({ onGoHome, onOpenFamilies, onOpenQuiz, onShop }: GuidePageProps) {
  const goTo = (id: string) =>
    document.getElementById(`guide-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <PageHero
        title="Fragrance guide"
        eyebrow="Learn to read a perfume"
        intro="Everything you need to choose, wear and keep a fragrance well: how a scent unfolds on your skin, what the strengths on the label mean, how to find your families and how to make a bottle last."
        onGoHome={onGoHome}
        aside={
          <div className="aspect-[4/3] overflow-hidden rounded-[26px] shadow-soft">
            <SmartImage src={publicImage('browsing_shop.webp')} alt="Perfume bottles on a shelf" className="object-cover" />
          </div>
        }
      >
        <nav aria-label="Chapters" className="mt-8">
          <ol className="flex flex-wrap gap-2.5">
            {CHAPTERS.map(({ id, label }, idx) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => goTo(id)}
                  className="h-10 rounded-full border border-line bg-well px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink"
                >
                  <span className="mr-1.5 text-ochre">{idx + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </PageHero>

      {/* 1. The pyramid */}
      <section id="guide-pyramid" aria-labelledby="pyramid-heading" className="scroll-mt-24 bg-navy py-14 lg:py-20">
        <div className="page-shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-sand">Chapter 1</p>
            <h2 id="pyramid-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['The scent pyramid']} />
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              A perfume is not one smell but a story told in three parts. Lighter ingredients
              rise and fade first, heavier ones stay. That is why a scent smells different in
              the shop, at lunch and in the evening. Every perfume page in our shop lists its
              notes in these three layers.
            </p>
          </div>
          <ol className="space-y-3">
            {PYRAMID.map((layer, idx) => (
              <li key={layer.name} className="flex justify-center">
                <Reveal delay={0.08 * idx} className={`${layer.width} min-w-[260px]`}>
                  <div className="rounded-xl border border-white/10 bg-raised p-5 text-center">
                    <p className="text-xs font-medium text-sand uppercase">{layer.when}</p>
                    <h3 className="mt-1 font-display text-2xl text-white">{layer.name}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-muted">{layer.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2. Strength */}
      <section id="guide-strength" aria-labelledby="strength-heading" className="on-light scroll-mt-24 bg-ivory py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-ochre">Chapter 2</p>
            <h2 id="strength-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              What the label tells you
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              The words after a perfume&rsquo;s name give its strength: how much perfume oil it
              holds. More oil lasts longer and usually sits closer to the skin. The same scent
              can smell quite different as an Eau de Toilette and as an Extrait.
            </p>
          </div>
          <div className="relative mt-8 overflow-x-auto rounded-2xl border border-line/70 bg-paper shadow-soft">
            <table className="w-full text-left sm:min-w-[620px] text-[13.5px]">
              <thead>
                <tr className="border-b border-line text-[12px] text-ochre">
                  <th scope="col" className="px-5 py-3.5 font-semibold max-sm:px-3">Strength</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold max-sm:px-3">Perfume oil</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold max-sm:px-3">Lasts about</th>
                  <th scope="col" className="w-[30%] px-5 py-3.5 font-semibold max-sm:hidden">
                    <span className="sr-only">Relative strength</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {STRENGTHS.map((row, idx) => (
                  <tr key={row.name}>
                    <th scope="row" className="px-5 py-4 align-top font-semibold max-sm:px-3">
                      {row.name}
                      <span className="mt-0.5 block text-[12.5px] font-medium text-muted">{row.note}</span>
                    </th>
                    <td className="px-5 py-4 align-top font-medium max-sm:px-3">{row.oil}</td>
                    <td className="px-5 py-4 align-top font-medium max-sm:px-3">{row.lasts}</td>
                    <td className="px-5 py-4 align-middle max-sm:hidden">
                      <span aria-hidden="true" className="block h-1.5 rounded-full bg-line">
                        <span className={`block h-full rounded-full bg-ochre ${STRENGTH_BAR[idx]}`} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[12.5px] font-medium text-muted">
            Your skin, the weather and the ingredients all change these times. Citrus fades
            fastest; woods, amber and oud last longest.
          </p>
        </div>
      </section>

      {/* 3. Families */}
      <section id="guide-families" aria-labelledby="families-heading" className="on-light scroll-mt-24 bg-blush py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-ochre">Chapter 3</p>
              <h2 id="families-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
                Find your families
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">
                Perfumes built from similar ingredients belong to the same family. Most people
                love two or three. Notice which families your favourite scents share, and you
                will know what to try next.
              </p>
            </div>
            <button type="button" onClick={onOpenFamilies} className={PRIMARY_BUTTON}>
              Explore every family
              <ChevronOpen />
            </button>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FRAGRANCE_FAMILIES.map((family, idx) => (
              <li key={family.id}>
                <Reveal delay={0.05 * idx} className="h-full">
                  <button
                    type="button"
                    onClick={onOpenFamilies}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-xl bg-well text-left shadow-soft transition-shadow hover:shadow-card"
                  >
                    <span className="block aspect-[4/3] w-full overflow-hidden">
                      <SmartImage src={family.image} alt="" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    </span>
                    <span className="block p-4">
                      <span className="block font-display text-2xl">{family.title}</span>
                      <span className="mt-1 block text-[12.5px] font-medium whitespace-normal text-muted">
                        {FAMILY_DETAILS[family.id].mood}
                      </span>
                    </span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Wearing */}
      <section id="guide-wearing" aria-labelledby="wearing-heading" className="scroll-mt-24 bg-navy py-14 lg:py-20">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-sand">Chapter 4</p>
            <h2 id="wearing-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              <TextReveal lines={['How to wear it']} />
            </h2>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WEARING.map(({ title, text }, idx) => (
              <li key={title}>
                <Reveal delay={0.05 * idx} className="h-full">
                  <div className="h-full rounded-xl border border-white/10 bg-raised p-6">
                    <h3 className="font-display text-2xl text-white">{title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed font-medium text-muted">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Decants and buying */}
      <section id="guide-decants" aria-labelledby="decants-heading" className="on-light scroll-mt-24 bg-linen py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-ochre">Chapter 5</p>
            <h2 id="decants-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              Try before you commit
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              A full bottle is an investment. This is how our customers find theirs without
              regret.
            </p>
          </div>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {BUYING.map(({ step, title, text }) => (
              <li key={step} className="border-t border-ochre pt-5">
                <p className="font-display text-4xl text-ochre">{step}</p>
                <h3 className="mt-2 font-display text-2xl">{title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed font-medium text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={onShop} className={PRIMARY_BUTTON}>
              Shop decants and bottles
              <ChevronOpen />
            </button>
            <button type="button" onClick={onOpenQuiz} className={SECONDARY_BUTTON}>
              Take the scent quiz
            </button>
          </div>
        </div>
      </section>

      {/* 6. Care */}
      <section id="guide-care" aria-labelledby="care-heading" className="on-light scroll-mt-24 bg-ivory py-14 text-ink lg:py-20">
        <div className="page-shell grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-ochre">Chapter 6</p>
            <h2 id="care-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              Keeping a bottle well
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              Light, heat and air are what age a perfume. Kathmandu summers and steamy bathrooms
              are hard on a bottle, so a little care keeps it smelling as it should.
            </p>
          </div>
          <ul className="space-y-3">
            {CARE.map((text) => (
              <li key={text} className="flex gap-3 rounded-xl border border-line/70 bg-paper p-4 text-[13.5px] leading-relaxed font-medium">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ochre" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Glossary */}
      <section id="guide-words" aria-labelledby="words-heading" className="on-light scroll-mt-24 bg-blush py-14 text-ink lg:py-20">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-ochre">Chapter 7</p>
            <h2 id="words-heading" className="mt-2 font-display text-[34px] leading-[1.1] sm:text-[42px]">
              Words perfumers use
            </h2>
          </div>
          <ul className="mt-8 grid items-start gap-3 md:grid-cols-2">
            {GLOSSARY.map(({ word, meaning }) => (
              <li key={word}>
              <details className="group rounded-xl bg-well shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <h3 className="font-display text-xl">{word}</h3>
                  <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-4 text-[13.5px] leading-relaxed font-medium text-muted">{meaning}</p>
              </details>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

# Scent library

What 1,489 perfumes from over 160 houses are made of, how they smell and what they bring to mind. The website
uses it to choose the two rows of picks on each perfume page.

| File | What it is |
| --- | --- |
| `perfumes.json` | The library, one perfume a line. Made by `npm run scents`; don't edit it by hand |
| `scento-perfumes.jsonl` | The source: 1,479 perfumes as published. Eight are perfumes the shop sells, listed once |
| `scento-materials.csv` | 420 notes and raw materials: what each smells like and whether it is natural |

In `perfumes.json`, `smells` comes from the source. It is estimated from the notes for the shop's
perfumes that the source does not have. `feelsLike` and `mood` are written by hand for the shop's perfumes
(`src/data/feelings.ts`) and worked out from the notes for the rest.

## How the picks are made

`npm run build` runs `npm run scents`, which compares the shop's perfumes and saves the
finished picks to `src/data/recommendations.json`. The website only loads that small file. It
never loads this folder, and neither does the server.

- **Similar notes:** shared ingredients, then family, season and gender. The library shows
  which ingredients are rare, and those count for more.
- **Similar feeling:** what both perfumes bring to mind, then smell words learned from the library.

A new perfume in `src/data/fragrances.ts` is included on the next build. To describe how it
feels, add it to `IMPRESSIONS` in `src/data/feelings.ts`; without that, its notes decide.

## Credit

`scento-perfumes.jsonl` and `scento-materials.csv`: Scento,
[scento.com/perfume-database](https://www.scento.com/perfume-database), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downloaded on 28 December 2026 from
[Scento's own dataset](https://huggingface.co/datasets/scento/perfume-database) (snapshot of
29 October 2026). `perfumes.json` adapts it: some columns were dropped, and feelings and moods added.

To update, download the dataset again rather than copying from Scento's API, whose
[terms](https://www.scento.com/terms-of-service#perfume-api) forbid copying it wholesale to
build a competing catalogue. Don't add data from Parfumo (withdrawn at its request) or from the
Fragrantica, Aromo and FragDB datasets (their licences forbid commercial use).

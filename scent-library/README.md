# Scent library

What 262 perfumes are made of, how they smell and what they bring to mind. The website
uses it to choose the two rows of picks on each perfume page.

| File | What it is |
| --- | --- |
| `perfumes.json` | The library, one perfume a line. Made by `npm run scents`; don't edit it by hand |
| `scento-perfume-notes.csv` | The source for 244 of the perfumes. The other 18 are the shop's own |

In `perfumes.json`, `smells` comes from the source for its perfumes and is estimated from the
notes for the shop's own. `feelsLike` and `mood` are written by hand for the shop's perfumes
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

`scento-perfume-notes.csv`: Scento Team (2026), Scento perfume notes dataset,
[scento.com](https://www.scento.com/developers/perfume-api), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downloaded from
[data.gouv.fr](https://www.data.gouv.fr/datasets/scento-perfume-notes-dataset-244-designer-and-niche-perfumes-with-notes-scent-families-and-seasons)
on 28 December 2026. `perfumes.json` adapts it: columns were dropped, and feelings and moods added.

Don't add perfumes by copying the rest of Scento's API: its
[terms](https://www.scento.com/terms-of-service#perfume-api) forbid copying it wholesale to
build a competing catalogue. Parfumo and FragDB data can't be used here either: Parfumo had its
data withdrawn, and FragDB forbids commercial use.

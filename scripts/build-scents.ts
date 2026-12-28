/**
 * Builds the scent library (scent-library/perfumes.json) and works out the picks shown on
 * each perfume page (src/data/recommendations.json). Runs with every build, so new perfumes
 * are always included and the site never has to compare anything itself.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

type Matching = typeof import('../src/data/scentMatching.ts');

const SOURCE = 'scent-library/scento-perfumes.jsonl';
const LIBRARY = 'scent-library/perfumes.json';
const PICKS = 'src/data/recommendations.json';

interface SourceRow {
  id: string;
  name: string;
  house: string;
  year: number | null;
  perfumers: string[];
  concentration: string;
  character: string[];
  seasons: string[];
  times_of_day: string[];
  top_notes: string[];
  heart_notes: string[];
  base_notes: string[];
  notes: string[];
  description: string;
}

const readSource = () =>
  readFileSync(SOURCE, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const row = JSON.parse(line) as SourceRow;
      const placed = new Set([...row.top_notes, ...row.heart_notes, ...row.base_notes]);
      const other = row.notes.filter((note) => !placed.has(note));
      return {
        id: row.id,
        name: row.name,
        house: row.house,
        notes: {
          top: row.top_notes,
          heart: row.heart_notes,
          base: row.base_notes,
          ...(other.length > 0 && { other }),
        },
        smells: row.character,
        description: row.description,
        ...(row.year && { year: row.year }),
        ...(row.perfumers.length > 0 && { perfumers: row.perfumers }),
        ...(row.concentration && { concentration: row.concentration }),
        seasons: row.seasons,
        timesOfDay: row.times_of_day,
      };
    });

/** Leaves an unchanged file alone, whatever its line endings. */
function save(path: string, content: string) {
  if (existsSync(path) && readFileSync(path, 'utf8').replaceAll('\r\n', '\n') === content) return;
  writeFileSync(path, content);
  console.log(`Updated ${path}.`);
}

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
});
try {
  const { matchScents } = (await vite.ssrLoadModule('/src/data/scentMatching.ts')) as Matching;
  const { picks, library } = matchScents(readSource());
  // One perfume a line: easy to search and to compare in git.
  save(LIBRARY, `[\n${library.map((perfume) => `  ${JSON.stringify(perfume)}`).join(',\n')}\n]\n`);
  const lines = Object.entries(picks).map(([id, pick]) => `  ${JSON.stringify(id)}: ${JSON.stringify(pick)}`);
  save(PICKS, `{\n${lines.join(',\n')}\n}\n`);
  console.log(`Scents: ${library.length} perfumes in the library, picks for ${lines.length}.`);
} finally {
  await vite.close();
}

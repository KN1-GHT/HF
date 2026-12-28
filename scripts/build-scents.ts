/**
 * Builds the scent library (scent-library/perfumes.json) and works out the picks shown on
 * each perfume page (src/data/recommendations.json). Runs with every build, so new perfumes
 * are always included and the site never has to compare anything itself.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

type Matching = typeof import('../src/data/scentMatching.ts');

const SOURCE = 'scent-library/scento-perfume-notes.csv';
const LIBRARY = 'scent-library/perfumes.json';
const PICKS = 'src/data/recommendations.json';

const cellsOf = (line: string) =>
  [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(
    ([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain,
  );

function readSource() {
  const [header, ...lines] = readFileSync(SOURCE, 'utf8').trim().split(/\r?\n/);
  const columns = cellsOf(header);
  return lines.map((line) => {
    const cells = cellsOf(line);
    if (cells.length !== columns.length) throw new Error(`${SOURCE}: cannot read "${line}"`);
    const cell = (name: string) => cells[columns.indexOf(name)];
    const list = (name: string) => cell(name).split(';').map((item) => item.trim()).filter(Boolean);
    return {
      id: cell('slug'),
      name: cell('name'),
      house: cell('house'),
      notes: { top: list('top_notes'), heart: list('heart_notes'), base: list('base_notes') },
      smells: list('character_words'),
    };
  });
}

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

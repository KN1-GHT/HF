/**
 * Copies perfume names, sizes and prices from the website into the server, which
 * prices orders from its own copy. With --check, only reports whether the copy
 * is up to date.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const TARGET = 'server/src/catalogue.json';

type Catalogue = typeof import('../src/data/catalogDetails.ts');
type Fragrances = typeof import('../src/data/fragrances.ts');

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
});
try {
  const { ATOMIZERS, sizesOf } = (await vite.ssrLoadModule('/src/data/catalogDetails.ts')) as Catalogue;
  const { FULL_CATALOG } = (await vite.ssrLoadModule('/src/data/fragrances.ts')) as Fragrances;

  const catalogue = {
    atomizers: ATOMIZERS.map(({ id, label }) => ({ id, label })),
    perfumes: FULL_CATALOG.map((perfume) => ({
      id: perfume.id,
      name: `${perfume.brand} ${perfume.name}`,
      sizes: sizesOf(perfume).map(({ id, label, priceNpr, kind }) => ({
        id,
        label,
        priceNpr,
        isDecant: kind === 'decant',
      })),
    })),
  };
  const json = `${JSON.stringify(catalogue, null, 2)}\n`;

  if (!process.argv.includes('--check')) {
    writeFileSync(TARGET, json);
    console.log(`Wrote ${catalogue.perfumes.length} perfumes to ${TARGET}.`);
  } else if (readFileSync(TARGET, 'utf8').replaceAll('\r\n', '\n') !== json) {
    console.error(`${TARGET} is out of date. Run "npm run catalogue" and commit the result.`);
    process.exitCode = 1;
  }
} finally {
  await vite.close();
}

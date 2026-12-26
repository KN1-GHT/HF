/**
 * Copies perfumes, sets, prices, reward tiers and Points Bazaar rewards from the website into the server, which
 * prices orders from its own copy. With --check, only reports whether the copy
 * is up to date.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const TARGET = 'server/src/catalogue.json';

type Catalogue = typeof import('../src/data/catalogDetails.ts');
type Fragrances = typeof import('../src/data/fragrances.ts');
type Sets = typeof import('../src/data/sets.ts');
type Rewards = typeof import('../src/data/rewards.ts');

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
});
try {
  const { ATOMIZERS, sizesOf } = (await vite.ssrLoadModule('/src/data/catalogDetails.ts')) as Catalogue;
  const { FULL_CATALOG, MEMBER_TIERS } = (await vite.ssrLoadModule(
    '/src/data/fragrances.ts',
  )) as Fragrances;
  const { NEW_YEAR_SET } = (await vite.ssrLoadModule('/src/data/sets.ts')) as Sets;
  const { BAZAAR_REWARDS } = (await vite.ssrLoadModule('/src/data/rewards.ts')) as Rewards;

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
    sets: [NEW_YEAR_SET].map(({ id, brand, name, picks, sizeId, sizeLabel, priceNpr, scents }) => ({
      id,
      name: `${brand} ${name}`,
      picks,
      sizeId,
      sizeLabel,
      priceNpr,
      scents: scents.map((scent) => ({ id: scent.id, name: scent.name })),
    })),
    tiers: MEMBER_TIERS.map(({ id, name, minPoints, pointValueNpr }) => ({
      id,
      name,
      minPoints,
      pointValueNpr,
    })),
    rewards: BAZAAR_REWARDS.map(({ id, name, pointsCost, minTierId }) => ({
      id,
      name: `Points Bazaar: ${name}`,
      pointsCost,
      minTierId: minTierId ?? null,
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

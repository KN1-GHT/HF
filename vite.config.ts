import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BASE = '/HF/'
const HOME_URL = `https://kn1-ght.github.io${BASE}`

/**
 * GitHub Pages only serves files that exist, so give every perfume, and the
 * shop, its own copy of index.html, with its name in the title and link preview.
 */
function perfumePages(): Plugin {
  return {
    name: 'perfume-pages',
    apply: 'build',
    closeBundle() {
      const source = readFileSync('src/data/fragrances.ts', 'utf8')
      const html = readFileSync('dist/index.html', 'utf8')
      const perfumes = [
        ...source.matchAll(/id: '([\w-]+)',\s+brand: '(.+)',\s+name: '(.+)',/g),
      ]
      if (perfumes.length === 0) throw new Error('No perfumes found in fragrances.ts')

      // The perfume page is loaded on demand from the home page, but here it is
      // the first thing shown, so fetch it alongside the main script.
      const productChunk = readdirSync('dist/assets').find((file) =>
        /^ProductPage-[\w-]+\.js$/.test(file),
      )
      if (!productChunk) throw new Error('ProductPage chunk not found in dist/assets')
      const productPreload = `<link rel="modulepreload" crossorigin href="${BASE}assets/${productChunk}">`

      for (const [, id, brand, name] of perfumes) {
        const title = `${name} by ${brand} — Himalayan Fragrance`
          .replaceAll("\\'", "'")
          .replaceAll('&', '&amp;')
        const url = `${HOME_URL}perfume/${id}/`
        const page = html
          // Perfume pages do not show the home hero, so do not preload its image.
          .replace(/\s*<!-- The hero bottle[^>]*-->\s*<link rel="preload" as="image"[^>]*>/, '')
          .replace('</head>', () => `  ${productPreload}\n  </head>`)
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(property="og:title" content=")[^"]*/, (_, start) => start + title)
          .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + url)
          .replace(/(property="og:url" content=")[^"]*/, (_, start) => start + url)
        mkdirSync(`dist/perfume/${id}`, { recursive: true })
        writeFileSync(`dist/perfume/${id}/index.html`, page)
      }

      const shopChunk = readdirSync('dist/assets').find((file) =>
        /^ShopPage-[\w-]+\.js$/.test(file),
      )
      if (!shopChunk) throw new Error('ShopPage chunk not found in dist/assets')
      const shopTitle = 'Shop all perfumes — Himalayan Fragrance'
      const shopUrl = `${HOME_URL}shop/`
      const shopPage = html
        .replace(/\s*<!-- The hero bottle[^>]*-->\s*<link rel="preload" as="image"[^>]*>/, '')
        .replace(
          '</head>',
          () => `  <link rel="modulepreload" crossorigin href="${BASE}assets/${shopChunk}">\n  </head>`,
        )
        .replace(/<title>.*?<\/title>/, () => `<title>${shopTitle}</title>`)
        .replace(/(property="og:title" content=")[^"]*/, (_, start) => start + shopTitle)
        .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + shopUrl)
        .replace(/(property="og:url" content=")[^"]*/, (_, start) => start + shopUrl)
      mkdirSync('dist/shop', { recursive: true })
      writeFileSync('dist/shop/index.html', shopPage)

      // Any other address (a mistyped or removed perfume) opens the home page
      // instead of GitHub's own error page.
      writeFileSync('dist/404.html', html)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: BASE,
  // In development, the API runs from server/ on its own port.
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [react(), tailwindcss(), perfumePages()],
  build: {
    rolldownOptions: {
      output: {
        // Libraries change less often than the site, so keep them in their own
        // files: browsers cache them between visits and download them in parallel.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})

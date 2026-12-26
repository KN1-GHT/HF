import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BASE = '/HF/'
const HOME_URL = `https://kn1-ght.github.io${BASE}`

/**
 * GitHub Pages only serves files that exist, so give every
 * page its own copy of index.html, with its name in the title and link
 * preview.
 */
function pageCopies(): Plugin {
  return {
    name: 'page-copies',
    apply: 'build',
    closeBundle() {
      const source = readFileSync('src/data/fragrances.ts', 'utf8')
      const html = readFileSync('dist/index.html', 'utf8')
      const chunks = readdirSync('dist/assets')

      const writePage = (path: string, component: string, heading: string) => {
        // These pages are loaded on demand from the home page, but here they are
        // the first thing shown, so fetch them alongside the main script.
        const chunk = chunks.find((file) => new RegExp(`^${component}-[\\w-]+\\.js$`).test(file))
        if (!chunk) throw new Error(`${component} chunk not found in dist/assets`)
        const preload = `<link rel="modulepreload" crossorigin href="${BASE}assets/${chunk}">`
        const title = `${heading} — Himalayan Fragrance`.replaceAll('&', '&amp;')
        const url = `${HOME_URL}${path}/`
        const page = html
          // Only the home page shows the hero, so do not preload its image.
          .replace(/\s*<!-- The hero bottle[^>]*-->\s*<link rel="preload" as="image"[^>]*>/, '')
          .replace('</head>', () => `  ${preload}\n  </head>`)
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(property="og:title" content=")[^"]*/, (_, start) => start + title)
          .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + url)
          .replace(/(property="og:url" content=")[^"]*/, (_, start) => start + url)
        mkdirSync(`dist/${path}`, { recursive: true })
        writeFileSync(`dist/${path}/index.html`, page)
      }

      const perfumes = [
        ...source.matchAll(/id: '([\w-]+)',\s+brand: '(.+)',\s+name: '(.+)',/g),
      ]
      if (perfumes.length === 0) throw new Error('No perfumes found in fragrances.ts')
      for (const [, id, brand, name] of perfumes) {
        const heading = `${name} by ${brand}`.replaceAll("\\'", "'")
        writePage(`perfume/${id}`, 'ProductPage', heading)
      }
      writePage('shop', 'ShopPage', 'Shop all perfumes')
      writePage('track', 'TrackPage', 'Track your order')
      writePage('account', 'AccountPage', 'Your account')
      writePage('faq', 'InfoPages', 'Questions')
      writePage('privacy', 'InfoPages', 'Privacy Policy')
      writePage('unsubscribe', 'InfoPages', 'Unsubscribe')
      writePage('guide', 'GuidePage', 'Fragrance Guide')
      writePage('families', 'FamiliesPage', 'Fragrance Families')
      writePage('bazaar', 'BazaarPage', 'Points Bazaar')
      writePage('members', 'MembersPage', 'Members')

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
  plugins: [react(), tailwindcss(), pageCopies()],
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

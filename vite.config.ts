import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const HOME_URL = 'https://kn1-ght.github.io/HF/'

/**
 * GitHub Pages only serves files that exist, so give every perfume its own
 * copy of index.html, with its name in the title and link preview.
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

      for (const [, id, brand, name] of perfumes) {
        const title = `${name} by ${brand} — Himalayan Fragrance`
          .replaceAll("\\'", "'")
          .replaceAll('&', '&amp;')
        const url = `${HOME_URL}perfume/${id}/`
        const page = html
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(property="og:title" content=")[^"]*/, (_, start) => start + title)
          .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + url)
          .replace(/(property="og:url" content=")[^"]*/, (_, start) => start + url)
        mkdirSync(`dist/perfume/${id}`, { recursive: true })
        writeFileSync(`dist/perfume/${id}/index.html`, page)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/HF/',
  plugins: [react(), tailwindcss(), perfumePages()],
})

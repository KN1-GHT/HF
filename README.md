# Himalayan Fragrance

An online perfume shop for Nepal, selling full bottles and travel decants.
[See it live](https://kn1-ght.github.io/HF/).

| Part | Built with | Hosted on |
| --- | --- | --- |
| Website, in `src/` | React 19, TypeScript, Tailwind CSS 4, Framer Motion, Vite | GitHub Pages |
| API and staff page, in [`server/`](server/README.md) | Node 24, Express 5, Postgres, Redis (optional) | Render |

## Run it

Needs Node 24.

```sh
npm install
npm run dev                             # website, http://localhost:5173/HF/

cd server
npm install
npm run dev                             # API, http://localhost:3000
```

In development the website passes `/api` requests on to the API. The API needs no
database of its own: it starts an embedded one.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the website into `dist/` |
| `npm run lint` | Lints the website and the API |
| `npm run catalogue` | Copies perfumes and prices to the API. Run it after changing either |
| `npm run scents` | Rebuilds the [scent library](scent-library/README.md) and the picks on each perfume page. `npm run build` runs it too |

## Deployment

Pushing to `main` publishes the website. The build reads the API's address from
the `VITE_API_URL` Actions variable; without it, checkout and the newsletter say
they are not available yet. [Deploying the API](server/README.md#deploy) comes first.

The outside services the site uses, and what happens when one is missing, are
described in [docs/API.md](docs/API.md).

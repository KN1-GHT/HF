# External services and image fallbacks

This page lists every outside service the site talks to, and what the site
shows when a service, or an image, is missing.

## In short

| What | Where it comes from | If it is missing |
| --- | --- | --- |
| Perfume description and notes | Scento API, on the perfume page only | Our own copy in `src/data/fragrances.ts` |
| Note pictures (Bergamot, Oud…) | Our own files in `public/images/notes/` | A drawn icon for the note's kind |
| Bottle pictures | Our own files in `public/images/` | A drawn bottle (two perfumes); a shimmer while loading |
| Signing in | Google, only when a customer signs in | A message and a "Try again" button |
| Fonts | Google Fonts | The system font |

Only the perfume text and notes come from an outside API. **All pictures are served
from this site**, so no outside service can make a picture disappear.

## Scento API

The only outside data API the site calls. Our own API, for accounts, orders and
the newsletter, is described in [server/README.md](../server/README.md).

- **Endpoint:** `https://www.scento.com/mcp` (an MCP server, spoken as JSON-RPC over HTTP POST)
- **Code:** `src/data/scento.ts`, used by `src/components/ScentProfile.tsx`
- **When:** only when a perfume page opens. The home page never calls it.
- **Key:** none needed.

### Request

```http
POST https://www.scento.com/mcp
Content-Type: application/json
Accept: application/json, text/event-stream

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "perfume-portrait",
    "arguments": { "perfume": "Interlude Man AMOUAGE" }
  }
}
```

The `perfume` argument is the perfume's name followed by its brand.

### What we read from the answer

From `result.structuredContent`:

| Field | Used for |
| --- | --- |
| `detail.name`, `detail.house` | Checking Scento found the right perfume |
| `detail.pyramid.top`, `.heart`, `.base` | The note pyramid |
| `detail.character`, or else `lede` | The description |
| `scento_page.url` | The "Notes from Scento" link (only `https://www.scento.com/` links are accepted; otherwise it links to `https://www.scento.com/perfumes`) |

### When Scento's answer is not used

The page uses our own description and notes from `src/data/fragrances.ts`
instead when any of these happens:

1. **Scento is slow or down.** Requests give up after 6 seconds. Errors and
   non-200 answers count too.
2. **Scento found a different perfume.** It returns its closest match, for
   example "Bright Crystal Absolu" for "Bright Crystal". The name must match
   word for word, and the brand must share a real word with the house (words
   such as "Parfums", "Paris" and "Maison" do not count).
3. **Scento has no tiers for it.** Some perfumes only have a flat list of
   notes. All three tiers (top, heart, base) must be present.

While waiting, the page shows a pulsing placeholder. The "Notes from Scento"
credit only appears when Scento's data is shown.

Answers are cached per perfume in the visitor's browser (`localStorage`) for one
day, so reopening a perfume makes no new request. A failed request is not cached, so opening the perfume again tries again.

## Note pictures

Note pictures do **not** come from Scento or any other API. Scento only gives
note names, such as "Haitian Vetiver". The site turns each name into a picture
in `src/data/noteImages.ts`:

1. **Exact name.** The name becomes a slug (`haitian-vetiver`) and is looked
   up in `src/data/noteLibrary.json`. The library maps 551 names to 387
   pictures in `public/images/notes/` (several names share a picture, for
   example `almond-oil` uses `accord-dragee`).
2. **Other names for the same note.** A list of aliases in `noteImages.ts`
   covers perfumery names the library files under another name, for example
   olibanum → frankincense, agarwood → oud, neroli → orange blossom.
3. **Drop the describing words.** "Haitian Vetiver" → "Vetiver" → found.
4. **No picture: draw an icon.** `toScentNote` in `src/data/scento.ts` sorts
   the note into a kind by its name (citrus, floral, wood, spice, resin,
   marine, fruit, or herb when nothing matches). `ScentNoteBadge.tsx` draws
   that kind's icon in code, so nothing needs downloading.

Note pictures load lazily, only when they scroll into view.

### Photo credits

12 note photos come from Wikimedia Commons under Creative Commons licences
that ask for credit. Their details are in `src/data/noteCredits.json`; the
perfume page lists them under "Photo credits" when one of them is shown.
The photos themselves are stored in this site with the background removed.
The site only links to Wikimedia; it does not load anything from it.

## Bottle and section pictures

All stored in `public/images/`, as WebP.

- **No photo yet:** two perfumes, Hypnotizing Fire and Miss Dior Blooming, point to
  bottle files that do not exist (`bottle-amber-gold`, `bottle-rose-ribbon`).
  `BottleVisual.tsx` recognises these names, and `bottle-noir` and
  `bottle-midnight-oud`, and draws a bottle in code, labelled with the perfume's
  brand and name. To use a real photo, save it as a 1220 × 801 WebP in
  `public/images/figma/products/` and point the perfume to it in
  `src/data/fragrances.ts`.
- **While loading:** `SmartImage.tsx` shows a shimmer and fades the picture in
  once it arrives. Pictures below the first screen load lazily.
- **If a file fails to load:** the shimmer goes away and the box stays empty.
  There is no second picture to fall back to, so check new files are in
  `public/images/` before publishing.

## Google sign-in

`src/data/google.ts` loads `https://accounts.google.com/gsi/client` the first time
a sign-in button is shown. Google gives the page a signed credential, which our
server checks and swaps for its own session. No other Google data is requested.

## Google Fonts

`index.html` loads Bricolage Grotesque, Italiana, Jost and Manrope from
`https://fonts.googleapis.com` (the font files come from
`https://fonts.gstatic.com`). The page does not wait for them: text appears
in the system font first and switches when the fonts arrive. If Google Fonts
cannot be reached, the system font stays.

## Hosting

The site is hosted on GitHub Pages at `https://kn1-ght.github.io/HF/` and
deploys on every push to `main` (see `.github/workflows/deploy.yml`).

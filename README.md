# Aathi Eshwar — portfolio

Static site. No build step, no dependencies.

## Deploy

Drag this whole folder into Netlify (or `netlify deploy --prod --dir=.`).
`_headers` is picked up automatically and sets a one-year cache on `/assets/*`.

Any static host works — the site is plain HTML, CSS and JS.

## Files

| Path         | What it is                                        |
|--------------|---------------------------------------------------|
| `index.html` | The whole site. Markup, styles and script inline.  |
| `assets/`    | Images, two sizes each (1× and 2×) as WebP.        |
| `sw.js`      | Service worker. Makes repeat visits work offline.  |
| `_headers`   | Netlify cache rules.                               |

## Editing

**Text and layout** live in `index.html`. Each screen is a
`<section class="view" id="...">`; the script shows one at a time and keeps the
URL hash in sync, so `#works` and `#contact` are shareable links.

**Replacing an image:** drop a new file in `assets/`, keep the same filename, or
update both the `src` and `srcset` on that `<img>`.

**After any change, bump the cache version in `sw.js`** — change `realm-v1` to
`realm-v2`. If you skip this, returning visitors keep seeing the old version
until their cache expires.

## Weight

- First screen: ~63 KB (22 KB gzipped HTML + the hero image)
- Everything else loads only when you open that screen
- Whole site if you visit every page: ~1.2 MB, then cached

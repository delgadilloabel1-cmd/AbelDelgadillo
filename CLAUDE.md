# Portfolio Website + Template Showcase

Project brief and running log for Abel Delgadillo's portfolio. Read this first in any new session.

## Owner
Abel Delgadillo, freelance web designer and full-stack developer selling on Fiverr.
- Skills: HTML5, CSS3, JavaScript, Python, SQL, WordPress, Wix, Squarespace, SEO
- Fiverr profile: not provided yet. Set it in `js/config.js` (`FIVERR_URL`).
- Photo: `images/me.jpg` (Abel adds it; a styled placeholder shows until then)

## Goal
A custom portfolio that impresses clients the moment it loads. The main focus is the templates and the UI. It should have personality and not look like a generic dev portfolio. Visitors browse templates, open live demos, and contact Abel or order on Fiverr.

## Non-negotiable rules
- **Mobile-first.** Write base CSS for small screens, then add `min-width` queries. Test at 375px, 768px and 1280px+.
- **Plain HTML/CSS/vanilla JS.** No frameworks, no build step. Static deploy on Vercel from GitHub.
- **Templates are self-contained.** Each folder has its own `index.html`, `style.css`, `script.js` and `images/`, with NO shared CSS/JS with the main site or with other templates (each must be zippable for a client).
- **Every template is clearly different:** its own palette, Google Font pairing, layout and personality. No reskins.
- **Quality:** semantic HTML, accessibility (alt text, labels, contrast, keyboard navigation, visible focus, `prefers-reduced-motion`), fast (lazy images, minimal JS), SEO basics (title, meta description, Open Graph, one `h1` per page).
- **Animations** are smooth and purposeful, never slow or distracting.
- **Images:** use royalty-free URLs only if they are verified to work. Otherwise use CSS/SVG placeholders and list the needed images in `IMAGES-NEEDED.md`.

## Main site design direction: "Graphite" (3rd iteration, current)
History: v1 dark + lime felt off; v2 warm paper "studio desk" (sticky notes, handwriting, graph paper) felt too light and "AI". Abel wants: unique but not in-your-face, professional with character, clean, a bit cool, showcases his work. He likes the fonts.
- **Palette:** bg `#141517`, raised `#191A1D`, surface `#1F2124`, text `#ECE9E2`, muted `#9C998F`, single accent vermilion `#FF6B47`. No graph paper, no stickers/tape/handwriting.
- **Fonts:** Fraunces (display, weight 400), Bricolage Grotesque (body), JetBrains Mono (labels).
- **Signature:** the hero "showcase" (browser + phone with real template screenshots, tabbed, auto-advancing with a progress line, pauses on hover; a click stops autoplay). Cards scroll their full-page screenshot on hover. A subtle vermilion border spotlight. Numbered eyebrows ("01 ── Selected work").
- Testimonials section is in the HTML but `hidden` until Abel has real reviews.

## Main-site architecture
- `js/config.js`: **the only place to edit** `FIVERR_URL` and `FORM_ENDPOINT` (Formspree; Web3Forms instructions are in the comments).
- `js/templates-data.js`: the single source of truth for the 12 template cards. Set `status: 'live'` when a template is built; add `preview: 'images/previews/<slug>.jpg'` to swap the CSS mock for a real full-page screenshot.
- `js/main.js`: nav and hamburger, scroll reveals, spotlight, tilt, hero desk, gallery filtering (FLIP animation), contact form.
- Card and hero previews are real screenshots in `images/previews/<slug>.jpg` (full page, 800w) and `<slug>-mobile.jpg`. The CSS mock in templates-data.js is only a fallback.

## Template conventions (Phase 3)
- Each template lives at `templates/<slug>/`, and links to it always end with a trailing slash.
- In each template `<head>`, put a one-line trailing-slash guard **before** the stylesheet so `/templates/<slug>` (no slash) doesn't break relative asset paths on Vercel:
  `<script>if(!/\/$|\.html?$/.test(location.pathname))location.replace(location.pathname+'/'+location.search+location.hash)</script>`
  It is a no-op when opened from a zip or file://.
- Use Google Fonts via `<link>` inside the template itself. No references to `../../css` or `../../js`.

## Templates
| # | Folder | Style direction | Interactive feature |
|---|---|---|---|
| 1 | real-estate | Clean luxury, white space, serif headings | Property search/filter cards |
| 2 | restaurant | Warm, dark background, big food imagery | Menu tabs + reservation form |
| 3 | gym | Bold, high contrast (black + neon) | Class schedule by day + membership pricing toggle |
| 4 | car-dealership | Sleek, modern | Inventory filter (make, price, year) + finance calculator |
| 5 | salon | Soft and elegant, or edgy barber | Service price list + booking form |
| 6 | law-firm | Navy and gold, trustworthy | Practice-area accordion + consultation form |
| 7 | dental-clinic | Light, calm blues/greens | Services + appointment request form |
| 8 | contractor | Rugged, industrial | Before/after slider + project gallery |
| 9 | coffee-shop | Cozy, earthy tones | Menu + Instagram-style gallery lightbox |
| 10 | photographer | Minimal, image-first | Masonry gallery with lightbox |
| 11 | business-starter | Neutral, easy to rebrand | CSS variables for easy recoloring |
| 12 | landing-page | Product/app launch | Pricing toggle + FAQ accordion |

## How to work
- Phase 3: build templates **one at a time** (real-estate, restaurant and gym first). After each one, summarize it and **wait for Abel's feedback** before starting the next.
- After each phase, update Progress below.

## Progress
- [x] Phase 1: design direction chosen (later revised twice; see above)
- [x] Phase 2: main site (home, gallery, contact form, vercel.json, README, IMAGES-NEEDED)
- [x] Phase 3: templates (12/12), all built, tested and live in the gallery
- [x] Main site redesigned to "Graphite" after feedback (2026-12-10)

### Open items for Abel
- Paste Fiverr URL into `js/config.js`
- ~~Formspree~~ connected (xoewevnp). Send one test message after deploying to confirm.
- Replace `YOUR-DOMAIN.vercel.app` in the `<head>` of `index.html` and `templates.html` once deployed
- Replace placeholder testimonials with real Fiverr reviews

### Regenerating template screenshots
Previews in `images/previews/` come from a CDP script: 1280×900 viewport, scroll through the page, capture 900px tiles (hiding fixed/sticky elements after the first), stitch on a canvas → 800px-wide JPG (max 5200px page height); mobile = 390×844 @2x → 480px JPG. Don't resize the viewport to full height, because templates with 100vh heroes stretch.

/* ==========================================================================
   TEMPLATE CATALOG: single source of truth for every template card.

   status:  'live' shows a "Live demo" button; 'soon' shows "Demo coming soon".
   preview: full-page screenshot used inside the browser window (scrolls on
            hover). Without it, a CSS-drawn mock in the template's colors shows.
   fiverr:  optional per-template gig link (otherwise FIVERR_URL is used).
   fonts / swatches: the little "design spec" line on each card.
   ========================================================================== */

const CATEGORY_LABELS = {
  'real-estate': 'Real Estate',
  food: 'Food & Drink',
  fitness: 'Fitness',
  automotive: 'Automotive',
  professional: 'Professional',
  creative: 'Creative',
  starter: 'Starter',
};

const TEMPLATES = [
  {
    slug: 'real-estate',
    name: 'Real Estate',
    brand: 'Haven Estates',
    categories: ['real-estate'],
    description: 'Quiet luxury: generous white space, brass details and elegant serif headings for a boutique agency.',
    feature: 'Live property search & filters',
    fonts: 'Cormorant Garamond / Manrope',
    swatches: ['#FBF8F3', '#1F2A2E', '#A9824B', '#8A9A86'],
    status: 'live',
    featured: true,
    preview: 'images/previews/real-estate.jpg',
    mock: { layout: 'split', font: 'serif', radius: 0, bg: '#FBF8F3', surface: '#FFFFFF', fg: '#1F2A2E', accent: '#A9824B', tagline: 'Homes with a sense of place' },
  },
  {
    slug: 'restaurant',
    name: 'Restaurant',
    brand: 'Ember & Oak',
    categories: ['food'],
    description: 'Warm and moody, with big food photography on a smoky dark canvas, for a wood-fired kitchen.',
    feature: 'Menu tabs + reservation form',
    fonts: 'DM Serif Display / Karla',
    swatches: ['#17110E', '#F3E6D3', '#E0782F', '#7A2E2E'],
    status: 'live',
    featured: true,
    preview: 'images/previews/restaurant.jpg',
    mock: { layout: 'full', font: 'serif', radius: 0.4, bg: '#17110E', surface: '#251A16', fg: '#F3E6D3', accent: '#E0782F', tagline: 'Cooked over oak.' },
  },
  {
    slug: 'gym',
    name: 'Gym & Fitness',
    brand: 'IRONCLAD',
    categories: ['fitness'],
    description: 'Loud, high-contrast black and neon with diagonal cuts and giant type. Zero excuses.',
    feature: 'Class schedule + pricing toggle',
    fonts: 'Anton / Barlow',
    swatches: ['#0A0A0A', '#F5F5F0', '#39FF14', '#FF3B30'],
    status: 'live',
    featured: true,
    preview: 'images/previews/gym.jpg',
    mock: { layout: 'center', font: 'display', radius: 0, bg: '#0A0A0A', surface: '#161616', fg: '#FFFFFF', accent: '#39FF14', tagline: 'No excuses. Just results.' },
  },
  {
    slug: 'car-dealership',
    name: 'Car Dealership',
    brand: 'Apex Motors',
    categories: ['automotive'],
    description: 'Sleek and modern, like a premium car configurator, with transparent pricing front and center.',
    feature: 'Inventory filter + finance calculator',
    fonts: 'Sora / IBM Plex Sans',
    swatches: ['#F3F4F6', '#111418', '#2563FF', '#64748B'],
    status: 'live',
    featured: true,
    preview: 'images/previews/car-dealership.jpg',
    mock: { layout: 'full', font: 'sans', radius: 1, bg: '#111418', surface: '#1B2027', fg: '#F3F4F6', accent: '#2563FF', tagline: 'No haggle. No pressure.' },
  },
  {
    slug: 'salon',
    name: 'Salon & Spa',
    brand: 'Maison Rosé',
    categories: ['creative'],
    description: 'Soft, elegant and a little romantic, with arched frames, blush tones and delicate lines.',
    feature: 'Service price list + booking form',
    fonts: 'Italiana / Jost',
    swatches: ['#F6E9E4', '#B76E79', '#3B2430', '#D8C3A5'],
    status: 'live',
    featured: false,
    preview: 'images/previews/salon.jpg',
    mock: { layout: 'center', font: 'serif', radius: 3, bg: '#F6E9E4', surface: '#FFF8F5', fg: '#3B2430', accent: '#B76E79', tagline: 'Beauty, slowly' },
  },
  {
    slug: 'law-firm',
    name: 'Law Firm',
    brand: 'Whitmore & Hale',
    categories: ['professional'],
    description: 'Navy and gold, calm and trustworthy, with classic structure and plain-English copy.',
    feature: 'Practice accordion + consultation form',
    fonts: 'Libre Baskerville / Source Sans 3',
    swatches: ['#0F1F3D', '#F7F4EC', '#C5A253', '#3D5170'],
    status: 'live',
    featured: false,
    preview: 'images/previews/law-firm.jpg',
    mock: { layout: 'split', font: 'serif', radius: 0, bg: '#0F1F3D', surface: '#15294B', fg: '#F7F4EC', accent: '#C5A253', tagline: 'Clear counsel when it matters' },
  },
  {
    slug: 'dental-clinic',
    name: 'Dental Clinic',
    brand: 'Brightside Dental',
    categories: ['professional'],
    description: 'Calm mint and teal with warm coral touches. Friendly and reassuring, never sterile.',
    feature: 'Service explorer + appointment form',
    fonts: 'Lexend / Nunito Sans',
    swatches: ['#F4FAF9', '#1F8A7E', '#CDEDE6', '#F2836B'],
    status: 'live',
    featured: false,
    preview: 'images/previews/dental-clinic.jpg',
    mock: { layout: 'split', font: 'sans', radius: 1.6, bg: '#F4FAF9', surface: '#FFFFFF', fg: '#173B4F', accent: '#1F8A7E', tagline: 'Gentle care for every smile' },
  },
  {
    slug: 'contractor',
    name: 'Contractor',
    brand: 'Forge Build Co.',
    categories: ['professional'],
    description: 'Rugged and industrial, with blueprint annotations, hazard stripes and heavy type.',
    feature: 'Before/after slider + project gallery',
    fonts: 'Archivo Black / Archivo',
    swatches: ['#1C1C1A', '#D9D6CF', '#F2B705', '#A4471E'],
    status: 'live',
    featured: false,
    preview: 'images/previews/contractor.jpg',
    mock: { layout: 'full', font: 'display', radius: 0, bg: '#1C1C1A', surface: '#2A2A27', fg: '#F4F1EA', accent: '#F2B705', tagline: 'Built right. Built to last.' },
  },
  {
    slug: 'coffee-shop',
    name: 'Coffee Shop',
    brand: 'Hearth Coffee',
    categories: ['food'],
    description: 'Cozy and earthy, with kraft textures, wavy dividers and a neighborly voice.',
    feature: 'Menu + Instagram-style lightbox',
    fonts: 'Young Serif / Work Sans',
    swatches: ['#EFE6DA', '#3A2A1E', '#C0643B', '#6B7041'],
    status: 'live',
    featured: false,
    preview: 'images/previews/coffee-shop.jpg',
    mock: { layout: 'masonry', font: 'serif', radius: 1.2, bg: '#EFE6DA', surface: '#FAF5EE', fg: '#3A2A1E', accent: '#C0643B', tagline: 'Slow mornings start here' },
  },
  {
    slug: 'photographer',
    name: 'Photographer',
    brand: 'Lena Moreau',
    categories: ['creative'],
    description: 'Minimal and image-first, with an editorial grid that lets the work do the talking.',
    feature: 'Masonry gallery + lightbox',
    fonts: 'Syne / Inter Tight',
    swatches: ['#FAFAF8', '#111111', '#6B6B6B', '#7A2E2A'],
    status: 'live',
    featured: true,
    preview: 'images/previews/photographer.jpg',
    mock: { layout: 'masonry', font: 'light', radius: 0, bg: '#FAFAF8', surface: '#F4F4F4', fg: '#111111', accent: '#111111', tagline: 'Light, caught honestly' },
  },
  {
    slug: 'business-starter',
    name: 'Business Starter',
    brand: 'Northwind & Co.',
    categories: ['starter'],
    description: 'Polished and neutral. A live "brand kit" panel shows clients how fast it rebrands.',
    feature: 'Live rebranding with CSS variables',
    fonts: 'Plus Jakarta Sans',
    swatches: ['#FFFFFF', '#1D2433', '#4F6BED', '#F5F6F8'],
    status: 'live',
    featured: false,
    preview: 'images/previews/business-starter.jpg',
    mock: { layout: 'center', font: 'sans', radius: 1, bg: '#FFFFFF', surface: '#F5F6F8', fg: '#1D2433', accent: '#4F6BED', tagline: 'Your headline goes right here' },
  },
  {
    slug: 'landing-page',
    name: 'Landing Page',
    brand: 'Launchpad',
    categories: ['starter'],
    description: 'A one-page app launch with glowing gradients, a bento grid and a working phone mockup.',
    feature: 'Pricing toggle + FAQ accordion',
    fonts: 'Space Grotesk / DM Sans',
    swatches: ['#0D0B1E', '#8B7CFF', '#3EE6C4', '#F1EFFF'],
    status: 'live',
    featured: true,
    preview: 'images/previews/landing-page.jpg',
    mock: { layout: 'center', font: 'sans', radius: 1.6, bg: '#0D0B1E', surface: '#18152E', fg: '#F1EFFF', accent: '#8B7CFF', tagline: 'Ship your best week yet' },
  },
];

/* ---------- Markup builders (used by js/main.js) ---------- */

/** CSS-drawn page preview in the template's own palette. Decorative fallback. */
function mockMarkup(t) {
  const m = t.mock;
  const style = `--m-bg:${m.bg};--m-surface:${m.surface};--m-fg:${m.fg};--m-accent:${m.accent};--m-radius:${m.radius}cqw`;
  const card = '<div class="mock__card"><div class="mock__img"></div><i></i><i class="short"></i></div>';
  const tiles = '<div class="mock__img"></div>'.repeat(6);
  return `
    <div class="mock mock--${m.layout} mock--${m.font}" style="${style}">
      <div class="mock__nav"><span class="mock__logo">${t.brand}</span><span class="mock__links"><i></i><i></i><i></i></span><span class="mock__btn"></span></div>
      <div class="mock__hero">
        <div class="mock__copy"><span class="mock__kicker"></span><span class="mock__title">${m.tagline}</span><span class="mock__line"></span><span class="mock__line short"></span><span class="mock__cta"></span></div>
        <div class="mock__img mock__img--hero"></div>
      </div>
      <div class="mock__section"><span class="mock__h"></span><div class="mock__cards">${card.repeat(3)}</div></div>
      <div class="mock__band"><span class="mock__h"></span><i></i></div>
      <div class="mock__grid">${tiles}</div>
      <div class="mock__footer"><span class="mock__logo">${t.brand}</span><span class="mock__links"><i></i><i></i><i></i></span></div>
    </div>`;
}

/** Browser-window frame around a preview (screenshot if provided, else the mock). */
function windowMarkup(t) {
  const preview = t.preview
    ? `<img class="window__shot" src="${t.preview}" alt="" loading="lazy" decoding="async" width="800" height="2000">`
    : mockMarkup(t);
  return `
    <div class="window" data-window>
      <div class="window__bar" aria-hidden="true"><span class="window__dots"><i></i><i></i><i></i></span><span class="window__url">/templates/${t.slug}</span></div>
      <div class="window__viewport" role="img" aria-label="Preview of the ${t.brand} ${t.name.toLowerCase()} template">${preview}</div>
      ${t.status === 'live' ? '' : '<span class="window__badge">Coming soon</span>'}
    </div>`;
}

/** Full gallery card. */
function cardMarkup(t, { headingLevel = 3 } = {}) {
  const h = `h${headingLevel}`;
  const index = String(TEMPLATES.indexOf(t) + 1).padStart(2, '0');
  const cats = t.categories.map((c) => CATEGORY_LABELS[c]).join(' · ');
  const fiverr = t.fiverr || FIVERR_URL;
  const swatches = t.swatches.map((c) => `<li style="background:${c}"></li>`).join('');
  const demo = t.status === 'live'
    ? `<a class="btn btn--primary btn--sm" href="templates/${t.slug}/" target="_blank" rel="noopener">Live demo<span class="sr-only"> of ${t.name} (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>`
    : `<span class="btn btn--sm btn--disabled" aria-disabled="true">Demo coming soon</span>`;
  return `
    <article class="tcard" data-cats="${t.categories.join(' ')}" data-glow data-reveal>
      <span class="tcard__no" aria-hidden="true">No. ${index}</span>
      ${windowMarkup(t)}
      <div class="tcard__body">
        <p class="tcard__cat">${cats}</p>
        <${h} class="tcard__title">${t.name}</${h}>
        <p class="tcard__desc">${t.description}</p>
        <div class="tcard__spec">
          <ul class="swatches" aria-label="Color palette">${swatches}</ul>
          <span><span class="sr-only">Fonts: </span>${t.fonts}</span>
        </div>
        <p class="tcard__feature"><span aria-hidden="true">→</span> ${t.feature}</p>
        <div class="tcard__actions">
          ${demo}
          <a class="btn btn--fiverr btn--sm" href="${fiverr}" ${t.fiverr ? '' : 'data-fiverr'} target="_blank" rel="noopener">Order on Fiverr<span class="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
    </article>`;
}

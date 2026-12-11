/* Haven Estates — vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22,.61,.36,1)';

  /* ---------- Listings data (edit freely) ---------- */
  const HOMES = [
    { id: 1, name: 'The Ridge House', addr: '14 Ridgeline Way', area: 'Larkspur Hills', type: 'House', price: 4850000, beds: 5, baths: 4.5, sqft: 4620, status: 'New', listed: '2026-11-28', img: 'listing-ridge-house.jpg', alt: 'A cedar-clad contemporary house with a tall glass entrance and a dog walker on the drive' },
    { id: 2, name: 'Seawatch', addr: '2 Breakwater Lane', area: 'Saltmarsh Bay', type: 'Villa', price: 9400000, beds: 4, baths: 5, sqft: 5100, status: '', listed: '2026-09-14', img: 'listing-cliff-house.jpg', alt: 'A white beach house raised on timber stilts above the sand, waves breaking beyond' },
    { id: 3, name: 'Alder Lodge', addr: '61 Pinecrest Road', area: 'Larkspur Hills', type: 'House', price: 2650000, beds: 4, baths: 3, sqft: 3380, status: 'Under offer', listed: '2026-08-02', img: 'listing-hillside-lodge.jpg', alt: 'A gabled timber lodge glowing with lamplight among the pines at dusk' },
    { id: 4, name: 'Whitcombe House', addr: '9 Chandlers Walk', area: 'Old Harbour', type: 'House', price: 3195000, beds: 5, baths: 3.5, sqft: 3960, status: '', listed: '2026-10-21', img: 'listing-shingle-porch.jpg', alt: 'A grey shingle house with a white wraparound porch set on a wide lawn' },
    { id: 5, name: 'Casa Mirador', addr: '27 Upper Lantern Steps', area: 'Lantern Steps', type: 'Villa', price: 6750000, beds: 5, baths: 6, sqft: 6240, status: '', listed: '2026-07-11', img: 'listing-terrace-villa.jpg', alt: 'A three-storey modern villa with deep terraces above a long infinity pool' },
    { id: 6, name: 'The Cedar House', addr: '40 Netmakers Row', area: 'Old Harbour', type: 'House', price: 2380000, beds: 4, baths: 3, sqft: 2940, status: 'New', listed: '2026-12-02', img: 'listing-cedar-modern.jpg', alt: 'A white rendered home with a warm cedar-slatted wing and stepping-stone garden' },
    { id: 7, name: 'Villa Solenne', addr: '1 Salt Point', area: 'Saltmarsh Bay', type: 'Villa', price: 7900000, beds: 6, baths: 7, sqft: 7480, status: 'Under offer', listed: '2026-06-19', img: 'listing-white-pool-villa.jpg', alt: 'A white villa with teak soffits mirrored in a still reflecting pool' },
    { id: 8, name: 'Villa Calla', addr: '12 Bougainvillea Steps', area: 'Lantern Steps', type: 'Villa', price: 5250000, beds: 4, baths: 4.5, sqft: 4700, status: '', listed: '2026-10-05', img: 'listing-garden-villa.jpg', alt: 'A bright white villa with an open loggia and turquoise pool in a lawn garden' },
    { id: 9, name: 'Bellbird House', addr: '88 Wattle Grove', area: 'Larkspur Hills', type: 'House', price: 3650000, beds: 5, baths: 4, sqft: 4150, status: 'Price reduced', listed: '2026-05-30', img: 'listing-colonial-pool.jpg', alt: 'A white weatherboard house with a double verandah and a curved pool among palms' },
    { id: 10, name: 'Harbour Light', addr: 'Top floor, 3 Quay Street', area: 'Old Harbour', type: 'Penthouse', price: 2950000, beds: 3, baths: 2.5, sqft: 2480, status: 'New', listed: '2026-11-17', img: 'listing-penthouse-living.jpg', alt: 'An open living room with a pale sofa, timber-panelled wall and kitchen beyond' },
    { id: 11, name: 'Glasshouse Row', addr: 'No. 9 Dune Terrace', area: 'Saltmarsh Bay', type: 'Townhouse', price: 1850000, beds: 3, baths: 2.5, sqft: 2210, status: '', listed: '2026-09-28', img: 'listing-glass-townhouse.jpg', alt: 'Floor-to-ceiling glass and a floating oak stair opening onto a pool terrace' },
    { id: 12, name: 'Palmera House', addr: '5 Lower Lantern Steps', area: 'Lantern Steps', type: 'Townhouse', price: 1480000, beds: 2, baths: 2, sqft: 1640, status: '', listed: '2026-11-04', img: 'listing-palm-house.jpg', alt: 'A white pavilion house with sliding glass walls beside a narrow lap pool and palms' }
  ];

  const THIN = ' ';
  const money = n => '$' + n.toLocaleString('en-US').replace(/,/g, THIN);
  const baths = n => (n % 1 ? Math.floor(n) + '½' : String(n));
  const pad = n => String(n).padStart(2, '0');

  /* ---------- Saved homes (localStorage, guarded) ---------- */
  const KEY = 'haven:saved';
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* storage unavailable */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch (e) { /* ignore */ } };

  /* ---------- Header & mobile menu ---------- */
  const header = $('[data-header]');
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const onScroll = () => header.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    $('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
    menu.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu).focus();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a') && menu.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab') { // keep focus inside the open menu
      const items = [toggle, ...$$('a', menu)];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', e => { if (e.matches && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------- Render cards ---------- */
  const list = $('[data-listings]');
  const statusClass = { 'Under offer': ' card__status--offer', 'Price reduced': ' card__status--reduced' };
  const icon = id => `<svg width="16" height="16" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  list.innerHTML = HOMES.map(h => `
    <li class="card${h.status === 'Under offer' ? ' card--offer' : ''}" data-id="${h.id}">
      <article aria-labelledby="h-${h.id}">
        <div class="card__media">
          <img src="images/${h.img}" alt="${h.alt}" width="800" height="600" loading="lazy" decoding="async">
          <span class="card__frame" aria-hidden="true"><span></span></span>
          ${h.status ? `<span class="card__status${statusClass[h.status] || ''}">${h.status}</span>` : ''}
          <button class="save" type="button" aria-pressed="${saved.has(h.id)}" aria-label="Save ${h.name}" data-save="${h.id}">${icon('heart')}</button>
        </div>
        <div class="card__body">
          <p class="card__no"><b>No. ${pad(h.id)}</b><span>${h.area}</span></p>
          <h3 class="card__title" id="h-${h.id}">${h.name}</h3>
          <p class="card__addr">${h.type} &middot; ${h.addr}</p>
          <ul class="card__specs">
            <li>${icon('bed')}<span>${h.beds} <span class="sr-only">bedrooms</span><span aria-hidden="true">bd</span></span></li>
            <li>${icon('bath')}<span>${baths(h.baths)} <span class="sr-only">bathrooms</span><span aria-hidden="true">ba</span></span></li>
            <li>${icon('area')}<span>${h.sqft.toLocaleString('en-US')} sq ft</span></li>
          </ul>
          <div class="card__foot">
            <p class="card__price">${money(h.price)}</p>
            <a class="link-btn" href="#viewing" data-view="${h.id}">Viewing<span class="sr-only"> of ${h.name}</span> ${icon('arrow')}</a>
          </div>
        </div>
      </article>
    </li>`).join('');
  const cardEls = new Map($$('.card', list).map(el => [+el.dataset.id, el]));

  /* ---------- Filtering ---------- */
  const form = $('[data-filter-form]');
  const filters = $('[data-filters]');
  const countEl = $('[data-count]');
  const empty = $('[data-empty]');
  const savedBtn = $('[data-saved-only]');
  const savedCount = $('[data-saved-count]');
  const activeCount = $('[data-active-count]');
  let savedOnly = false;
  let token = 0;
  let quiet = false; // skip the reset handler's own apply when we reset programmatically

  const state = () => ({
    area: form.area.value, type: form.type.value, beds: +form.beds.value,
    min: +form.min.value, max: +form.max.value, sort: form.sort.value
  });

  const results = () => {
    const s = state();
    const out = HOMES.filter(h =>
      (s.area === 'all' || h.area === s.area) &&
      (s.type === 'all' || h.type === s.type) &&
      h.beds >= s.beds && h.price >= s.min && (!s.max || h.price <= s.max) &&
      (!savedOnly || saved.has(h.id)));
    const by = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      newest: (a, b) => b.listed.localeCompare(a.listed),
      featured: (a, b) => a.id - b.id
    }[s.sort];
    return out.sort(by);
  };

  // Keep the price range sensible: disable max options below min and vice versa.
  const syncPrices = () => {
    const min = +form.min.value, max = +form.max.value;
    [...form.max.options].forEach(o => { o.disabled = +o.value > 0 && +o.value <= min; });
    [...form.min.options].forEach(o => { o.disabled = max > 0 && +o.value >= max; });
  };

  const apply = (animate = true) => {
    syncPrices();
    const my = ++token;
    const res = results();
    const show = new Set(res.map(h => h.id));
    const before = new Map();
    cardEls.forEach(el => { el.getAnimations().forEach(a => a.cancel()); if (!el.hidden) before.set(el, el.getBoundingClientRect()); });
    const leaving = [...before.keys()].filter(el => !show.has(+el.dataset.id));

    const commit = () => {
      if (my !== token) return;
      res.forEach(h => list.appendChild(cardEls.get(h.id)));
      cardEls.forEach((el, id) => { el.hidden = !show.has(id); });
      if (!animate || reduced) return;
      let n = 0;
      res.forEach(h => {
        const el = cardEls.get(h.id);
        const a = before.get(el);
        if (a && !leaving.includes(el)) {
          const b = el.getBoundingClientRect();
          const dx = a.left - b.left, dy = a.top - b.top;
          if (dx || dy) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 650, easing: EASE });
        } else {
          el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
            { duration: 600, delay: Math.min(n++, 6) * 70, easing: EASE, fill: 'backwards' });
        }
      });
    };

    // Status text, saved count, empty state update immediately
    const total = HOMES.length;
    countEl.innerHTML = res.length
      ? `Showing <b>${res.length}</b> of ${total} residences${savedOnly ? ', saved' : ''}`
      : 'No residences match these preferences';
    empty.hidden = res.length > 0;
    empty.classList.toggle('is-shown', !res.length);
    const s = state();
    const active = [s.area !== 'all', s.type !== 'all', s.beds > 0, s.min > 0, s.max > 0, savedOnly].filter(Boolean).length;
    activeCount.textContent = active || '';

    if (animate && !reduced && leaving.length) {
      Promise.all(leaving.map(el => el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }],
        { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}))).then(() => {
        if (my !== token) return;
        leaving.forEach(el => el.getAnimations().forEach(a => a.cancel()));
        commit();
      });
    } else commit();
  };

  form.addEventListener('change', () => apply());
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('reset', () => {
    savedOnly = false; savedBtn.setAttribute('aria-pressed', 'false');
    if (quiet) { quiet = false; return; }
    setTimeout(() => apply(), 0);
  });
  $('[data-reset-empty]').addEventListener('click', () => { form.reset(); countEl.focus({ preventScroll: true }); });
  countEl.tabIndex = -1;

  const filterToggle = $('[data-filter-toggle]');
  filterToggle.addEventListener('click', () => {
    const open = filterToggle.getAttribute('aria-expanded') !== 'true';
    filterToggle.setAttribute('aria-expanded', String(open));
    filters.classList.toggle('is-open', open);
  });

  savedBtn.addEventListener('click', () => {
    savedOnly = !savedOnly;
    savedBtn.setAttribute('aria-pressed', String(savedOnly));
    apply();
  });

  const updateSavedCount = () => { savedCount.textContent = saved.size; };
  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-save]');
    if (btn) {
      const id = +btn.dataset.save;
      const on = !saved.has(id);
      on ? saved.add(id) : saved.delete(id);
      persist();
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.remove('is-pop'); void btn.offsetWidth;
      if (on) btn.classList.add('is-pop');
      updateSavedCount();
      savedBtn.classList.remove('is-bump'); void savedBtn.offsetWidth; savedBtn.classList.add('is-bump');
      if (savedOnly && !on) apply();
      return;
    }
    const view = e.target.closest('[data-view]');
    if (view) prefillViewing(view.dataset.view);
  });
  updateSavedCount();

  // Set filters from elsewhere on the page, then bring results into view
  const goToResults = () => {
    $('#residences').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    countEl.focus({ preventScroll: true });
  };
  $('[data-quick-search]').addEventListener('submit', e => {
    e.preventDefault();
    const q = e.currentTarget;
    quiet = true; form.reset();
    form.area.value = q.area.value; form.type.value = q.type.value; form.max.value = q.max.value;
    setTimeout(() => { apply(); goToResults(); }, 0);
  });
  $$('[data-area]').forEach(b => b.addEventListener('click', () => {
    quiet = true; form.reset();
    form.area.value = b.dataset.area;
    setTimeout(() => { apply(); goToResults(); }, 0);
  }));

  apply(false);

  /* ---------- Stats count-up ---------- */
  const animateNum = el => {
    const to = parseFloat(el.dataset.countTo), dec = +(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = pre + v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));

    const nums = $$('[data-count-to]');
    nums.forEach(el => { el.textContent = (el.dataset.prefix || '') + (0).toFixed(+(el.dataset.decimals || 0)) + (el.dataset.suffix || ''); });
    const so = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      $$('[data-count-to]', en.target).forEach(animateNum);
      so.unobserve(en.target);
    }), { threshold: .35 });
    so.observe($('[data-stats]'));
  } else {
    $$('[data-reveal]').forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Private viewing / valuation form ----------
     No backend is connected. To send real requests with Formspree, replace the
     setTimeout in the submit handler with:
       fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(vform), headers: { Accept: 'application/json' } })
         .then(r => { if (!r.ok) throw new Error(); showSuccess(); })
         .catch(() => { // show an error message and re-enable the button });
  */
  const vform = $('[data-viewing-form]');
  const homeSel = vform.home;
  HOMES.forEach(h => homeSel.add(new Option(`No. ${pad(h.id)}, ${h.name}, ${h.area}`, String(h.id))));
  const success = $('[data-success]');
  const submit = $('[data-submit]');
  const intent = () => vform.intent.value;

  function prefillViewing(id) {
    $('#intent-view').checked = true;
    syncIntent();
    homeSel.value = String(id);
    setError(homeSel, '');
  }
  $('[data-offmarket]').addEventListener('click', () => { $('#intent-view').checked = true; syncIntent(); homeSel.value = 'any'; });

  const syncIntent = () => {
    const v = intent();
    $$('[data-for]', vform).forEach(f => { f.hidden = f.dataset.for !== v; });
  };
  $$('input[name="intent"]', vform).forEach(r => r.addEventListener('change', syncIntent));

  const today = new Date(); today.setHours(0, 0, 0, 0);
  vform.date.min = today.toISOString().slice(0, 10);

  const rules = {
    name: v => v.trim().length >= 2 ? '' : 'Please tell us your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter an email address like name@example.com.',
    phone: v => !v.trim() || v.replace(/\D/g, '').length >= 7 ? '' : 'That number looks a little short.',
    date: v => !v || new Date(v + 'T00:00') >= today ? '' : 'Please choose a date from today onward.',
    home: v => intent() !== 'viewing' || v ? '' : 'Please choose a residence, or "Not sure yet".',
    address: v => intent() !== 'valuation' || v.trim().length > 5 ? '' : 'Please add the address of your property.'
  };
  const setError = (el, msg) => {
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $('#' + el.id + '-err').textContent = msg;
  };
  const check = el => { const msg = rules[el.name](el.value); setError(el, msg); return !msg; };
  Object.keys(rules).forEach(n => {
    const el = vform[n];
    el.addEventListener('blur', () => { if (el.value || el.getAttribute('aria-invalid')) check(el); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  vform.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(n => vform[n]).filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    submit.disabled = true;
    submit.classList.add('is-loading');
    $('[data-submit-label]').textContent = 'Sending';
    setTimeout(showSuccess, 1200);
  });

  function showSuccess() {
    const first = vform.name.value.trim().split(/\s+/)[0];
    const home = HOMES.find(h => String(h.id) === homeSel.value);
    $('[data-success-name]').textContent = first + '.';
    $('[data-success-text]').textContent = intent() === 'valuation'
      ? 'Your valuation request is with us. An advisor will call to arrange a quiet visit within one business day.'
      : `Your request${home ? ' to view ' + home.name : ''} is with us. An advisor will be in touch within one business day.`;
    vform.hidden = true;
    success.hidden = false;
    success.focus();
  }

  $('[data-success-reset]').addEventListener('click', () => {
    vform.reset();
    $$('[aria-invalid]', vform).forEach(el => setError(el, ''));
    syncIntent();
    submit.disabled = false;
    submit.classList.remove('is-loading');
    $('[data-submit-label]').textContent = 'Send request';
    success.hidden = true;
    vform.hidden = false;
    vform.name.focus();
  });
})();

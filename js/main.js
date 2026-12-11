/* ==========================================================================
   Abel Delgadillo: Portfolio interactions
   Vanilla JS, no dependencies. Every feature checks that its elements exist,
   so this one file serves both index.html and templates.html.
   Edit FIVERR_URL and FORM_ENDPOINT in js/config.js, not here.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const canAnimate = () => !reducedMotion.matches;
  const canHoverFx = () => finePointer.matches && canAnimate();

  /* ---------- Render template cards from js/templates-data.js ---------- */
  function renderTemplates() {
    $$('[data-template-grid]').forEach((grid) => {
      const mode = grid.dataset.templateGrid;
      const list = mode === 'featured' ? TEMPLATES.filter((t) => t.featured) : TEMPLATES;
      grid.innerHTML = list.map((t) => cardMarkup(t, { headingLevel: 3 })).join('');
    });
  }

  /* ---------- Fiverr links: one URL from config.js ---------- */
  function applyFiverrLinks() {
    $$('[data-fiverr]').forEach((a) => { a.href = FIVERR_URL; });
  }

  /* ---------- Sticky header state ---------- */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- Mobile menu: animated, focus-trapped, Esc to close ---------- */
  function initMobileMenu() {
    const toggle = $('[data-nav-toggle]');
    const menu = $('[data-mobile-menu]');
    if (!toggle || !menu) return;
    const label = $('[data-nav-label]', toggle);
    const desktop = window.matchMedia('(min-width: 900px)');

    const focusables = () => [toggle, ...$$('a[href], button', menu)];

    const setOpen = (open, { restoreFocus = true } = {}) => {
      toggle.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Close menu' : 'Open menu';
      menu.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      if (open) {
        // Give the menu a moment to become visible (focusable) before moving focus
        setTimeout(() => $('a', menu)?.focus({ preventScroll: true }), 60);
      } else if (restoreFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false, { restoreFocus: false });
    });

    document.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key === 'Tab') {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    desktop.addEventListener('change', (e) => {
      if (e.matches && menu.classList.contains('is-open')) setOpen(false, { restoreFocus: false });
    });
  }

  /* ---------- Scroll reveals ---------- */
  let revealObserver;
  function initReveal() {
    const items = $$('[data-reveal]:not(.is-visible)');
    if (!('IntersectionObserver' in window) || !canAnimate()) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    }
    // Stagger siblings inside grids
    $$('.services, .tgrid, .quotes').forEach((group) => {
      $$(':scope > [data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${(i % 3) * 0.09}s`));
    });
    items.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Cursor spotlight: lights card borders near the pointer ---------- */
  function initSpotlight() {
    $$('[data-spotlight]').forEach((group) => {
      let frame = 0;
      let lastEvent;
      const paint = () => {
        frame = 0;
        $$('[data-glow]', group).forEach((card) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--x', `${lastEvent.clientX - r.left}px`);
          card.style.setProperty('--y', `${lastEvent.clientY - r.top}px`);
        });
      };
      group.addEventListener('pointermove', (e) => {
        if (!canHoverFx()) return;
        lastEvent = e;
        group.classList.add('is-lit');
        if (!frame) frame = requestAnimationFrame(paint);
      });
      group.addEventListener('pointerleave', () => group.classList.remove('is-lit'));
    });
  }

  /* ---------- Window tilt toward the cursor ---------- */
  function initTilt() {
    document.addEventListener('pointermove', (e) => {
      if (!canHoverFx()) return;
      const win = e.target.closest('.tcard [data-window]');
      if (!win) return;
      const r = win.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      win.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
      win.style.setProperty('--rx', `${(y * -8).toFixed(2)}deg`);
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const win = e.target.closest?.('.tcard [data-window]');
      if (win && !win.contains(e.relatedTarget)) {
        win.style.removeProperty('--rx');
        win.style.removeProperty('--ry');
      }
    });
  }

  /* ---------- Touch devices: auto-scroll a card's preview once in view ---------- */
  function initAutoPreview() {
    if (finePointer.matches || !canAnimate() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        io.unobserve(card);
        card.classList.add('is-previewing');
        // Scroll down, pause, then glide back to the top
        setTimeout(() => card.classList.remove('is-previewing'), 4200);
      });
    }, { threshold: 0.75 });
    $$('.tcard').forEach((card) => io.observe(card));
  }

  /* ---------- Hero showcase: switch templates in the browser + phone ---------- */
  const SHOWCASE = ['restaurant', 'real-estate', 'gym', 'car-dealership', 'photographer', 'landing-page'];
  const SHOWCASE_MS = 7000;

  function initShowcase() {
    const root = $('[data-showcase]');
    if (!root) return;
    const tabsEl = $('[data-showcase-tabs]', root);
    const desktop = $('[data-showcase-desktop]', root);
    const mobile = $('[data-showcase-mobile]', root);
    const url = $('[data-showcase-url]', root);
    const link = $('[data-showcase-link]', root);
    const items = SHOWCASE.map((slug) => TEMPLATES.find((t) => t.slug === slug)).filter(Boolean);
    let current = 0;
    let timer = 0;
    let autoplay = canAnimate();

    root.style.setProperty('--showcase-ms', `${SHOWCASE_MS}ms`);
    tabsEl.innerHTML = items.map((t, i) =>
      `<button class="showcase__tab" type="button" role="tab" id="showcase-tab-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.name.replace(' & Fitness', '')}</button>`).join('');
    const tabs = $$('[role="tab"]', tabsEl);

    const preload = (t) => { [t.preview, t.preview.replace('.jpg', '-mobile.jpg')].forEach((src) => { const img = new Image(); img.src = src; }); };

    function show(i, { focus = false } = {}) {
      if (i === current) return;
      current = (i + items.length) % items.length;
      const t = items[current];
      tabs.forEach((tab, n) => {
        tab.setAttribute('aria-selected', String(n === current));
        tab.tabIndex = n === current ? 0 : -1;
      });
      if (focus) tabs[current].focus();
      tabs[current].scrollIntoView({ block: 'nearest', inline: 'nearest' });

      root.classList.add('is-switching');
      setTimeout(() => {
        desktop.src = t.preview;
        desktop.alt = `Desktop preview of the ${t.brand} ${t.name.toLowerCase()} template`;
        mobile.src = t.preview.replace('.jpg', '-mobile.jpg');
        url.textContent = `/templates/${t.slug}`;
        link.href = `templates/${t.slug}/`;
        // Restart the slow auto-scroll on the new screenshot
        desktop.style.animation = 'none';
        void desktop.offsetWidth;
        desktop.style.animation = '';
        root.classList.remove('is-switching');
        preload(items[(current + 1) % items.length]);
      }, 300);
      schedule();
    }

    function schedule() {
      clearTimeout(timer);
      root.classList.toggle('is-paused', !autoplay);
      if (autoplay) timer = setTimeout(() => show(current + 1), SHOWCASE_MS);
    }

    // A deliberate choice stops autoplay for good
    tabsEl.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab) return;
      autoplay = false;
      show(tabs.indexOf(tab));
      schedule();
    });
    tabsEl.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowLeft: -1 };
      if (e.key in keys) { e.preventDefault(); autoplay = false; show(current + keys[e.key], { focus: true }); }
      else if (e.key === 'Home') { e.preventDefault(); autoplay = false; show(0, { focus: true }); }
      else if (e.key === 'End') { e.preventDefault(); autoplay = false; show(items.length - 1, { focus: true }); }
      schedule();
    });
    // Pause while the visitor is looking closely
    root.addEventListener('pointerenter', () => { clearTimeout(timer); root.classList.add('is-paused'); });
    root.addEventListener('pointerleave', schedule);
    root.addEventListener('focusin', () => { clearTimeout(timer); root.classList.add('is-paused'); });

    preload(items[1]);
    schedule();
  }

  /* ---------- Gallery filtering with FLIP animation ---------- */
  function initFilters() {
    const bar = $('[data-filters]');
    const grid = $('[data-template-grid="all"]');
    if (!bar || !grid) return;
    const buttons = $$('[data-filter]', bar);
    const count = $('[data-filter-count]');
    const cards = () => $$('.tcard', grid);
    const valid = buttons.map((b) => b.dataset.filter);
    let runId = 0;

    const matches = (card, cat) => cat === 'all' || card.dataset.cats.split(' ').includes(cat);

    const updateUI = (cat) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
      const shown = cards().filter((c) => !c.hidden).length;
      count.textContent = `Showing ${shown} of ${TEMPLATES.length} templates`;
    };

    async function apply(cat, { animate = true } = {}) {
      const id = ++runId;
      const all = cards();
      all.forEach((c) => c.getAnimations().forEach((a) => a.cancel()));

      if (!animate || !canAnimate() || !Element.prototype.animate) {
        all.forEach((c) => { c.hidden = !matches(c, cat); });
        updateUI(cat);
        return;
      }

      const visible = all.filter((c) => !c.hidden);
      const first = new Map(visible.map((c) => [c, c.getBoundingClientRect()]));
      const leaving = visible.filter((c) => !matches(c, cat));
      const entering = all.filter((c) => c.hidden && matches(c, cat));

      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));

      // 1) Fade out the cards that are leaving
      await Promise.allSettled(leaving.map((c) => c.animate(
        [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.94)' }],
        { duration: 200, easing: 'ease-in', fill: 'forwards' },
      ).finished));
      if (id !== runId) return; // a newer click took over

      // 2) Update layout
      leaving.forEach((c) => { c.hidden = true; c.getAnimations().forEach((a) => a.cancel()); });
      entering.forEach((c) => { c.hidden = false; c.classList.add('is-visible'); });

      // 3) Slide the stayers from their old spots; pop the newcomers in
      let n = 0;
      cards().filter((c) => !c.hidden).forEach((c) => {
        const before = first.get(c);
        if (before) {
          const after = c.getBoundingClientRect();
          const dx = before.left - after.left;
          const dy = before.top - after.top;
          if (dx || dy) {
            c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
              { duration: 500, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
          }
        } else {
          c.animate([{ opacity: 0, transform: 'translateY(20px) scale(0.96)' }, { opacity: 1, transform: 'none' }],
            { duration: 450, delay: 60 + n++ * 50, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
        }
      });
      updateUI(cat);
    }

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
      const cat = btn.dataset.filter;
      apply(cat);
      history.replaceState(null, '', cat === 'all' ? location.pathname : `#${cat}`);
    });

    // Deep links like templates.html#food
    const fromHash = () => (valid.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'all');
    apply(fromHash(), { animate: false });
    window.addEventListener('hashchange', () => apply(fromHash()));
  }

  /* ---------- Contact form → Formspree (or Web3Forms) via fetch ---------- */
  function initContactForm() {
    const form = $('[data-contact-form]');
    if (!form) return;

    const submitBtn = $('[data-submit]', form);
    const submitLabel = $('[data-submit-label]', form);
    const status = $('[data-form-status]', form);
    const success = $('[data-form-success]');
    const successName = $('[data-success-name]');
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      name: (v) => (v.trim() ? '' : 'Please tell me your name.'),
      email: (v) => {
        if (!v.trim()) return "I'll need your email so I can reply.";
        return EMAIL_RE.test(v.trim()) ? '' : "That email doesn't look quite right. Mind checking it?";
      },
      project_type: (v) => (v ? '' : 'Pick the option closest to your project.'),
      budget: (v) => (v ? '' : 'Pick a budget range. "Not sure yet" is totally fine.'),
      message: (v) => (v.trim().length >= 20 ? '' : 'Tell me a little more about the project (at least 20 characters).'),
    };

    const showError = (field, msg) => {
      const errorEl = document.getElementById(`${field.id}-error`);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (errorEl) errorEl.textContent = msg;
    };

    const validateField = (field) => {
      const rule = rules[field.name];
      if (!rule) return true;
      const msg = rule(field.value);
      showError(field, msg);
      return !msg;
    };

    // Validate on blur once touched, then live as they fix it
    Object.keys(rules).forEach((name) => {
      const field = form.elements[name];
      field.addEventListener('blur', () => { field.dataset.touched = 'true'; validateField(field); });
      field.addEventListener('input', () => { if (field.dataset.touched) validateField(field); });
      field.addEventListener('change', () => { if (field.dataset.touched) validateField(field); });
    });

    const setLoading = (loading) => {
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('is-loading', loading);
      submitLabel.textContent = loading ? 'Sending…' : 'Send message';
    };

    const showSuccess = (name) => {
      successName.textContent = name ? `, ${name.trim().split(/\s+/)[0]}` : '';
      form.hidden = true;
      success.hidden = false;
      success.focus();
    };

    const fiverrLink = `<a href="${FIVERR_URL}" target="_blank" rel="noopener">message me on Fiverr</a>`;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.textContent = '';

      const fields = Object.keys(rules).map((n) => form.elements[n]);
      fields.forEach((f) => { f.dataset.touched = 'true'; });
      const results = fields.map((f) => validateField(f)); // validate every field, not just the first
      const firstInvalid = fields[results.indexOf(false)];
      if (firstInvalid) { firstInvalid.focus(); return; }

      const data = new FormData(form);

      // Honeypot filled → almost certainly a bot. Pretend it worked.
      if (data.get('_gotcha') || data.get('botcheck')) { showSuccess(''); return; }

      if (FORM_ENDPOINT.includes('YOUR_FORM_ID')) {
        console.warn('Contact form: paste your Formspree form ID into FORM_ENDPOINT in js/config.js');
        status.innerHTML = `The contact form isn't connected yet. Please ${fiverrLink} for now.`;
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        });
        const json = await res.json().catch(() => ({}));
        // Formspree → res.ok; Web3Forms → json.success
        if (res.ok && json.success !== false) {
          showSuccess(data.get('name'));
          form.reset();
          fields.forEach((f) => { delete f.dataset.touched; f.removeAttribute('aria-invalid'); });
        } else {
          throw new Error(json.errors?.map((x) => x.message).join(', ') || json.message || `HTTP ${res.status}`);
        }
      } catch (err) {
        console.error('Contact form error:', err);
        status.innerHTML = `Sorry, your message didn't go through. Please try again in a moment, or ${fiverrLink}.`;
      } finally {
        setLoading(false);
      }
    });

    $('[data-form-reset]')?.addEventListener('click', () => {
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- Boot ---------- */
  renderTemplates();
  applyFiverrLinks();
  initHeader();
  initMobileMenu();
  initFilters();
  initReveal();
  initSpotlight();
  initTilt();
  initAutoPreview();
  initShowcase();
  initContactForm();
  initYear();
})();

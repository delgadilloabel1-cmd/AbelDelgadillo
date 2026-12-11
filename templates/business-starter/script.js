/* ==========================================================
   NORTHWIND & CO. - BUSINESS STARTER
   Mobile nav, header state, scroll reveal, stat counters,
   FAQ accordion, contact form, and the (demo-only) Brand kit.
   ========================================================== */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* ---------- MOBILE NAV ---------- */
  const toggle = $('[data-nav-toggle]');
  const menu = $('[data-nav-menu]');
  const setNav = (open, focusToggle) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    if (open) setTimeout(() => $('a', menu).focus(), reduced ? 80 : 260); // wait for the menu to render so the link is focusable
    else if (focusToggle) toggle.focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setNav(false, true);
  });
  document.addEventListener('click', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.nav')) setNav(false);
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', () => setNav(false));

  /* ---------- HEADER SHADOW + ACTIVE LINK ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = $$('.nav-list a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => {
          const on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* ---------- SCROLL REVEAL + STAT COUNTERS ---------- */
  const countUp = el => {
    const end = +el.dataset.count;
    if (reduced || !end) return;
    const t0 = performance.now(), dur = 1200;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        $$('[data-count]', en.target).forEach(countUp);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- FAQ ACCORDION ----------
     Buttons carry aria-expanded; Up/Down/Home/End move between questions. */
  const faq = $('[data-faq]');
  if (faq) {
    const buttons = $$('button[aria-controls]', faq);
    const setItem = (btn, open) => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.hidden = false;
        void panel.offsetHeight; // let the browser register the closed state before animating
        panel.classList.add('is-open');
      } else {
        panel.classList.remove('is-open');
        const done = () => { if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true; };
        reduced ? done() : setTimeout(done, 360);
      }
    };
    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => setItem(btn, btn.getAttribute('aria-expanded') !== 'true'));
      btn.addEventListener('keydown', e => {
        const map = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        buttons[(map[e.key] + buttons.length) % buttons.length].focus();
      });
    });
  }

  /* ---------- CONTACT FORM ----------
     No backend is wired up: submissions are simulated with a timeout.
     To connect Formspree (free): create a form at formspree.io, then replace
     the `await new Promise(...)` line in submit() with:

       const res = await fetch('https://formspree.io/f/FORM_ID', {
         method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
       });
       if (!res.ok) throw new Error('Network error');
  */
  const form = $('[data-contact-form]');
  if (form) {
    const success = $('[data-form-success]');
    const submitBtn = $('[data-submit]');
    const status = $('[data-form-status]');
    const rules = {
      name: v => v.trim().length >= 2 || 'Please tell us your name.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || (v.trim() ? 'That email looks incomplete. Mind checking it?' : 'We need an email so we can reply.'),
      service: v => !!v || 'Pick the option that fits best.',
      message: v => v.trim().length >= 10 || 'A sentence or two helps us prepare (10+ characters).'
    };
    const check = field => {
      const rule = rules[field.name];
      if (!rule) return true;
      const res = rule(field.value);
      const err = document.getElementById(field.id + '-err');
      const ok = res === true;
      field.setAttribute('aria-invalid', String(!ok));
      err.textContent = ok ? '' : res;
      return ok;
    };
    Object.keys(rules).forEach(n => {
      const f = form.elements[n];
      f.addEventListener('blur', () => { if (f.value) check(f); });
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fields = Object.keys(rules).map(n => form.elements[n]);
      const bad = fields.filter(f => !check(f));
      if (bad.length) {
        bad[0].focus();
        status.textContent = `Please fix ${bad.length} field${bad.length > 1 ? 's' : ''} before sending.`;
        return;
      }
      submitBtn.classList.add('is-loading');
      submitBtn.setAttribute('aria-busy', 'true');
      $('.btn-label', submitBtn).textContent = 'Sending...';
      try {
        await new Promise(r => setTimeout(r, 1100)); // replace with the Formspree fetch above
        $('[data-success-name]').textContent = form.elements.name.value.trim().split(/\s+/)[0];
        form.hidden = true;
        success.hidden = false;
        success.focus();
        status.textContent = '';
      } catch (err) {
        status.textContent = 'Sorry, something went wrong. Please email hello@northwindco.com.';
      } finally {
        submitBtn.classList.remove('is-loading');
        submitBtn.removeAttribute('aria-busy');
        $('.btn-label', submitBtn).textContent = 'Send message';
      }
    });
    $('[data-form-reset]').addEventListener('click', () => {
      form.reset();
      $$('[aria-invalid]', form).forEach(f => f.removeAttribute('aria-invalid'));
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ==========================================================
     DEMO ONLY: delete before delivery (BRAND KIT)
     Everything from here to "/DEMO ONLY" can be removed.
     ========================================================== */
  const kit = $('[data-kit]');
  if (!kit) return;
  const KEY = 'northwind-brandkit';
  const DEFAULTS = { brand: '#4F6BED', theme: 'light', radius: 12, font: 'jakarta', edits: false };
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: ignore */ } },
    clear() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
  };
  const saved = store.get();
  const state = Object.assign({}, DEFAULTS, saved || {});
  if (!saved) kit.classList.add('is-new');

  const fab = $('[data-kit-toggle]');
  const panel = $('[data-kit-panel]');
  const colorInput = $('[data-color-input]');
  const radius = $('[data-radius]');
  const radiusOut = $('[data-radius-out]');
  const themeSw = $('[data-theme-toggle]');
  const editSw = $('[data-edit-toggle]');
  const code = $('[data-kit-code]');
  const metaTheme = $('meta[name="theme-color"]');
  const FONTS = { jakarta: "'Plus Jakarta Sans'", serif: "'DM Serif Display'", grotesk: "'Space Grotesk'" };

  // Relative luminance -> pick the more readable text colour for buttons on --brand
  const lum = hex => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255]
      .map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); })
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  const contrastFor = hex => {
    const L = lum(hex);
    return 1.05 / (L + 0.05) >= (L + 0.05) / (lum('#1D2433') + 0.05) ? '#FFFFFF' : '#1D2433';
  };

  const apply = () => {
    const c = state.brand.toUpperCase();
    const contrast = contrastFor(c);
    root.style.setProperty('--brand', c);
    root.style.setProperty('--brand-contrast', contrast);
    // very light accents (e.g. saffron) need darker link text to stay readable
    if (lum(c) > 0.35) root.style.setProperty('--brand-text', 'color-mix(in oklab, var(--brand) 40%, var(--ink))');
    else root.style.removeProperty('--brand-text');
    root.style.setProperty('--radius', state.radius + 'px');
    root.dataset.theme = state.theme;
    root.dataset.headingFont = state.font;
    root.classList.toggle('show-edits', state.edits);
    metaTheme.setAttribute('content', c);

    $$('[data-color]', kit).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color.toUpperCase() === c)));
    colorInput.value = c.toLowerCase();
    radius.value = state.radius;
    radiusOut.textContent = state.radius + 'px';
    radius.setAttribute('aria-valuetext', state.radius + ' pixels');
    themeSw.setAttribute('aria-checked', String(state.theme === 'dark'));
    editSw.setAttribute('aria-checked', String(state.edits));
    const f = $(`input[name="kit-font"][value="${state.font}"]`, kit);
    if (f) f.checked = true;
    code.textContent = `--brand: ${c};\n--brand-contrast: ${contrast};\n--radius: ${state.radius}px;\n--font-heading: ${FONTS[state.font]};`;
  };
  const commit = () => {
    apply();
    store.set({ ...state, contrast: contrastFor(state.brand) });
  };
  apply();

  // open / close (non-modal panel: Esc or outside click closes, focus returns to the button)
  const setKit = open => {
    fab.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    kit.classList.remove('is-new');
    if (open) $('[data-kit-close]', panel).focus();
  };
  fab.addEventListener('click', () => setKit(panel.hidden));
  $('[data-kit-close]').addEventListener('click', () => { setKit(false); fab.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { setKit(false); fab.focus(); }
  });
  document.addEventListener('pointerdown', e => { if (!panel.hidden && !kit.contains(e.target)) setKit(false); });

  kit.addEventListener('click', e => {
    const sw = e.target.closest('[data-color]');
    if (sw) { state.brand = sw.dataset.color; commit(); }
  });
  colorInput.addEventListener('input', () => { state.brand = colorInput.value; commit(); });
  radius.addEventListener('input', () => { state.radius = +radius.value; commit(); });
  themeSw.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; commit(); });
  editSw.addEventListener('click', () => { state.edits = !state.edits; commit(); });
  $$('input[name="kit-font"]', kit).forEach(r => r.addEventListener('change', () => { state.font = r.value; commit(); }));
  $('[data-kit-reset]').addEventListener('click', () => {
    Object.assign(state, DEFAULTS);
    apply();
    store.clear();
  });
  const copyBtn = $('[data-kit-copy]');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code.textContent); copyBtn.textContent = 'Copied!'; }
    catch { copyBtn.textContent = 'Select + copy'; }
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
  });
  /* /DEMO ONLY */
})();

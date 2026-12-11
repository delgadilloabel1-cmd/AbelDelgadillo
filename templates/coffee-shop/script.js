/* Hearth Coffee · template script (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header shadow on scroll ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const setNav = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (open) setTimeout(() => { const first = $('a', nav); first && first.focus(); }, 60);
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && toggle.getAttribute('aria-expanded') === 'true') setNav(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setNav(false, true);
  });
  document.addEventListener('click', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('[data-header]')) setNav(false);
  });

  /* ---------- Hours: today + open-now badge ----------
     Edit HOURS to match the café. Index 0 = Sunday. Times are 24h decimals. */
  const HOURS = [[8, 15], [7, 18], [7, 18], [7, 18], [7, 21], [7, 18], [8, 17]];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = h => { const ap = h < 12 ? 'a.m.' : 'p.m.'; const hr = h % 12 || 12; const m = Math.round((h % 1) * 60); return hr + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap; };
  const now = new Date();
  const day = now.getDay();
  const t = now.getHours() + now.getMinutes() / 60;
  const [open, close] = HOURS[day];
  const isOpen = t >= open && t < close;
  const badge = $('[data-open-badge]');
  let msg;
  if (isOpen) msg = `Open now<span class="open-badge__long"> · till ${fmt(close)}</span>`;
  else if (t < open) msg = `Closed<span class="open-badge__long"> · opens ${fmt(open)}</span>`;
  else { const [nOpen] = HOURS[(day + 1) % 7]; msg = `Closed<span class="open-badge__long"> · back ${fmt(nOpen)}</span>`; }
  $('[data-open-text]').innerHTML = msg;
  badge.classList.add(isOpen ? 'is-open' : 'is-closed');
  $('[data-today-name]').textContent = DAYS[day];
  $('[data-today-hours]').textContent = `${fmt(open)} – ${fmt(close)}`;
  $('[data-today-note]').textContent = isOpen
    ? (close - t <= 1 ? 'Last call soon, come say hi!' : 'We\'re open. Come on in, the kettle\'s on.')
    : (t < open ? 'Still warming up the roaster. See you soon.' : 'Closed for the night. Pastries are dreaming.');
  const todayRow = $(`[data-hours] tr[data-day="${day}"]`);
  todayRow && todayRow.classList.add('is-today');

  /* ---------- Menu: tabs ---------- */
  const tabs = $$('[role="tab"]');
  const builder = $('[data-builder]');
  const selectTab = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    const key = $('#' + tab.getAttribute('aria-controls')).dataset.panel;
    builder.hidden = !(key === 'coffee' || key === 'tea');
    if (focus) tab.focus();
    applyDiet();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n], true); }
    });
  });

  /* ---------- Menu: size + milk pricing ---------- */
  const priced = $$('.item[data-base]').filter(li => $('[data-price]', li));
  const money = n => '$' + n.toFixed(2);
  const status = $('[data-price-status]');
  const updatePrices = (animate) => {
    const sizeEl = $('input[name="size"]:checked');
    const milkEl = $('input[name="milk"]:checked');
    const size = parseFloat(sizeEl.value);
    const milk = parseFloat(milkEl.value);
    priced.forEach(li => {
      const p = parseFloat(li.dataset.base) + ('sized' in li.dataset ? size : 0) + ('milk' in li.dataset ? milk : 0);
      const el = $('[data-price]', li);
      const txt = money(p);
      if (el.textContent !== txt) {
        el.textContent = txt;
        if (animate && !reduceMotion) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
      }
    });
    if (animate) status.textContent = `Prices updated: ${$('label[for="' + sizeEl.id + '"]').textContent.trim()}, ${milkEl.dataset.label}.`;
  };
  $$('input[name="size"], input[name="milk"]').forEach(r => r.addEventListener('change', () => updatePrices(true)));
  updatePrices(false);

  /* ---------- Menu: dietary filters ---------- */
  const chips = $$('[data-diet]');
  const empty = $('[data-empty]');
  const NAMES = { v: 'vegan', gf: 'gluten-free' };
  function applyDiet() {
    const active = chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.dataset.diet);
    $$('[data-panel]').forEach(panel => {
      let shown = 0;
      $$('.item', panel).forEach(li => {
        const tags = (li.dataset.tags || '').split(' ');
        const ok = active.every(a => tags.includes(a));
        li.hidden = !ok;
        if (ok) shown++;
      });
      const count = $(`[data-count="${panel.dataset.panel}"]`);
      count.textContent = active.length ? shown : '';
      panel.dataset.shown = shown;
    });
    const current = $('[data-panel]:not([hidden])');
    const none = current.dataset.shown === '0';
    empty.hidden = !none;
    current.classList.toggle('is-empty', none);
    $('[data-empty-filters]').textContent = active.map(a => NAMES[a]).join(' + ') || 'that';
  }
  chips.forEach(c => c.addEventListener('click', () => {
    c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
    applyDiet();
  }));
  $('[data-clear-diet]').addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
    applyDiet();
    chips[0].focus();
  });
  applyDiet();

  /* ---------- Gallery lightbox ---------- */
  const items = $$('.gram__item');
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]');
  let idx = 0, lastFocus = null;
  const show = i => {
    idx = (i + items.length) % items.length;
    const b = items[idx], img = $('img', b);
    const swap = () => {
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.alt;
      $('[data-lb-caption]').textContent = b.dataset.caption;
      $('[data-lb-likes]').textContent = b.dataset.likes;
      $('[data-lb-comments]').textContent = b.dataset.comments;
      $('[data-lb-count]').textContent = `${idx + 1} / ${items.length}`;
      lbImg.classList.remove('is-swapping');
    };
    if (lb.hidden || reduceMotion) swap();
    else { lbImg.classList.add('is-swapping'); setTimeout(swap, 160); }
  };
  const openLb = i => {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('[data-lb-close].lb-btn', lb).focus();
  };
  const closeLb = () => {
    lb.hidden = true;
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  items.forEach((b, i) => {
    $('img', b).alt && b.setAttribute('aria-label', `Open photo ${i + 1} of ${items.length}: ${$('img', b).alt}`);
    b.addEventListener('click', () => openLb(i));
  });
  $$('[data-lb-close]', lb).forEach(el => el.addEventListener('click', closeLb));
  $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
  $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    else if (e.key === 'Tab') {
      const f = $$('button', lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let x0 = null, y0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });

  /* ---------- Newsletter form ----------
     No backend yet: the submit is simulated. To connect Formspree, replace the
     setTimeout below with:
       fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
         .then(r => r.ok ? done() : Promise.reject())
         .catch(() => showError('Something went wrong. Please try again.'));
  */
  const form = $('[data-newsletter]');
  const email = $('#nl-email', form);
  const err = $('[data-error]', form);
  const btn = $('[data-submit]', form);
  const success = $('[data-success]');
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const showError = m => { err.textContent = m; email.setAttribute('aria-invalid', 'true'); };
  const clearError = () => { err.textContent = ''; email.removeAttribute('aria-invalid'); };
  email.addEventListener('input', () => { if (email.getAttribute('aria-invalid') && validEmail(email.value.trim())) clearError(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = email.value.trim();
    if (!v) { showError('We\'ll need your email to send the letter.'); email.focus(); return; }
    if (!validEmail(v)) { showError('That email looks a little off. Mind checking it? (like name@example.com)'); email.focus(); return; }
    clearError();
    btn.classList.add('is-loading');
    btn.setAttribute('aria-busy', 'true');
    $('.btn__text', btn).textContent = 'Licking the stamp…';
    setTimeout(() => {
      const name = $('#nl-name', form).value.trim();
      $('[data-success-name]').textContent = name ? ', ' + name : '';
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }, 900);
  });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-visible'));

  $('[data-year]').textContent = now.getFullYear();
})();

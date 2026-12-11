/* Maison Rosé · salon template script (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header + mobile nav ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 20);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const setNav = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', open);
    $('.nav-toggle__label', toggle).textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => $('a', nav).focus(), 50);
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && nav.classList.contains('is-open')) setNav(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false, true);
  });
  matchMedia('(min-width: 960px)').addEventListener('change', () => setNav(false));

  /* ---------- Service tabs ---------- */
  const tabs = $$('[role="tab"]');
  const selectTab = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      selectTab(tabs[(map[e.key] + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Ritual builder (selection summary) ---------- */
  const catalog = new Map();
  $$('.svc').forEach(li => {
    const panel = li.closest('[role="tabpanel"]');
    const name = $('.svc__name', li).textContent;
    catalog.set(li.dataset.id, { id: li.dataset.id, name, cat: panel.dataset.cat, min: +li.dataset.min, price: +li.dataset.price, li });
    $('.add', li).setAttribute('aria-label', `Add ${name} to your ritual`);
  });
  const picked = new Set();
  const fmt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
  const money = n => '$' + n.toLocaleString('en-US');

  const els = {
    items: $('[data-ritual-items]'), empty: $('[data-ritual-empty]'),
    time: $('[data-ritual-time]'), total: $('[data-ritual-total]'),
    book: $('[data-ritual-book]'), clear: $('[data-ritual-clear]'), live: $('[data-ritual-live]'),
    bar: $('[data-ritual-bar]'), barText: $('[data-ritual-bar-text]'),
    chips: $('[data-picked]'), select: $('[data-svc-select]'), hidden: $('[data-svc-hidden]')
  };

  // Fill the booking form's "Add a service" dropdown, grouped by category
  const groups = {};
  catalog.forEach(s => {
    if (!groups[s.cat]) { groups[s.cat] = document.createElement('optgroup'); groups[s.cat].label = s.cat; els.select.append(groups[s.cat]); }
    groups[s.cat].append(new Option(`${s.name} · from ${money(s.price)}`, s.id));
  });

  const bump = el => { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); };

  const render = (announce) => {
    const list = [...picked].map(id => catalog.get(id));
    const mins = list.reduce((a, s) => a + s.min, 0);
    const total = list.reduce((a, s) => a + s.price, 0);
    const n = list.length;

    catalog.forEach(s => {
      const on = picked.has(s.id);
      const btn = $('.add', s.li);
      btn.setAttribute('aria-pressed', on);
      btn.textContent = on ? 'Added' : 'Add';
      s.li.classList.toggle('is-picked', on);
      $$('option', els.select).forEach(o => { if (o.value === s.id) o.hidden = o.disabled = on; });
    });

    els.items.innerHTML = '';
    els.chips.innerHTML = '';
    list.forEach(s => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${s.name}<small>${s.cat} · ${fmt(s.min)}</small></span><span>${money(s.price)}</span><button type="button" class="ritual__remove" aria-label="Remove ${s.name}">×</button>`;
      $('button', li).addEventListener('click', () => { toggleSvc(s.id); (els.items.querySelector('button') || $('.add', s.li)).focus(); });
      els.items.append(li);

      const chip = document.createElement('li');
      chip.innerHTML = `<span>${s.name}</span><button type="button" aria-label="Remove ${s.name} from booking">×</button>`;
      $('button', chip).addEventListener('click', () => { toggleSvc(s.id); (els.chips.querySelector('button') || els.select).focus(); });
      els.chips.append(chip);
    });

    if (els.time.textContent !== (n ? fmt(mins) : '0 min')) { els.time.textContent = n ? fmt(mins) : '0 min'; bump(els.time); }
    if (els.total.textContent !== money(total)) { els.total.textContent = money(total); bump(els.total); }
    els.empty.hidden = n > 0;
    els.clear.hidden = !n;
    els.book.setAttribute('aria-disabled', !n);
    if (!n) els.book.tabIndex = -1; else els.book.removeAttribute('tabindex');
    els.hidden.value = list.map(s => s.name).join(', ');
    const summary = `${n} service${n === 1 ? '' : 's'} · ${fmt(mins)} · ${money(total)}`;
    els.barText.textContent = summary;
    els.bar.hidden = !n;
    if (announce) els.live.textContent = `${announce}. ${n ? summary : 'Your ritual is empty'}.`;
    if (n) clearError(els.select);
  };

  const toggleSvc = id => {
    const s = catalog.get(id);
    const adding = !picked.has(id);
    adding ? picked.add(id) : picked.delete(id);
    const btn = $('.add', s.li);
    btn.classList.remove('is-pop'); void btn.offsetWidth; btn.classList.add('is-pop');
    render(`${adding ? 'Added' : 'Removed'} ${s.name}`);
  };

  catalog.forEach(s => $('.add', s.li).addEventListener('click', () => toggleSvc(s.id)));
  els.clear.addEventListener('click', () => { picked.clear(); render('Cleared all services'); tabs.find(t => t.tabIndex === 0).focus(); });
  els.select.addEventListener('change', () => {
    if (els.select.value) { toggleSvc(els.select.value); els.select.value = ''; }
  });
  els.book.addEventListener('click', () => setTimeout(() => $('#bk-name').focus({ preventScroll: true }), reduce.matches ? 0 : 700));

  // Floating summary bar on small screens: visible while browsing the list, hidden when the card is on screen
  let inMenu = false, cardVisible = false;
  const syncBar = () => els.bar.classList.toggle('is-away', !inMenu || cardVisible);
  new IntersectionObserver(([e]) => { inMenu = e.isIntersecting; syncBar(); }).observe($('.menu__list'));
  new IntersectionObserver(([e]) => { cardVisible = e.isIntersecting; syncBar(); }, { threshold: .25 }).observe($('.ritual__card'));
  syncBar();
  render();

  /* ---------- "Book with ..." stylist shortcuts ---------- */
  const stylistSelect = $('#bk-stylist');
  $$('[data-book-stylist]').forEach(btn => btn.addEventListener('click', () => {
    stylistSelect.value = btn.dataset.bookStylist;
    $('#book').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
    setTimeout(() => stylistSelect.focus({ preventScroll: true }), reduce.matches ? 0 : 700);
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]'), lbCap = $('[data-lb-cap]');
  const looks = $$('.look__btn');
  let lbIndex = 0, lbReturn = null;
  const showLook = i => {
    lbIndex = (i + looks.length) % looks.length;
    const img = $('img', looks[lbIndex]);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = looks[lbIndex].dataset.caption;
  };
  looks.forEach((b, i) => b.addEventListener('click', () => {
    lbReturn = b; showLook(i); lb.showModal(); $('[data-lb-close]').focus();
  }));
  $('[data-lb-prev]').addEventListener('click', () => showLook(lbIndex - 1));
  $('[data-lb-next]').addEventListener('click', () => showLook(lbIndex + 1));
  $('[data-lb-close]').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lightbox__fig')) lb.close(); });
  lb.addEventListener('close', () => lbReturn && lbReturn.focus());
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showLook(lbIndex + 1);
    else if (e.key === 'ArrowLeft') showLook(lbIndex - 1);
    else if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking form ----------
     No backend is wired up. To connect Formspree, replace the setTimeout in the
     submit handler with:
       fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
         .then(r => r.ok ? showSuccess() : Promise.reject())
         .catch(() => showError('Something went wrong. Please call us on (555) 014-2290.'));
  */
  const form = $('[data-form]');
  const success = $('[data-success]');
  const submit = $('[data-submit]');
  const dateInput = $('#bk-date');
  const pad = n => String(n).padStart(2, '0');
  const now = new Date();
  dateInput.min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const errEl = input => document.getElementById(input.getAttribute('aria-describedby').split(' ').pop());
  const setError = (input, msg) => { input.setAttribute('aria-invalid', 'true'); errEl(input).textContent = msg; };
  function clearError(input) { input.removeAttribute('aria-invalid'); errEl(input).textContent = ''; }
  const parseDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };

  const rules = {
    'bk-name': v => v.trim().length < 2 ? 'Please tell us your name.' : '',
    'bk-email': v => !v.trim() ? 'We need an email to confirm your visit.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'That email looks a little off. Could you check it?' : '',
    'bk-phone': v => v.replace(/\D/g, '').length < 10 ? 'Please add a phone number with area code.' : '',
    'bk-services-add': () => picked.size ? '' : 'Choose at least one service, or add one from the menu above.',
    'bk-date': v => {
      if (!v) return 'Pick a day that suits you.';
      if (v < dateInput.min) return 'That day has already passed. Choose today or later.';
      const day = parseDate(v).getDay();
      if (day === 0) return 'We rest on Sundays. Could you choose another day?';
      if (day === 6 && form.time.value === 'Evening') return 'On Saturdays we close at 5. Morning or afternoon?';
      return '';
    }
  };
  const check = input => {
    const msg = rules[input.id](input.value);
    msg ? setError(input, msg) : clearError(input);
    return !msg;
  };
  Object.keys(rules).forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => { if (input.value || input.hasAttribute('aria-invalid')) check(input); });
    input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) check(input); });
  });
  dateInput.addEventListener('change', () => check(dateInput));
  $$('input[name="time"]').forEach(r => r.addEventListener('change', () => { if (dateInput.value) check(dateInput); }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(id => document.getElementById(id)).filter(i => !check(i));
    if (bad.length) { bad[0].focus(); return; }
    submit.classList.add('is-loading');
    submit.setAttribute('aria-busy', 'true');
    $('.form__submit-text', submit).firstChild.textContent = 'Sending';
    setTimeout(showSuccess, 1100);
  });

  function showSuccess() {
    const first = form.name.value.trim().split(/\s+/)[0];
    const d = parseDate(form.date.value).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const who = form.stylist.value === 'No preference' ? 'the perfect stylist' : form.stylist.value;
    $('[data-success-title]').textContent = `Thank you, ${first}.`;
    $('[data-success-body]').textContent = `Your ${picked.size > 1 ? 'ritual' : catalog.get([...picked][0]).name.toLowerCase()} is pencilled in for ${d}, ${form.time.value.toLowerCase()}, with ${who}. We'll email ${form.email.value.trim()} within a day to confirm. The kettle will be on.`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  $('[data-success-reset]').addEventListener('click', () => {
    form.reset();
    picked.clear(); render();
    submit.classList.remove('is-loading');
    submit.removeAttribute('aria-busy');
    $('.form__submit-text', submit).firstChild.textContent = 'Request my appointment';
    success.hidden = true; form.hidden = false;
    form.name.focus();
  });

  /* ---------- Opening hours: highlight today ---------- */
  const today = now.getDay();
  const row = $(`[data-hours] tr[data-day="${today}"]`);
  if (row) {
    row.classList.add('is-today');
    const h = now.getHours() + now.getMinutes() / 60;
    const open = +row.dataset.open, close = +row.dataset.close;
    $('[data-open-status]').textContent = !open ? 'Closed today. We reopen tomorrow at 10.'
      : h < open ? `Opening today at ${open > 12 ? open - 12 : open}am.`
      : h < close ? `Open now, until ${close - 12}pm.` : 'Closed for the evening. See you tomorrow.';
  }
  $('[data-year]').textContent = now.getFullYear();

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(r => io.observe(r));
  } else reveals.forEach(r => r.classList.add('is-in'));

  /* ---------- Soft parallax on layered images ---------- */
  const layers = $$('[data-parallax]');
  let ticking = false;
  const parallax = () => {
    ticking = false;
    if (reduce.matches) return;
    const vh = innerHeight;
    layers.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const offset = (r.top + r.height / 2 - vh / 2) * +el.dataset.parallax;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();
})();

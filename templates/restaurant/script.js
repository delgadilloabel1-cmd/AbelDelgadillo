/* Ember & Oak — template scripts (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Opening hours (edit here) ----------
     Day index: 0 = Sunday ... 6 = Saturday. [open, close] in 24h (decimals ok: 17.5 = 5:30 pm).
     Missing day = closed. */
  const HOURS = { 0: [16, 21], 2: [17, 22], 3: [17, 22], 4: [17, 22], 5: [17, 23], 6: [17, 23] };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MAX_DAYS_AHEAD = 60;

  const fmtTime = (h) => {
    const hh = Math.floor(h), m = Math.round((h - hh) * 60);
    return (hh % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (hh >= 12 ? ' pm' : ' am');
  };
  const isoDate = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  /* ---------- Footer year, season ---------- */
  const now0 = new Date();
  $$('[data-year]').forEach((el) => { el.textContent = now0.getFullYear(); });
  const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][now0.getMonth()];
  $$('[data-season]').forEach((el) => { el.textContent = season; });

  /* ---------- Live "open now" badge + today's row ---------- */
  function liveStatus() {
    const now = new Date();
    const day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    const today = HOURS[day];
    if (today && h >= today[0] && h < today[1]) {
      return { open: true, text: (today[1] - h <= 1 ? 'Closing soon' : 'Open now') + ' · until ' + fmtTime(today[1]) };
    }
    if (today && h < today[0]) return { open: false, text: 'Closed · opens today at ' + fmtTime(today[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (HOURS[d]) return { open: false, text: 'Closed · opens ' + (i === 1 ? 'tomorrow' : DAYS[d].slice(0, 3)) + ' at ' + fmtTime(HOURS[d][0]) };
    }
    return { open: false, text: 'Closed' };
  }
  function paintBadges() {
    const s = liveStatus();
    $$('[data-live-badge]').forEach((b) => {
      b.classList.toggle('is-open', s.open);
      b.classList.toggle('is-closed', !s.open);
      $('[data-live-text]', b).textContent = s.text;
    });
    $$('.hours tr').forEach((tr) => tr.classList.toggle('is-today', +tr.dataset.day === new Date().getDay()));
  }
  paintBadges();
  setInterval(paintBadges, 60000);

  /* ---------- Header + mobile nav ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const label = $('.nav-toggle__label', toggle);
  const setNav = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', open);
    label.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (open) setTimeout(() => $('a', nav).focus(), 60);
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') setNav(false, true);
    if (e.key === 'Tab') { // keep focus inside the open menu
      const items = [toggle, ...$$('a', nav)];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', (m) => { if (m.matches) setNav(false); });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-visible'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Menu tabs (WAI-ARIA tabs, automatic activation) ---------- */
  const tablist = $('[data-tabs]');
  const tabs = $$('[role="tab"]', tablist);
  const photo = $('[data-menu-photo]');
  const cap = $('[data-menu-cap]');
  let swapTimer;
  function selectTab(tab, { focus = false, updateHash = true } = {}) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (on && panel.hidden) {
        panel.hidden = false;
        if (!reduced) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
        // swap the side photo with a soft crossfade
        clearTimeout(swapTimer);
        photo.classList.add('is-swapping');
        swapTimer = setTimeout(() => {
          photo.src = panel.dataset.photo;
          cap.textContent = panel.dataset.cap;
          const done = () => photo.classList.remove('is-swapping');
          photo.complete ? done() : photo.addEventListener('load', done, { once: true });
        }, reduced ? 0 : 260);
      } else if (!on) panel.hidden = true;
    });
    if (focus) tab.focus();
    if (updateHash) history.replaceState(null, '', '#menu-' + tab.dataset.slug);
  }
  tabs.forEach((t) => t.addEventListener('click', () => selectTab(t)));
  tablist.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    selectTab(tabs[(next + tabs.length) % tabs.length], { focus: true });
  });
  const tabFromHash = () => {
    const t = location.hash.startsWith('#menu-') && tabs.find((x) => '#menu-' + x.dataset.slug === location.hash);
    if (t) { selectTab(t, { updateHash: false }); requestAnimationFrame(() => $('#menu').scrollIntoView()); }
  };
  tabFromHash();
  addEventListener('hashchange', tabFromHash);

  /* ---------- Gallery strip: drag to scroll with a mouse ---------- */
  const strip = $('[data-strip]');
  let drag = null;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; strip.classList.add('is-dragging'); }
    if (drag.moved) strip.scrollLeft = drag.left - dx;
  });
  addEventListener('pointerup', () => { if (drag) { strip.classList.remove('is-dragging'); drag = null; } });

  /* ---------- Reservation form ----------
     No backend is wired up: submission is simulated with a timeout.
     To connect Formspree, replace the setTimeout in onSubmit with:
       fetch('https://formspree.io/f/FORM_ID', {method:'POST', body:new FormData(form), headers:{Accept:'application/json'}})
         .then((r) => r.ok ? showTicket(data) : Promise.reject())
         .catch(() => { status.textContent = 'Sorry, something went wrong. Please call us.'; setLoading(false); });
  */
  const form = $('[data-booking]');
  const ticket = $('[data-ticket]');
  const status = $('[data-form-status]');
  const submit = $('[data-submit]');
  const btnLabel = $('.btn__label', submit);
  const F = form.elements;
  const party = F.party, date = F.date, time = F.time, notes = F.notes;
  const partyNote = $('[data-party-note]');
  const seats = $('[data-seats]');
  const noteText = partyNote.textContent;
  const minus = $('[data-step="-1"]', form), plus = $('[data-step="1"]', form);

  const today = startOfDay(new Date());
  const maxDate = new Date(today); maxDate.setDate(maxDate.getDate() + MAX_DAYS_AHEAD);
  date.min = isoDate(today);
  date.max = isoDate(maxDate);

  // Party size stepper
  function paintParty() {
    const n = Math.max(1, Math.min(10, parseInt(party.value, 10) || 1));
    minus.disabled = n <= 1;
    plus.disabled = n >= 10;
    seats.innerHTML = '<i></i>'.repeat(n);
    const max = parseInt(party.value, 10) >= 10;
    partyNote.classList.toggle('is-max', max);
    partyNote.textContent = max ? "That's our largest online booking. Bringing 11 or more? Call (555) 014-2290 and we'll set a long table." : noteText;
  }
  $$('[data-step]', form).forEach((b) => b.addEventListener('click', () => {
    const n = (parseInt(party.value, 10) || 1) + +b.dataset.step;
    party.value = Math.max(1, Math.min(10, n));
    paintParty();
    clearError(party);
  }));
  party.addEventListener('input', paintParty);
  paintParty();

  // Time slots for the chosen day (every 30 min, last seating 1 h before close)
  function buildSlots() {
    const prev = time.value;
    time.innerHTML = '';
    const add = (v, t) => time.add(new Option(t, v));
    if (!date.value || dateError()) { add('', date.value ? 'No seatings that day' : 'Pick a date first'); time.disabled = true; return; }
    const d = parseISO(date.value);
    const [open, close] = HOURS[d.getDay()];
    const now = new Date();
    const cutoff = isoDate(d) === isoDate(now) ? now.getHours() + now.getMinutes() / 60 + 0.5 : -1;
    const slots = [];
    for (let h = open; h <= close - 1; h += 0.5) if (h > cutoff) slots.push(h);
    if (!slots.length) { add('', 'Fully past for tonight'); time.disabled = true; return; }
    add('', 'Choose a time');
    slots.forEach((h) => add(String(h), fmtTime(h)));
    time.disabled = false;
    if (slots.map(String).includes(prev)) time.value = prev;
  }

  function dateError() {
    if (!date.value) return 'Pick a date for your visit.';
    const d = parseISO(date.value);
    if (d < today) return "That date has already passed. Choose today or later.";
    if (d > maxDate) return 'We open bookings sixty days ahead. Pick an earlier date.';
    if (!HOURS[d.getDay()]) return "We're closed on " + DAYS[d.getDay()] + 's, the fire rests. Try a Tuesday?';
    if (isoDate(d) === isoDate(new Date())) {
      const h = new Date().getHours() + new Date().getMinutes() / 60 + 0.5;
      if (h > HOURS[d.getDay()][1] - 1) return "Tonight's last seating has passed. How about tomorrow?";
    }
    return '';
  }

  const checks = {
    name: () => (F.name.value.trim().length < 2 ? 'Tell us the name for the booking.' : ''),
    email: () => (!F.email.value.trim() ? 'We need an email to send your confirmation.'
      : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim()) ? '' : 'That email looks incomplete, check for typos.'),
    phone: () => (F.phone.value.replace(/\D/g, '').length < 10 ? 'Add a phone number (10 digits) in case we need to reach you.' : ''),
    party: () => {
      const n = Number(party.value);
      if (!Number.isInteger(n) || n < 1) return 'Party size must be at least 1.';
      return n > 10 ? 'For 11 or more guests, please call us on (555) 014-2290.' : '';
    },
    date: dateError,
    time: () => (time.disabled ? '' : !time.value ? 'Choose a time for your table.' : ''),
  };

  function setError(el, msg) {
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $('#' + el.id + '-err').textContent = msg;
  }
  function clearError(el) { if (el.getAttribute('aria-invalid') === 'true') setError(el, checks[el.name]()); }

  date.addEventListener('change', () => {
    setError(date, dateError());
    buildSlots();
    if (time.getAttribute('aria-invalid') === 'true') setError(time, checks.time());
  });
  ['name', 'email', 'phone', 'party', 'time'].forEach((n) => {
    F[n].addEventListener('input', () => clearError(F[n]));
    F[n].addEventListener('change', () => clearError(F[n]));
    F[n].addEventListener('blur', () => { if (F[n].value) setError(F[n], checks[n]()); });
  });
  notes.addEventListener('input', () => { $('[data-count]').textContent = notes.value.length + ' / 300'; });

  function setLoading(on) {
    submit.classList.toggle('is-loading', on);
    submit.disabled = on;
    form.setAttribute('aria-busy', on);
    btnLabel.textContent = on ? 'Lighting the fire…' : 'Request my table';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(checks).forEach((n) => {
      const msg = checks[n]();
      setError(F[n], msg);
      if (msg && !first) first = F[n];
    });
    if (time.disabled && !checks.date()) { setError(date, 'No tables left that day. Try another date.'); first = first || date; }
    if (first) { status.textContent = 'Please fix the highlighted fields.'; first.focus(); return; }

    const d = parseISO(date.value);
    const data = {
      name: F.name.value.trim().split(/\s+/)[0],
      email: F.email.value.trim(),
      date: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      time: fmtTime(+time.value),
      party: party.value + (party.value === '1' ? ' guest' : ' guests'),
      notes: notes.value.trim(),
    };
    setLoading(true);
    status.textContent = 'Sending your request…';
    setTimeout(() => showTicket(data), 1400); // simulated network delay
  });

  function showTicket(d) {
    setLoading(false);
    $('[data-t-name]').textContent = d.name;
    $('[data-t-date]').textContent = d.date;
    $('[data-t-time]').textContent = d.time;
    $('[data-t-party]').textContent = d.party;
    $('[data-t-ref]').textContent = 'EO-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    $('[data-t-email]').textContent = d.email;
    $('[data-t-notes]').textContent = d.notes ? '“' + d.notes + '”' : '';
    form.hidden = true;
    ticket.hidden = false;
    status.textContent = '';
    ticket.focus();
    ticket.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }

  $('[data-again]').addEventListener('click', () => {
    form.reset();
    $$('[aria-invalid]', form).forEach((el) => setError(el, ''));
    $('[data-count]').textContent = '0 / 300';
    paintParty();
    buildSlots();
    ticket.hidden = true;
    form.hidden = false;
    F.name.focus();
  });
})();

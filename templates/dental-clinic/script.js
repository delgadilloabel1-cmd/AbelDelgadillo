/* Brightside Dental: template script (vanilla JS, no dependencies) */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header shadow on scroll ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const sos = $('[data-sos]');
  const setNav = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.nav-toggle__label').textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    sos && sos.classList.toggle('is-hidden', open);
    if (open) nav.querySelector('a').focus();
    else if (returnFocus) toggle.focus();
  };
  const isMobileNav = () => getComputedStyle(toggle).display !== 'none';
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && isMobileNav()) setNav(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setNav(false, true);
  });
  document.addEventListener('click', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('[data-nav], [data-nav-toggle]')) setNav(false);
  });

  /* ---------- Live "Open today" badge (reads the hours table) ---------- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = h => {
    const hr = Math.floor(h), min = Math.round((h - hr) * 60);
    const h12 = hr % 12 || 12;
    return h12 + (min ? ':' + String(min).padStart(2, '0') : '') + (hr < 12 ? 'am' : 'pm');
  };
  const hours = {};
  $$('[data-hours] tr').forEach(tr => {
    const d = +tr.dataset.day;
    hours[d] = tr.dataset.open ? { open: +tr.dataset.open, close: +tr.dataset.close, row: tr } : { row: tr };
  });
  const updateBadge = () => {
    const now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    const today = hours[day];
    if (today) today.row.classList.add('is-today');
    let text, open = false;
    if (today && today.open != null && h >= today.open && h < today.close) {
      open = true;
      text = today.close - h <= 1 ? `Open until ${fmt(today.close)} · closing soon` : `Open today until ${fmt(today.close)}`;
    } else if (today && today.open != null && h < today.open) {
      text = `Opens today at ${fmt(today.open)}`;
    } else {
      for (let i = 1; i <= 7; i++) {
        const n = hours[(day + i) % 7];
        if (n && n.open != null) { text = `Closed now · opens ${i === 1 ? 'tomorrow' : DAYS[(day + i) % 7]} at ${fmt(n.open)}`; break; }
      }
    }
    $$('[data-open-badge]').forEach(b => {
      b.classList.toggle('is-closed', !open);
      $('[data-open-text]', b).textContent = text;
    });
  };
  updateBadge();
  setInterval(updateBadge, 60000);

  /* ---------- Services tabs ---------- */
  const tablist = $('[data-tablist]');
  const tabs = $$('[role="tab"]', tablist);
  const selectTab = (tab, { focus = false, scroll = false } = {}) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (on) {
        const wasHidden = panel.hidden;
        panel.hidden = false;
        if (wasHidden && !reduceMotion.matches) {
          panel.classList.remove('is-entering');
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
        if (scroll) {
          const top = panel.getBoundingClientRect().top;
          if (top > innerHeight * 0.7) panel.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }
      } else panel.hidden = true;
    });
    if (focus) tab.focus();
  };
  tablist.addEventListener('click', e => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab, { scroll: true });
  });
  tablist.addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const map = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    selectTab(tabs[(map[e.key] + tabs.length) % tabs.length], { focus: true });
  });

  /* "Book this" buttons pre-select the reason in the form */
  $$('[data-book]').forEach(a => a.addEventListener('click', () => {
    const sel = $('#ap-reason');
    sel.value = a.dataset.book;
    sel.dispatchEvent(new Event('change'));
  }));

  /* ---------- FAQ accordion ---------- */
  $$('[data-accordion] .accordion__btn').forEach(btn => btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
  }));

  /* ---------- Appointment request form ----------
     No backend is wired up. To connect Formspree, create a form at formspree.io
     and replace the setTimeout in the submit handler with:
       fetch('https://formspree.io/f/FORM_ID', {
         method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
       }).then(r => r.ok ? showSuccess() : showError()).catch(showError);
  */
  const form = $('[data-appt-form]');
  const success = $('[data-success]');
  const submitBtn = $('[data-submit]');
  const status = $('[data-form-status]');
  let attempted = false;

  const rules = {
    name: () => form.name.value.trim().length >= 2 ? '' : 'Please tell us your name so we know who to greet.',
    phone: () => {
      const d = form.phone.value.replace(/\D/g, '');
      if (!d) return "We'll need a number to confirm your visit.";
      return d.length >= 10 ? '' : 'That number looks a little short. Mind double-checking it?';
    },
    email: () => {
      const v = form.email.value.trim();
      if (!v) return 'Add your email and we will send a confirmation there.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : "That email doesn't look quite right (e.g. name@example.com).";
    },
    reason: () => form.reason.value ? '' : 'Pick the closest option. "Something else" is fine too.',
    days: () => $$('input[name="days"]:checked', form).length ? '' : 'Choose at least one day that could work.',
    time: () => form.querySelector('input[name="time"]:checked') ? '' : 'Morning or afternoon? Either is great.'
  };
  const targets = {
    name: () => form.name, phone: () => form.phone, email: () => form.email, reason: () => form.reason,
    days: () => $('[data-days]', form), time: () => $('[data-time]', form)
  };
  const errorEl = key => $(`#ap-${key}-error`);

  const check = key => {
    const msg = rules[key]();
    const el = targets[key]();
    errorEl(key).textContent = msg;
    if (el.tagName === 'FIELDSET') el.classList.toggle('is-invalid', !!msg);
    else el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };

  // Re-validate as people fix things (only after a first submit attempt, so we don't nag)
  form.addEventListener('input', e => {
    if (!attempted) return;
    const key = e.target.name === 'days' ? 'days' : e.target.name;
    if (rules[key]) check(key);
  });
  form.addEventListener('change', e => {
    const key = e.target.name;
    if (attempted && rules[key]) check(key);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    attempted = true;
    const failed = Object.keys(rules).filter(k => !check(k));
    if (failed.length) {
      status.textContent = `Almost there: ${failed.length} ${failed.length === 1 ? 'field needs' : 'fields need'} a quick look.`;
      const first = targets[failed[0]]();
      (first.tagName === 'FIELDSET' ? first.querySelector('input') : first).focus();
      return;
    }
    submitBtn.classList.add('is-loading');
    submitBtn.setAttribute('aria-busy', 'true');
    $('.btn__label', submitBtn).textContent = 'Sending…';
    status.textContent = 'Sending your request…';
    setTimeout(showSuccess, 1200);
  });

  function showSuccess() {
    const first = form.name.value.trim().split(/\s+/)[0];
    $('[data-success-title]').textContent = `You're all set, ${first}!`;
    $('[data-success-gentle]').hidden = !form.nervous.checked;
    form.hidden = true;
    success.hidden = false;
    success.focus();
    status.textContent = '';
    submitBtn.classList.remove('is-loading');
    submitBtn.removeAttribute('aria-busy');
    $('.btn__label', submitBtn).textContent = 'Send my request';
  }

  $('[data-reset]').addEventListener('click', () => {
    form.reset();
    attempted = false;
    $$('[aria-invalid]', form).forEach(el => el.setAttribute('aria-invalid', 'false'));
    $$('.is-invalid', form).forEach(el => el.classList.remove('is-invalid'));
    $$('.field__error', form).forEach(el => (el.textContent = ''));
    success.hidden = true;
    form.hidden = false;
    form.name.focus();
  });

  /* ---------- Scroll reveal, current nav link, emergency pill ---------- */
  if ('IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); revealIO.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => revealIO.observe(el));

    const links = $$('.site-nav a[href^="#"]:not(.btn)');
    const navIO = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => {
        const on = l.getAttribute('href') === '#' + en.target.id;
        l.classList.toggle('is-current', on);
        on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
      });
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(l => { const s = $(l.getAttribute('href')); s && navIO.observe(s); });
    navIO.observe($('#top'));

    // Hide the emergency pill while the form or footer is on screen (they have their own phone links)
    const seen = new Set();
    const sosIO = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
      sos.classList.toggle('is-hidden', seen.size > 0 || toggle.getAttribute('aria-expanded') === 'true');
    });
    [$('#appointment'), $('.site-footer')].forEach(el => sosIO.observe(el));
  } else {
    $$('[data-reveal]').forEach(el => el.classList.add('is-visible'));
  }

  const yr = $('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();

/* Whitmore & Hale — template scripts (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header shadow + mobile nav ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const label = $('[data-nav-label]');
  const desktop = window.matchMedia('(min-width: 960px)');

  const setNav = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);
    label.textContent = open ? 'Close' : 'Menu';
    if (open) { const first = $('a', nav); first && first.focus(); }
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && !desktop.matches) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false, true);
    // keep focus inside the open mobile menu
    if (e.key === 'Tab' && nav.classList.contains('is-open')) {
      const items = [toggle, ...$$('a', nav)];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------- Credential count-up ---------- */
  const counters = $$('[data-count]');
  const fmt = (n, d) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const runCount = (el) => {
    const end = parseFloat(el.dataset.count), d = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(end * eased, d) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!reduced && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- Practice-area accordion ---------- */
  const acc = $('[data-accordion]');
  const triggers = $$('.acc__trigger', acc);
  const single = $('[data-acc-single]');

  const setItem = (btn, open) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    btn.closest('.acc__item').classList.toggle('is-open', open);
  };
  triggers.forEach((btn) => {
    if (btn.getAttribute('aria-expanded') === 'true') btn.closest('.acc__item').classList.add('is-open');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      if (open && single.checked) triggers.forEach((b) => b !== btn && setItem(b, false));
      setItem(btn, open);
    });
    // Arrow / Home / End move between headers
    btn.addEventListener('keydown', (e) => {
      const i = triggers.indexOf(btn);
      const map = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: triggers.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      triggers[(map[e.key] + triggers.length) % triggers.length].focus();
    });
  });
  // Turning "one at a time" back on collapses all but the first open item
  single.addEventListener('change', () => {
    if (!single.checked) return;
    let kept = false;
    triggers.forEach((b) => {
      if (b.getAttribute('aria-expanded') === 'true') { if (kept) setItem(b, false); kept = true; }
    });
  });
  const openArea = (id) => {
    const btn = triggers.find((b) => b.getAttribute('aria-controls') === id);
    if (!btn) return;
    if (single.checked) triggers.forEach((b) => b !== btn && setItem(b, false));
    setItem(btn, true);
  };
  // Footer links open the matching area
  $$('[data-open]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    openArea(a.dataset.open);
    const btn = document.getElementById(a.dataset.open + '-btn');
    btn.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    btn.focus({ preventScroll: true });
  }));

  /* ---------- Consultation form ----------
     No backend is wired up. To connect Formspree, replace the simulated
     timeout in `send()` with:
       fetch('https://formspree.io/f/FORM_ID', {
         method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
       }).then((r) => { if (!r.ok) throw new Error('Network'); });
     and show an error message in the catch. */
  const form = $('[data-consult-form]');
  const success = $('[data-success]');
  const status = $('[data-form-status]');
  const areaSelect = $('#cf-area');
  const msg = $('#cf-msg');
  const charCount = $('[data-count-chars]');

  // "Ask about ..." buttons prefill the practice area and jump to the form
  $$('[data-ask]').forEach((b) => b.addEventListener('click', () => {
    areaSelect.value = b.dataset.ask;
    clearError(areaSelect);
    $('#consultation').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(() => $('#cf-name').focus({ preventScroll: true }), reduced ? 0 : 600);
  }));

  msg.addEventListener('input', () => { charCount.textContent = msg.value.length; });

  const errEl = (el) => document.getElementById(
    el.type === 'radio' ? 'cf-contact-err' : el.getAttribute('aria-describedby').split(' ').pop());
  const setError = (el, text) => {
    const target = el.type === 'radio' ? el.closest('fieldset') : el;
    target.setAttribute('aria-invalid', 'true');
    errEl(el).textContent = text;
  };
  function clearError(el) {
    const target = el.type === 'radio' ? el.closest('fieldset') : el;
    target.removeAttribute('aria-invalid');
    errEl(el).textContent = '';
  }

  const rules = {
    name: (v) => v.trim().length < 2 ? 'Please tell us your name.' : '',
    email: (v) => !v.trim() ? 'Please add an email address so we can reply.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'That email looks incomplete. Please check it (e.g. name@example.com).' : '',
    phone: (v) => {
      const digits = v.replace(/\D/g, '');
      const method = (form.contact_method.value || '');
      if (!digits && (method === 'Phone' || method === 'Text')) return 'Please add a phone number so we can ' + (method === 'Text' ? 'text' : 'call') + ' you.';
      if (digits && (digits.length < 10 || digits.length > 15)) return 'Please enter a full phone number, including area code.';
      return '';
    },
    practice_area: (v) => !v ? 'Please choose the area closest to your situation (or "Not sure yet").' : '',
    contact_method: (v) => !v ? 'Please choose how you would like us to reach you.' : '',
    description: (v) => v.trim().length < 20 ? 'A sentence or two (at least 20 characters) helps us prepare.' : '',
    acknowledgement: (_, el) => !el.checked ? 'Please confirm you have read the notice above.' : ''
  };
  const fieldFor = (name) => name === 'contact_method' ? form.querySelector('input[name="contact_method"]') : form.elements[name];
  const validate = (name) => {
    const el = fieldFor(name);
    const value = name === 'contact_method' ? form.contact_method.value : el.value;
    const message = rules[name](value, el);
    message ? setError(el, message) : clearError(el);
    return !message;
  };

  // Validate on blur once touched, re-validate live while fixing
  Object.keys(rules).forEach((name) => {
    const els = name === 'contact_method' ? $$('input[name="contact_method"]', form) : [form.elements[name]];
    els.forEach((el) => {
      el.addEventListener('blur', () => { if (el.dataset.touched && name !== 'contact_method') validate(name); });
      el.addEventListener('input', () => { el.dataset.touched = '1'; if (el.getAttribute('aria-invalid') === 'true' || el.closest('[aria-invalid="true"]')) validate(name); });
      el.addEventListener('change', () => {
        el.dataset.touched = '1';
        if (name === 'contact_method') { validate(name); if (form.phone.getAttribute('aria-invalid') || form.phone.value) validate('phone'); }
        else if (el.getAttribute('aria-invalid') === 'true') validate(name);
      });
    });
  });

  const send = () => new Promise((resolve) => setTimeout(resolve, 1400));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.classList.contains('is-loading')) return;
    const results = Object.keys(rules).map((n) => [n, validate(n)]);
    const firstBad = results.find(([, ok]) => !ok);
    if (firstBad) {
      const count = results.filter(([, ok]) => !ok).length;
      status.textContent = count + (count === 1 ? ' field needs' : ' fields need') + ' attention.';
      fieldFor(firstBad[0]).focus();
      return;
    }
    // Honeypot: silently "succeed" for bots
    const isBot = !!form.company.value;

    const btn = $('[data-submit]', form);
    const btnLabel = $('.form__submit-label', btn);
    form.classList.add('is-loading');
    btn.setAttribute('aria-disabled', 'true');
    btnLabel.textContent = 'Sending securely…';
    status.textContent = 'Sending your request…';

    if (!isBot) await send();

    const first = form.elements.namedItem('name').value.trim().split(/\s+/)[0];
    $('[data-success-name]').textContent = first ? ', ' + first : '';
    const method = form.contact_method.value;
    $('[data-success-method]').textContent = method === 'Text' ? 'text message' : method === 'Phone' ? 'phone' : 'email';
    $('[data-success-ref]').textContent = 'W&H-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));

    form.classList.remove('is-loading');
    btn.removeAttribute('aria-disabled');
    btnLabel.textContent = 'Request my consultation';
    form.hidden = true;
    success.hidden = false;
    requestAnimationFrame(() => success.classList.add('is-shown'));
    success.focus();
    status.textContent = '';
  });

  $('[data-reset]').addEventListener('click', () => {
    form.reset();
    charCount.textContent = '0';
    $$('[data-touched]', form).forEach((el) => delete el.dataset.touched);
    Object.keys(rules).forEach((n) => clearError(fieldFor(n)));
    success.classList.remove('is-shown');
    success.hidden = true;
    form.hidden = false;
    $('#cf-name').focus();
  });

  /* ---------- Footer year ---------- */
  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

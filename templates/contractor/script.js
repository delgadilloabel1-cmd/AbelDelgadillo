/* Forge Build Co. — template script (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile nav ---------- */
  const toggle = $('[data-nav-toggle]');
  const menu = $('[data-nav-menu]');
  const setMenu = (open, focusToggle) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    toggle.querySelector('.nav__toggle-label').textContent = open ? 'Close' : 'Menu';
    if (open) menu.querySelector('a').focus();
    else if (focusToggle) toggle.focus();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a') && menu.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false, true);
  });
  matchMedia('(min-width: 960px)').addEventListener('change', () => setMenu(false));

  /* ---------- Tape-measure scroll progress ---------- */
  const tape = $('[data-tape]');
  const tapeRead = $('[data-tape-read]');
  const fmtInches = total => {
    const ft = Math.floor(total / 12), inch = Math.floor(total % 12);
    return ft ? `${ft}′-${inch}″` : `${inch}″`;
  };
  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    tape.style.width = (p * 100).toFixed(2) + '%';
    tapeRead.textContent = fmtInches(p * 240); // the page "measures" 20 feet
    tapeRead.style.opacity = p > 0.02 ? 1 : 0;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Scroll reveals ---------- */
  const reveals = $$('.reveal');
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-in'));

  /* ---------- Before / after slider ---------- */
  const BA = [
    { b: 'before-kitchen-oak.jpg', a: 'after-kitchen-white-island.jpg',
      bAlt: 'Before: cramped 1980s galley kitchen with yellowed cabinets, laminate counters and a coil-top range',
      aAlt: 'After: bright white kitchen with a quartz island, black counter stools and pendant lights',
      name: 'The Hollis Kitchen', loc: 'Oakmont Ave, Cedar Falls', dur: '6 weeks', budget: '$54k–$60k',
      scope: 'Gutted to studs, moved the sink to a new island, upgraded to a 200A panel, added pendants on their own circuit.' },
    { b: 'before-bathroom-dated.jpg', a: 'after-bathroom-glass-shower.jpg',
      bAlt: 'Before: tired hall bath with a shower curtain, chipped pedestal sink and builder-grade tile',
      aAlt: 'After: walk-in glass shower, floating quartz vanity and matte black fixtures',
      name: 'Pine Street Hall Bath', loc: 'Pine St, Ashford', dur: '3.5 weeks', budget: '$22k–$26k',
      scope: 'Tub-to-shower conversion with frameless glass, flood-tested waterproofing, heated floor and a new exhaust fan ducted outside.' },
    { b: 'before-addition-framing.jpg', a: 'after-addition-great-room.jpg',
      bAlt: 'Before: the new addition at framing stage with open stud walls and lumber on the subfloor',
      aAlt: 'After: finished great room with a wood feature wall, gray sectional and glass doors to the yard',
      name: 'Ridge Road Great Room', loc: 'Ridge Rd, Stone Ridge', dur: '14 weeks', budget: '$185k–$200k',
      scope: '480 sq ft rear addition: steel beam opening into the old living room, vaulted ceiling, slab-on-grade with radiant heat.' }
  ];
  const ba = $('[data-ba]');
  const range = $('[data-ba-range]');
  const imgB = $('[data-ba-before]'), imgA = $('[data-ba-after]');
  const rB = $('[data-ba-readout-b]'), rA = $('[data-ba-readout-a]');
  const setPos = v => {
    v = Math.max(0, Math.min(100, Math.round(v)));
    ba.style.setProperty('--pos', v + '%');
    range.value = v;
    range.setAttribute('aria-valuetext', `${v}% before, ${100 - v}% after`);
    rB.textContent = v; rA.textContent = 100 - v;
    ba.dataset.near = v < 12 ? 'before' : v > 88 ? 'after' : '';
  };
  const fromPointer = e => {
    const r = ba.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  };
  ba.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    ba.classList.remove('is-hint');
    ba.setPointerCapture(e.pointerId);
    ba.classList.add('is-dragging');
    fromPointer(e);
  });
  ba.addEventListener('pointermove', e => { if (ba.classList.contains('is-dragging')) fromPointer(e); });
  const endDrag = () => ba.classList.remove('is-dragging');
  ba.addEventListener('pointerup', endDrag);
  ba.addEventListener('pointercancel', endDrag);
  range.addEventListener('input', () => setPos(+range.value));
  range.addEventListener('focus', () => ba.classList.toggle('is-focus', range.matches(':focus-visible')));
  range.addEventListener('blur', () => ba.classList.remove('is-focus'));
  // Clicking anywhere on the frame should give keyboard users the slider too
  ba.addEventListener('pointerup', () => range.focus({ preventScroll: true }));

  // A one-time "nudge" when the slider first appears, hinting that it moves
  if (!reduced && 'IntersectionObserver' in window) {
    const hio = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      hio.disconnect();
      ba.classList.add('is-hint');
      const seq = [62, 38, 50];
      seq.forEach((v, i) => setTimeout(() => { if (ba.classList.contains('is-hint')) setPos(v); }, 350 + i * 520));
      setTimeout(() => ba.classList.remove('is-hint'), 350 + seq.length * 520);
    }, { threshold: 0.6 });
    hio.observe(ba);
  }

  const panel = $('[data-ba-panel]');
  const tabs = $$('[role="tab"]', $('[data-ba-tabs]'));
  const selectTab = (i, focus) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    panel.setAttribute('aria-labelledby', tabs[i].id);
    const d = BA[i];
    imgB.src = 'images/' + d.b; imgB.alt = d.bAlt;
    imgA.src = 'images/' + d.a; imgA.alt = d.aAlt;
    $$('[data-ba-f]', panel).forEach(el => { el.textContent = d[el.dataset.baF]; });
    ba.classList.remove('is-swapping'); void ba.offsetWidth; ba.classList.add('is-swapping');
    setPos(50);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', e => {
      const k = e.key; let n = null;
      if (k === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(n, true); }
    });
  });
  // Warm the cache for the other pairs once the page is idle
  addEventListener('load', () => setTimeout(() => BA.slice(1).forEach(d => { new Image().src = 'images/' + d.b; new Image().src = 'images/' + d.a; }), 1500));

  /* ---------- Gallery filter ---------- */
  const jobs = $$('.job');
  const chips = $$('[data-filter]');
  const empty = $('[data-empty]');
  const status = $('[data-filter-status]');
  const applyFilter = f => {
    let n = 0;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === f)));
    jobs.forEach(j => {
      const show = f === 'all' || j.dataset.cat === f;
      j.hidden = !show;
      if (show) { n++; j.style.animation = 'none'; void j.offsetWidth; j.style.animation = ''; }
    });
    $('[data-gallery]').dataset.active = f;
    empty.hidden = n > 0;
    status.textContent = `Showing ${n} project${n === 1 ? '' : 's'}`;
  };
  chips.forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
  $('[data-reset-filter]').addEventListener('click', () => { applyFilter('all'); chips[0].focus(); });

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lb]');
  const lbImg = $('[data-lb-img]');
  const lbFields = { title: $('[data-lb-title]'), loc: $('[data-lb-loc]'), dur: $('[data-lb-dur]'), budget: $('[data-lb-budget]') };
  const lbCount = $('[data-lb-count]');
  let set = [], idx = 0, opener = null;
  const pad = n => String(n).padStart(2, '0');
  const show = i => {
    if (!set.length) return;
    idx = (i + set.length) % set.length;
    const btn = set[idx], img = btn.querySelector('img');
    lbImg.classList.remove('is-switching'); void lbImg.offsetWidth; lbImg.classList.add('is-switching');
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbImg.width = img.width; lbImg.height = img.height;
    Object.keys(lbFields).forEach(k => { lbFields[k].textContent = btn.dataset[k]; });
    lbCount.textContent = `${pad(idx + 1)} / ${pad(set.length)}`;
  };
  const focusables = () => $$('button, [href], [tabindex]:not([tabindex="-1"])', lb).filter(el => !el.disabled && el.offsetParent !== null);
  const openLb = btn => {
    set = jobs.filter(j => !j.hidden).map(j => j.querySelector('.job__btn'));
    opener = btn;
    show(set.indexOf(btn));
    lb.hidden = false;
    document.body.classList.add('lb-open');
    $('.lb__close', lb).focus();
  };
  const closeLb = () => {
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    if (opener) opener.focus();
  };
  $$('.job__btn').forEach(b => b.addEventListener('click', () => openLb(b)));
  $$('[data-lb-close]', lb).forEach(b => b.addEventListener('click', closeLb));
  $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
  $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      const f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // swipe on touch
  let sx = null;
  lbImg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lbImg.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  /* ---------- Stat count-up ---------- */
  const counters = $$('[data-count]');
  const fmt = (n, sep) => sep ? n.toLocaleString('en-US') : String(n);
  if (!reduced && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1200;
      if (!end) return;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(end * eased), el.dataset.sep);
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0';
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- Estimate form ----------
     No backend is wired up: submission is simulated with a timeout.
     To connect Formspree, create a form at formspree.io and replace the
     setTimeout block in `submit` below with:
       fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
         .then(r => r.ok ? done() : fail())
         .catch(fail);
  */
  const form = $('[data-form]');
  const success = $('[data-success]');
  const submitBtn = $('[data-submit]');
  const rules = {
    name: v => v.trim().length >= 2 || 'Tell us who we’re talking to.',
    phone: v => v.replace(/\D/g, '').length >= 10 || 'We need a 10-digit number to call you back.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'That email doesn’t look right. Check for typos.',
    zip: v => /^\d{5}$/.test(v.trim()) || 'Five digits, please. It tells us which crew is closest.',
    project: v => !!v || 'Pick the closest match. We’ll sort out details later.',
    details: v => v.trim().length >= 15 || 'Give us a little more to go on (15+ characters).'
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
  Object.keys(rules).forEach(name => {
    const f = form.elements[name];
    f.addEventListener('blur', () => { if (f.value || f.getAttribute('aria-invalid')) check(f); });
    f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(n => form.elements[n]).filter(f => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    submitBtn.classList.add('is-loading');
    submitBtn.setAttribute('aria-busy', 'true');
    submitBtn.querySelector('.btn__label').textContent = 'Sending…';
    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.removeAttribute('aria-busy');
      submitBtn.querySelector('.btn__label').textContent = 'Request my estimate';
      $('[data-ticket]').textContent = '#FB-' + (2600 + Math.floor(Math.random() * 400));
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }, 1100);
  });
  $('[data-again]').addEventListener('click', () => {
    form.reset();
    $$('[aria-invalid]', form).forEach(f => f.removeAttribute('aria-invalid'));
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  const yr = $('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();

/* Lena Moreau · Photographer template. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');

  /* ---------- Header: hairline on scroll + studio clock ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const clock = $('[data-clock]');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/New_York' }).format(new Date());
  };
  tick(); setInterval(tick, 30000);

  /* ---------- Mobile navigation ---------- */
  const menuBtn = $('[data-menu-btn]'), nav = $('[data-nav]'), menuLabel = $('[data-menu-label]');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    menuLabel.textContent = open ? 'Close' : 'Menu';
    if (open) setTimeout(() => $('a', nav).focus(), 60);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Hero crossfade (pausable; off under reduced motion) ---------- */
  const heroImgs = $$('.hero__img'), bars = $$('.hero__progress i');
  const pauseBtn = $('[data-hero-pause]');
  let slide = 0, timer = null, paused = reduced;
  const showSlide = i => {
    heroImgs[slide].classList.remove('is-active'); bars[slide].classList.remove('is-active');
    slide = (i + heroImgs.length) % heroImgs.length;
    const img = heroImgs[slide];
    img.loading = 'eager';
    img.classList.add('is-active'); bars[slide].classList.add('is-active');
    $('[data-hero-caption]').innerHTML = img.dataset.caption;
    $('[data-hero-exif]').innerHTML = img.dataset.exif;
  };
  const play = () => { clearInterval(timer); if (!paused) timer = setInterval(() => showSlide(slide + 1), 6500); };
  const setPaused = p => {
    paused = p; pauseBtn.setAttribute('aria-pressed', p); pauseBtn.textContent = p ? 'Play' : 'Pause'; play();
  };
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  setPaused(paused);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else play(); });

  /* ---------- Gallery: blur-up loading ---------- */
  const masonry = $('[data-masonry]');
  const shots = $$('.shot', masonry);
  shots.forEach(s => {
    const img = $('img', s);
    const done = () => img.classList.add('is-loaded');
    img.complete && img.naturalWidth ? done() : img.addEventListener('load', done, { once: true });
  });

  /* ---------- Masonry: grid rows of 4px, each item spans its own height ---------- */
  const ROW = 4;
  const layout = () => {
    const gap = parseFloat(getComputedStyle(masonry).columnGap) || 0;
    masonry.classList.add('is-laid');
    shots.forEach(s => {
      if (s.hidden) return;
      s.style.gridRowEnd = 'auto';
      const h = s.getBoundingClientRect().height;
      s.style.gridRowEnd = 'span ' + Math.ceil((h + gap) / ROW);
    });
  };
  let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }).observe(masonry);
  document.fonts && document.fonts.ready.then(layout);

  /* ---------- Filters ---------- */
  const filters = $$('[data-filter]'), status = $('[data-filter-status]'), empty = $('[data-empty]');
  let current = 'all', filterTimer;
  const applyFilter = cat => {
    if (cat === current) return;
    current = cat;
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === cat));
    const match = s => cat === 'all' || s.dataset.cat === cat;
    const count = shots.filter(match).length;
    status.textContent = count ? `Showing ${count} of ${shots.length}` : 'No photographs in this category yet';
    clearTimeout(filterTimer);
    const swap = () => {
      let i = 0;
      shots.forEach(s => {
        s.classList.remove('is-hiding', 'is-entering');
        s.hidden = !match(s);
        if (!s.hidden && !reduced) { s.style.setProperty('--i', i++); void s.offsetWidth; s.classList.add('is-entering'); }
      });
      empty.hidden = count > 0;
      layout();
    };
    if (reduced) return swap();
    shots.forEach(s => { if (!s.hidden) s.classList.add('is-hiding'); });
    filterTimer = setTimeout(swap, 300);
  };
  filters.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $('[data-filter-reset]').addEventListener('click', () => { applyFilter('all'); filters[0].focus(); });
  masonry.addEventListener('animationend', e => e.target.classList.remove('is-entering'));

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lightbox]'), lbImg = $('[data-lb-img]'), strip = $('[data-lb-strip]');
  const outside = [header, $('#main'), $('.footer')];
  let list = [], idx = 0, trigger = null, swapTimer;
  const fullCache = {};
  const preload = s => { if (s && !fullCache[s.dataset.full]) { const im = new Image(); im.src = s.dataset.full; fullCache[s.dataset.full] = im; } };

  const render = (dir = 0) => {
    const s = list[idx], thumb = $('img', s);
    $('[data-lb-current]').textContent = pad(idx + 1);
    $('[data-lb-total]').textContent = pad(list.length);
    $('[data-lb-no]').textContent = $('.shot__no', s).textContent;
    $('[data-lb-title]').textContent = s.dataset.title;
    $('[data-lb-place]').textContent = `${s.dataset.place}, ${s.dataset.year}`;
    $('[data-lb-exif]').textContent = s.dataset.exif;
    $('[data-lb-cat]').textContent = s.dataset.cat;
    $$('span', strip).forEach((f, i) => f.classList.toggle('is-current', i === idx));

    clearTimeout(swapTimer);
    const put = () => {
      const full = s.dataset.full, cached = fullCache[full];
      lbImg.alt = thumb.alt;
      if (cached && cached.complete && cached.naturalWidth) {
        lbImg.src = full; lbImg.classList.remove('is-low');
      } else {
        lbImg.src = thumb.currentSrc || thumb.src; lbImg.classList.add('is-low');
        const im = new Image();
        im.onload = () => { if (list[idx] === s) { lbImg.src = full; lbImg.classList.remove('is-low'); } };
        im.src = full; fullCache[full] = im;
      }
      lbImg.style.setProperty('--dir', `${-dir * 24}px`);
      requestAnimationFrame(() => lbImg.classList.remove('is-out'));
      preload(list[(idx + 1) % list.length]);
      preload(list[(idx - 1 + list.length) % list.length]);
    };
    if (dir && !reduced) {
      lbImg.style.setProperty('--dir', `${dir * 24}px`);
      lbImg.classList.add('is-out');
      swapTimer = setTimeout(put, 220);
    } else put();
  };
  const go = d => { idx = (idx + d + list.length) % list.length; render(d); };

  const open = shot => {
    list = shots.filter(s => !s.hidden);
    idx = list.indexOf(shot);
    trigger = document.activeElement;
    strip.innerHTML = '';
    list.forEach((s, i) => {
      const f = document.createElement('span');
      f.style.backgroundImage = `url("${$('img', s).getAttribute('src')}")`;
      f.addEventListener('click', () => { const d = i > idx ? 1 : -1; idx = i; render(d); });
      strip.append(f);
    });
    lb.hidden = false;
    outside.forEach(el => el.inert = true);
    document.body.classList.add('lb-open');
    render();
    requestAnimationFrame(() => lb.classList.add('is-open'));
    $('[data-lb-close]').focus();
    hideCrosshair();
  };
  const close = () => {
    lb.classList.remove('is-open');
    outside.forEach(el => el.inert = false);
    document.body.classList.remove('lb-open');
    setTimeout(() => { lb.hidden = true; lbImg.removeAttribute('src'); }, reduced ? 0 : 320);
    if (trigger) trigger.focus();
  };

  masonry.addEventListener('click', e => { const b = e.target.closest('.shot__btn'); if (b) open(b.closest('.shot')); });
  $('[data-lb-close]').addEventListener('click', close);
  $('[data-lb-prev]').addEventListener('click', () => go(-1));
  $('[data-lb-next]').addEventListener('click', () => go(1));
  $('[data-lb-stage]').addEventListener('click', e => { if (e.target === e.currentTarget) close(); });

  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Tab') {
      const f = $$('button', lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });

  // swipe
  let sx = null, sy = 0;
  const stage = $('[data-lb-stage]');
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* ---------- Crosshair cursor over the gallery (fine pointer, motion OK) ---------- */
  const cross = $('[data-crosshair]'), crossLabel = $('[data-crosshair-label]');
  let cx = 0, cy = 0, cRaf = 0;
  function hideCrosshair() { cross.classList.remove('is-on'); }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    root.classList.add('has-crosshair');
    masonry.addEventListener('pointermove', e => {
      const shot = e.target.closest('.shot__btn');
      if (!shot) return hideCrosshair();
      cx = e.clientX; cy = e.clientY;
      crossLabel.textContent = `${$('.shot__no', shot.parentNode).textContent} · View`;
      cross.classList.add('is-on');
      if (!cRaf) cRaf = requestAnimationFrame(() => { cross.style.transform = `translate(${cx}px, ${cy}px)`; cRaf = 0; });
    });
    masonry.addEventListener('pointerleave', hideCrosshair);
    addEventListener('scroll', hideCrosshair, { passive: true });
  }

  /* ---------- Scroll reveals ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(r => io.observe(r));
  } else reveals.forEach(r => r.classList.add('is-in'));

  /* ---------- Inquiry form ----------
     No backend is wired up. To connect Formspree, replace the setTimeout in
     the submit handler with:
       fetch('https://formspree.io/f/FORM_ID', {
         method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
       }).then(r => r.ok ? showSuccess() : showError())
  */
  const form = $('[data-form]'), submit = $('[data-submit]'), submitLabel = $('[data-submit-label]');
  const typeSel = $('#f-type'), dateIn = $('#f-date');
  dateIn.min = new Date().toISOString().slice(0, 10);

  $$('[data-session]').forEach(a => a.addEventListener('click', () => {
    typeSel.value = a.dataset.session;
    setTimeout(() => typeSel.focus({ preventScroll: true }), reduced ? 0 : 600);
  }));

  const rules = {
    name: v => v.trim().length >= 2 || 'Please tell me your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'That email doesn’t look quite right.',
    session: v => !!v || 'Choose the kind of session you have in mind.',
    date: v => !v || v >= dateIn.min || 'That date has already passed.',
    message: v => v.trim().length >= 10 || 'A sentence or two, please (10+ characters).'
  };
  const check = el => {
    const res = rules[el.name](el.value);
    const err = $('#' + el.getAttribute('aria-describedby'));
    const bad = res !== true;
    el.setAttribute('aria-invalid', bad);
    err.textContent = bad ? res : '';
    return !bad;
  };
  const fields = $$('input, select, textarea', form);
  fields.forEach(el => {
    el.addEventListener('blur', () => { if (el.value || el.getAttribute('aria-invalid')) check(el); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    submit.setAttribute('aria-busy', 'true'); submit.disabled = true;
    submitLabel.textContent = 'Sending…';
    setTimeout(() => {
      const first = $('#f-name').value.trim().split(/\s+/)[0];
      $('[data-success-title]').textContent = `Thank you, ${first}.`;
      form.classList.add('is-sent');
      const ok = $('[data-success]'); ok.hidden = false; ok.focus();
      form.reset();
      submit.removeAttribute('aria-busy'); submit.disabled = false; submitLabel.textContent = 'Send inquiry';
    }, 1100);
  });
})();

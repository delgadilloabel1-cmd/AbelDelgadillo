/* Launchpad landing page: vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header: scrolled state + mobile menu ---------- */
  const header = $('[data-header]');
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open, returnFocus) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (open) setTimeout(() => $('a', nav).focus(), 60); // wait for visibility transition
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  document.addEventListener('click', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = (el.closest('.bento, .steps, .quotes, .plans') ? (i % 3) * 80 : 0) + 'ms';
      io.observe(el);
    });
  } else reveals.forEach(el => el.classList.add('is-visible'));

  /* ---------- Hero phone: habits that really toggle ---------- */
  const habits = $$('[data-habit]');
  const ring = $('[data-ring]');
  const ringLabel = $('[data-ring-label]');
  const habitCount = $('[data-habit-count]');
  const updateHabits = () => {
    const done = habits.filter(h => h.getAttribute('aria-pressed') === 'true').length;
    ring.style.setProperty('--p', done / habits.length);
    ring.classList.toggle('is-complete', done === habits.length);
    ringLabel.textContent = `${done}/${habits.length}`;
    habitCount.textContent = done === habits.length ? 'All done. Legend.' : `${done} of ${habits.length} done`;
  };
  habits.forEach(h => h.addEventListener('click', () => {
    const on = h.getAttribute('aria-pressed') !== 'true';
    h.setAttribute('aria-pressed', String(on));
    h.classList.remove('just-done');
    if (on) { void h.offsetWidth; h.classList.add('just-done'); }
    updateHabits();
  }));
  updateHabits();

  // Focus timer ticks down in the hero phone (decorative)
  const timer = $('[data-timer]');
  if (timer && !reduceMotion.matches) {
    let secs = 24 * 60 + 12;
    setInterval(() => {
      secs = secs <= 0 ? 25 * 60 : secs - 1;
      timer.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    }, 1000);
  }

  /* ---------- Bento: cursor-following glow (fine pointers only) ---------- */
  if (matchMedia('(pointer: fine)').matches) {
    $$('[data-glow]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
      card.addEventListener('pointerenter', () => card.classList.add('is-glowing'));
      card.addEventListener('pointerleave', () => card.classList.remove('is-glowing'));
    });
  }

  /* ---------- Streaks heatmap (generated, deterministic) ---------- */
  const heat = $('[data-heat]');
  if (heat) {
    const pattern = '01232102332132233313203323313332334';
    heat.innerHTML = [...pattern].map((l, i) => `<span data-l="${i === pattern.length - 1 ? 4 : l}"></span>`).join('');
  }

  /* ---------- Preview tabs (ARIA tabs, arrow keys / Home / End) ---------- */
  const tablist = $('[data-tabs]');
  if (tablist) {
    const tabs = $$('[role="tab"]', tablist);
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const map = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        select(tabs[(map[e.key] + tabs.length) % tabs.length], true);
      });
    });
  }

  /* ---------- Pricing toggle (role="switch") with animated prices ---------- */
  const sw = $('[data-billing]');
  if (sw) {
    const billing = sw.closest('.billing');
    const status = $('[data-billing-status]');
    const labels = $$('[data-bill-set]');
    const tween = (el, to) => {
      const from = parseFloat(el.textContent) || 0;
      if (from === to || reduceMotion.matches) { el.textContent = to; return; }
      const start = performance.now(), dur = 450;
      el.classList.add('is-ticking');
      const step = now => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(from + (to - from) * eased);
        if (t < 1) requestAnimationFrame(step); else el.classList.remove('is-ticking');
      };
      requestAnimationFrame(step);
    };
    const setBilling = yearly => {
      const mode = yearly ? 'yearly' : 'monthly';
      sw.setAttribute('aria-checked', String(yearly));
      billing.classList.toggle('is-yearly', yearly);
      labels.forEach(l => l.classList.toggle('is-active', l.dataset.billSet === mode));
      $$('[data-price]').forEach(el => tween(el, +el.dataset[mode]));
      $$('[data-note]').forEach(el => {
        el.textContent = el.dataset[mode];
        el.classList.remove('is-changed'); void el.offsetWidth; el.classList.add('is-changed');
      });
      status.textContent = yearly ? 'Showing yearly prices: Pro $5 a month, Team $10 per user a month. 2 months free.' : 'Showing monthly prices: Pro $6 a month, Team $12 per user a month.';
    };
    sw.addEventListener('click', () => setBilling(sw.getAttribute('aria-checked') !== 'true'));
    labels.forEach(l => l.addEventListener('click', () => setBilling(l.dataset.billSet === 'yearly')));
    labels[0].classList.add('is-active');
  }

  /* ---------- FAQ accordion (single open) ---------- */
  const acc = $('[data-accordion]');
  if (acc) {
    const items = $$('.faq__item', acc);
    items.forEach(item => {
      const btn = $('.faq__q', item);
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        items.forEach(other => {
          const b = $('.faq__q', other);
          const on = other === item && open;
          b.setAttribute('aria-expanded', String(on));
          other.classList.toggle('is-open', on);
        });
      });
    });
  }

  /* ---------- Waitlist forms ----------
     No backend yet. To connect Formspree, replace the setTimeout in submit() with:
       fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
         .then(r => r.ok ? showSuccess() : showError('Something went wrong. Please try again.'))
     (FORM_ID comes from your Formspree dashboard.) */
  let spot = 1284;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const confetti = origin => {
    if (reduceMotion.matches) return;
    const r = origin.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    const colors = ['#8B7CFF', '#3EE6C4', '#F1EFFF', '#B6ABFF', '#FFC56B'];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('i');
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % colors.length]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 80}ms`;
      if (i % 3 === 0) p.style.borderRadius = '50%';
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1300);
  };

  $$('[data-waitlist]').forEach(form => {
    const input = $('input[type="email"]', form);
    const error = document.getElementById(input.id + '-error');
    const success = $('[data-success]', form);
    const btn = $('button[type="submit"]', form);

    const showError = msg => {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = msg;
      form.classList.remove('shake'); void form.offsetWidth;
      if (!reduceMotion.matches) form.classList.add('shake');
      input.focus();
    };
    const clearError = () => { input.removeAttribute('aria-invalid'); error.textContent = ''; };
    input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid') && emailRe.test(input.value.trim())) clearError(); });

    const showSuccess = () => {
      const n = spot++;
      form.classList.remove('is-loading');
      form.removeAttribute('aria-busy');
      btn.disabled = false;
      form.classList.add('is-done');
      success.innerHTML = `<span class="success__badge"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-rocket"/></svg></span>
        <span><span class="success__title">You're <b>#${n.toLocaleString('en-US')}</b> in line. Liftoff!</span>
        <span class="success__text">Check ${input.value.trim().replace(/[<>&"]/g, '')} for a confirmation. Share Launchpad with a friend to jump 10 spots.</span></span>`;
      success.hidden = false;
      success.focus();
      confetti(success);
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return showError('Pop in your email so we can save your spot.');
      if (!emailRe.test(v)) return showError("Hmm, that doesn't look like an email. Try name@domain.com.");
      clearError();
      form.classList.add('is-loading');
      form.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      setTimeout(showSuccess, 1100); // simulate network request
    });
  });

  /* ---------- Footer year ---------- */
  const y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();

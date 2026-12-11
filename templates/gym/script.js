/* IRONCLAD — gym template scripts (vanilla, no dependencies) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header state + mobile nav ---------- */
  const header = $('[data-header]');
  const burger = $('[data-burger]');
  const nav = $('[data-nav]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open, returnFocus) => {
    burger.setAttribute('aria-expanded', String(open));
    $('.burger__label', burger).textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', nav).focus();
    else if (returnFocus) burger.focus();
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (!nav.classList.contains('is-open')) return;
    if (e.key === 'Escape') setMenu(false, true);
    if (e.key === 'Tab') { // keep focus inside the open menu
      const f = [burger, ...$$('a', nav)], i = f.indexOf(document.activeElement);
      const n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
      e.preventDefault(); f[n].focus();
    }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Cursor-reactive neon underline (desktop) ---------- */
  const line = $('[data-nav-line]');
  const links = $$('.nav__list a');
  let active = null;
  const moveLine = a => {
    if (!a) return line.classList.remove('is-on');
    const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    line.style.width = r.width + 'px';
    line.style.transform = `translateX(${r.left - n.left}px)`;
    line.classList.add('is-on');
  };
  links.forEach(a => {
    a.addEventListener('pointerenter', () => moveLine(a));
    a.addEventListener('focus', () => moveLine(a));
    // Stretch toward the cursor while hovering: the line leans where you point
    a.addEventListener('pointermove', e => {
      const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
      const pull = ((e.clientX - r.left) / r.width - .5) * 14;
      line.style.transform = `translateX(${r.left - n.left + pull}px)`;
    });
  });
  $('.nav__list').addEventListener('pointerleave', () => moveLine(active));
  // Scroll-spy keeps the line under the current section
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      active = links.find(a => a.hash === '#' + en.target.id) || null;
      links.forEach(a => a.classList.toggle('is-active', a === active));
      if (!$('.nav__list:hover')) moveLine(active);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });
  spy.observe($('#top'));
  addEventListener('resize', () => moveLine(active));

  /* ---------- Scroll reveal + count-up ---------- */
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const countUp = el => {
    const end = +el.dataset.count;
    if (reduce) return (el.textContent = fmt(end));
    const t0 = performance.now(), dur = 1600;
    const tick = () => { const t = performance.now();
      const p = Math.min(Math.max((t - t0) / dur, 0), 1);
      el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      $$('[data-count]', en.target).forEach(countUp);
      obs.unobserve(en.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- Class schedule ---------- */
  // time | class | type | coach | intensity 1-5 | spots left (of 16)
  const DATA = [
    ['5:30 AM|Barbell Basics|strength|Theo V.|3|6', '6:30 AM|Engine Room|hiit|Marcus B.|5|2', '12:00 PM|Lunch Hour Mitts|boxing|Dana R.|4|9', '5:30 PM|Heavy Triples|strength|Theo V.|4|0', '6:30 PM|Burn Box|hiit|Jin P.|5|4', '7:30 PM|Hips Don\'t Lie|mobility|Rae L.|1|11'],
    ['6:00 AM|Sweat Debt|hiit|Marcus B.|4|7', '7:00 AM|Pressing Matters|strength|Sasha K.|3|5', '12:15 PM|Reset 40|mobility|Rae L.|2|12', '5:00 PM|Fundamentals: Fists|boxing|Dana R.|3|3', '6:30 PM|Squat Club|strength|Theo V.|5|1'],
    ['5:30 AM|Barbell Basics|strength|Sasha K.|3|8', '6:30 AM|Engine Room|hiit|Jin P.|5|5', '12:00 PM|Lunch Hour Mitts|boxing|Dana R.|4|6', '5:30 PM|Deadlift Day|strength|Theo V.|5|2', '6:30 PM|Tabata Torture|hiit|Marcus B.|5|0', '7:15 PM|Bag Rounds|boxing|Leo M.|4|7', '8:00 PM|Long Hold Stretch|mobility|Rae L.|1|14'],
    ['6:00 AM|Sweat Debt|hiit|Marcus B.|4|9', '7:00 AM|Shoulder Armor|mobility|Rae L.|2|10', '12:15 PM|Pull Strength|strength|Sasha K.|3|6', '6:00 PM|Sparring Prep|boxing|Dana R.|5|3'],
    ['5:30 AM|Barbell Basics|strength|Theo V.|3|7', '6:30 AM|Friday Flush|hiit|Jin P.|4|3', '12:00 PM|Lunch Hour Mitts|boxing|Leo M.|3|8', '5:00 PM|Max Out Friday|strength|Theo V.|5|1', '6:00 PM|Fight Night Conditioning|boxing|Dana R.|5|4'],
    ['8:00 AM|Saturday Grinder|hiit|Marcus B.|5|0', '9:00 AM|Big Three|strength|Sasha K.|4|5', '10:15 AM|Open Pads|boxing|Dana R.|3|10', '11:30 AM|Mobility Lab|mobility|Rae L.|2|13'],
    ['9:00 AM|Sunday Strongman|strength|Theo V.|4|6', '10:30 AM|Partner WOD|hiit|Jin P.|4|8', '12:00 PM|Slow Sunday Flow|mobility|Rae L.|1|15', '1:00 PM|Technique Hour|boxing|Leo M.|2|11']
  ].map(day => day.map(r => {
    const [time, name, type, coach, lvl, spots] = r.split('|');
    return { time, name, type, coach, lvl: +lvl, spots: +spots };
  }));
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const TYPE = { strength: ['Strength', '#39FF14'], hiit: ['HIIT', '#FF3B30'], boxing: ['Boxing', '#F5F5F0'], mobility: ['Mobility', '#8C8C86'] };
  const todayIdx = (new Date().getDay() + 6) % 7;

  const daysEl = $('[data-days]'), list = $('[data-list]'), panel = $('[data-panel]');
  const empty = $('[data-empty]'), countLabel = $('[data-count-label]');
  const chips = $$('[data-filters] .chip');
  let day = todayIdx, type = 'all';

  daysEl.innerHTML = DAYS.map((d, i) => `
    <button type="button" class="day" role="tab" id="tab-${i}" aria-controls="sched-panel"
      aria-selected="${i === day}" tabindex="${i === day ? 0 : -1}" aria-label="${d}${i === todayIdx ? ' (today)' : ''}">
      ${i === todayIdx ? '<span class="day__today" aria-hidden="true">TODAY</span>' : ''}
      <span class="day__name" aria-hidden="true">${d.slice(0, 3)}</span>
      <span class="day__n" aria-hidden="true">${DATA[i].length} CLS</span>
    </button>`).join('');
  const tabs = $$('[role="tab"]', daysEl);
  panel.id = 'sched-panel';

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const render = () => {
    panel.setAttribute('aria-labelledby', 'tab-' + day);
    const rows = DATA[day].filter(c => type === 'all' || c.type === type);
    const label = type === 'all' ? 'classes' : TYPE[type][0] + ' classes';
    countLabel.innerHTML = `<strong>${rows.length}</strong> ${rows.length === 1 ? label.replace(/es$/, '') : label} on ${DAYS[day]}`;
    empty.hidden = rows.length > 0;
    if (!rows.length) $('[data-empty-text]').textContent = `No ${TYPE[type][0]} on ${DAYS[day]}. Try another day, or take what's on the board.`;
    list.innerHTML = rows.map((c, i) => {
      const [tname, color] = TYPE[c.type];
      const [hm, ap] = c.time.split(' ');
      const spots = c.spots === 0 ? '<span class="cls__spots is-full">Full</span>'
        : `<span class="cls__spots${c.spots <= 3 ? ' is-low' : ''}">${c.spots} spot${c.spots > 1 ? 's' : ''} left</span>`;
      const meter = `<span class="meter" data-level="${c.lvl}" role="img" aria-label="Intensity ${c.lvl} of 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= c.lvl ? 'on' : ''}"></i>`).join('')}</span>`;
      const slot = `${DAYS[day].slice(0, 3)} ${c.time}, ${c.name}`;
      return `<li class="cls" style="--i:${i};--c:${color}">
        <p class="cls__time">${hm}<small>${ap}</small></p>
        <div><p class="cls__name">${esc(c.name)}</p><p class="cls__tag">${tname}</p></div>
        <p class="cls__meta"><span class="cls__coach">${esc(c.coach)}</span>${meter}${spots}</p>
        <button type="button" class="cls__book" data-slot="${esc(slot)}"${c.spots === 0 ? ' data-full' : ''}>${c.spots === 0 ? 'Join waitlist' : 'Grab a spot'}<span class="visually-hidden">: ${esc(c.name)} at ${c.time}</span></button>
      </li>`;
    }).join('');
  };

  const selectDay = (i, focus) => {
    day = (i + 7) % 7;
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === day)); t.tabIndex = n === day ? 0 : -1; });
    if (focus) tabs[day].focus();
    render();
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => selectDay(i)));
  daysEl.addEventListener('keydown', e => {
    const k = { ArrowRight: day + 1, ArrowDown: day + 1, ArrowLeft: day - 1, ArrowUp: day - 1, Home: 0, End: 6 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    selectDay(k, true);
  });
  const setType = t => {
    type = t;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.type === t)));
    render();
  };
  chips.forEach(c => c.addEventListener('click', () => setType(c.dataset.type)));
  $('[data-reset]').addEventListener('click', () => { setType('all'); chips[0].focus(); });

  // "Grab a spot" pre-fills the free pass form
  const classInput = $('#f-class');
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-slot]');
    if (!b) return;
    classInput.value = b.dataset.slot + (b.hasAttribute('data-full') ? ' (waitlist)' : '');
    $('#pass').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => $('#f-name').focus({ preventScroll: true }), reduce ? 0 : 600);
  });
  render();

  /* ---------- Pricing toggle ---------- */
  const billing = $('[data-billing]');
  const opts = $$('[data-period]', billing);
  const live = $('[data-billing-live]');
  const tickPrice = (el, to) => {
    const from = +el.textContent, plan = el.closest('.plan');
    if (reduce || from === to) return (el.textContent = to);
    const t0 = performance.now(), dur = 450;
    plan.classList.add('is-ticking');
    const step = () => { const t = performance.now();
      const p = Math.min(Math.max((t - t0) / dur, 0), 1);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else plan.classList.remove('is-ticking');
    };
    requestAnimationFrame(step);
  };
  const setPeriod = period => {
    opts.forEach(o => o.setAttribute('aria-pressed', String(o.dataset.period === period)));
    billing.classList.toggle('is-yearly', period === 'yearly');
    $$('[data-price]').forEach(el => tickPrice(el, +el.dataset[period]));
    $$('[data-bill]').forEach(el => (el.textContent = el.dataset[period]));
    live.textContent = period === 'yearly' ? 'Showing yearly prices, 20 percent off.' : 'Showing monthly prices.';
  };
  opts.forEach(o => o.addEventListener('click', () => setPeriod(o.dataset.period)));

  /* ---------- Free pass form ----------
     No backend yet. To connect Formspree, create a form at formspree.io and
     replace the setTimeout below with:
       fetch('https://formspree.io/f/FORM_ID', {
         method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
       }).then(r => r.ok ? showSuccess() : showError());
  */
  const form = $('[data-form]');
  const success = $('[data-success]');
  const submit = $('[data-submit]');
  const rules = {
    name: v => v.trim().length >= 2 || 'Tell us your name. First and last.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || (v.trim() ? 'That email looks off. Check it.' : 'We need an email to send your pass.'),
    phone: v => !v.trim() || v.replace(/\D/g, '').length >= 10 || 'Phone needs at least 10 digits, or leave it blank.',
    goal: v => !!v || 'Pick a goal. Any goal.'
  };
  const check = input => {
    const res = rules[input.name](input.value);
    const err = $('#' + input.id + '-err');
    input.setAttribute('aria-invalid', String(res !== true));
    err.textContent = res === true ? '' : res;
    return res === true;
  };
  Object.keys(rules).forEach(n => {
    const el = form.elements[n];
    el.addEventListener('blur', () => { if (el.value || el.getAttribute('aria-invalid')) check(el); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (submit.classList.contains('is-loading')) return;
    const bad = Object.keys(rules).map(n => form.elements[n]).filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    submit.classList.add('is-loading');
    submit.setAttribute('aria-disabled', 'true');
    $('.form__label', submit).textContent = 'Issuing pass';
    setTimeout(() => {
      $('[data-code]').textContent = 'IC-' + String(Math.floor(1000 + Math.random() * 9000));
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }, 1100);
  });

  $('[data-year]').textContent = new Date().getFullYear();
})();

/* Apex Motors — inventory filters, finance calculator, test-drive form */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
root.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const num = s => +String(s).replace(/[^\d.]/g, '') || 0;

/* ---------- Inventory data (edit me) ---------- */
/* ---------- Inventory (edit me) ----------
   One car per line: stock|year|make|model|trim|price|miles|fuel|transmission|body|badge (C = Certified, N = New)|image file|alt text */
const CARS = `
A2291|2023|Tesla|Model 3|Long Range AWD|38900|14200|Electric|Automatic|Sedan|C|tesla-model-3-white|White Tesla Model 3 on a coastal hillside
B1408|2022|Honda|CR-V|EX-L|29450|28640|Gas|Automatic|SUV|C|honda-crv-white|White Honda CR-V on a wet road below snowy hills
C3307|2021|Toyota|Tacoma|TRD Off-Road|36750|41300|Gas|Automatic|Truck||toyota-tacoma-tan|Tan lifted Toyota Tacoma pickup
C3352|2023|Toyota|Camry|SE Hybrid|28900|12800|Hybrid|Automatic|Sedan|C|toyota-camry-gray|Gray Toyota Camry in a dark garage
D0719|2020|Volkswagen|Golf|TSI Hatch|18400|46200|Gas|Manual|Hatchback||volkswagen-polo-teal|Teal Volkswagen hatchback under a blue sky
E5050|2019|Ford|Mustang|GT Premium|31200|33900|Gas|Manual|Coupe||ford-mustang-black|Black Ford Mustang GT, front view
E5112|2022|Ford|Explorer|XLT 4WD|33600|31050|Gas|Automatic|SUV|C|ford-explorer-white|White Ford Explorer parked by the water
F8801|2021|BMW|M5|Competition|79900|22400|Gas|Automatic|Sedan|C|bmw-m5-white|White BMW M5 on a palm-lined road
F8846|2020|BMW|430i|Coupe M Sport|32800|38700|Gas|Automatic|Coupe||bmw-4-series-blue|Blue BMW 4 Series coupe by a modern building
G2610|2018|Chevrolet|Camaro|2SS|27500|52100|Gas|Manual|Coupe||chevrolet-camaro-blue|Blue Chevrolet Camaro on a desert road
H0007|2024|Audi|RS 7|Sportback|118500|3200|Gas|Automatic|Sedan|N|audi-rs7-white|White Audi RS 7 on a mountain road at dusk
J4420|2022|Mercedes-Benz|AMG GT|Coupe|96400|9800|Gas|Automatic|Coupe|C|mercedes-amg-gt-yellow|Yellow Mercedes-AMG GT on an open road
`.trim().split('\n').map(l => {
  const [id, year, make, model, trim, price, miles, fuel, trans, body, badge, img, alt] = l.split('|');
  return { id, year: +year, make, model, trim, price: +price, miles: +miles, fuel, trans, body, badge, img, alt };
});
const ICON = { Electric: 'bolt', Hybrid: 'leaf', Gas: 'fuel' };
const pmt = (p, apr, n) => { const r = apr / 1200; return p <= 0 ? 0 : r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; };
const est = c => pmt(c.price * .9, 6.9, 60);
const label = c => `${c.year} ${c.make} ${c.model}`;

/* ---------- Build cards ---------- */
const grid = $('[data-grid]');
const use = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const cardEls = new Map();
CARS.forEach(c => {
  const li = document.createElement('li');
  li.className = 'car';
  li.innerHTML = `<div class="car-media"><img src="images/${c.img}.jpg" alt="${c.alt}" width="800" height="533" loading="lazy" decoding="async">${c.badge ? `<span class="ribbon${c.badge == 'N' ? ' ribbon--new">New' : '">Certified'}</span>` : ''}<span class="stk mono">STK #${c.id}</span></div><div class="car-body"><div class="car-title"><div><span class="car-year">${c.year}</span><h3>${c.make} ${c.model}</h3><p class="car-trim">${c.trim}</p></div><p class="car-price"><b>${money(c.price)}</b><small>est. ${money(est(c))}/mo*</small></p></div><ul class="specs" role="list" aria-label="Specs"><li>${use(ICON[c.fuel])}${c.fuel}</li><li>${use('gear')}${c.trans}</li><li>${use('odo')}<span class="mono">${c.miles.toLocaleString('en-US')}</span>&nbsp;mi</li></ul><div class="car-actions"><button class="btn btn--dark" type="button" data-calc-car="${c.id}">${use('calc')}<span class="v-lg">Calculate </span>payment<span class="sr-only"> for ${label(c)}</span></button><button class="btn btn--ghost" type="button" data-drive-car="${c.id}">Test drive<span class="sr-only"> the ${label(c)}</span></button></div></div>`;
  cardEls.set(c.id, li);
});

/* ---------- Make options (chips + selects) ---------- */
const makes = [...new Set(CARS.map(c => c.make))].sort();
const chipBox = $('[data-make-chips]');
makes.forEach(m => {
  chipBox.insertAdjacentHTML('beforeend', `<label class="chip"><input type="radio" name="make" value="${m}"><span>${m}</span></label>`);
  $('[data-make-options]').add(new Option(m, m));
});
const carSel = $('[data-car-options]');
CARS.forEach(c => carSel.add(new Option(`${label(c)} · ${money(c.price)}`, c.id)));
carSel.add(new Option('Not sure yet, show me a few', 'any'));

/* ---------- Filtering ---------- */
const form = $('[data-filters]');
const priceIn = $('#f-price');
const priceOut = $('[data-price-out]');
const count = $('[data-count]');
const empty = $('[data-empty]');
const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');

function render(animate = true) {
  const f = new FormData(form);
  const make = f.get('make'), max = +f.get('price'), yr = +f.get('year'), body = f.get('body'), sort = f.get('sort');
  priceOut.textContent = max >= +priceIn.max ? 'Any' : money(max);
  fill(priceIn);
  const list = CARS.filter(c => (make === 'all' || c.make === make) && c.price <= max && c.year >= yr && (body === 'all' || c.body === body));
  const [key, dir] = sort.split('-');
  const k = { price: 'price', year: 'year', miles: 'miles' }[key];
  list.sort((a, b) => dir === 'asc' ? a[k] - b[k] : b[k] - a[k]);
  grid.replaceChildren(...list.map((c, i) => {
    const el = cardEls.get(c.id);
    el.classList.remove('is-entering');
    if (animate && !reduced) { void el.offsetWidth; el.style.setProperty('--i', i); el.classList.add('is-entering'); }
    return el;
  }));
  count.innerHTML = `Showing <b class="mono">${list.length}</b> of ${CARS.length} vehicles`;
  empty.hidden = list.length > 0;
}
form.addEventListener('input', () => render());
form.addEventListener('submit', e => e.preventDefault());
const setFilters = ({ make = 'all', price = priceIn.max, year = '0', body = 'all' } = {}) => {
  const r = $(`[name="make"][value="${CSS.escape(make)}"]`, form); if (r) r.checked = true;
  priceIn.value = price; form.year.value = year; form.body.value = body;
  render();
};
$$('[data-reset]').forEach(b => b.addEventListener('click', () => { setFilters(); form.sort.value = 'price-asc'; render(); $('input[name="make"]', form).focus(); }));
render(false);

/* Hero quick search → filters */
$('[data-quick-search]').addEventListener('submit', e => {
  e.preventDefault();
  const q = e.target;
  setFilters({ make: q.make.value, price: q.budget.value, body: q.body.value });
  $('#inventory').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  setTimeout(() => $('input[name="make"]:checked', form).focus({ preventScroll: true }), reduced ? 0 : 700);
});

/* ---------- Finance calculator ---------- */
const calc = $('[data-calc]');
const payEl = $('[data-pay]');
const note = $('[data-calc-note]');
const vehicleTag = $('[data-calc-vehicle]');
const aprIn = $('#c-apr');
const arc = $('[data-gauge-arc]');
const needle = $('[data-gauge-needle]');
const GMAX = 2000;

// Gauge ticks + labels drawn once
const ticks = $('[data-gauge-ticks]');
let t = '';
for (let i = 0; i <= 20; i++) {
  const a = Math.PI * (1 - i / 20), major = i % 5 === 0;
  const r1 = 102, r2 = major ? 110 : 106, cx = 120, cy = 130;
  t += `<line class="g-tick${major ? ' g-tick--major' : ''}" x1="${cx + r1 * Math.cos(a)}" y1="${cy - r1 * Math.sin(a)}" x2="${cx + r2 * Math.cos(a)}" y2="${cy - r2 * Math.sin(a)}"/>`;
  if (major) t += `<text class="g-num" text-anchor="middle" x="${cx + 70 * Math.cos(a)}" y="${cy - 70 * Math.sin(a) + 3}">${i ? '$' + (i / 20 * GMAX / 1000) + 'k' : '$0'}</text>`;
}
ticks.innerHTML = t;

let shown = 0, raf;
const tween = to => {
  cancelAnimationFrame(raf);
  if (reduced) { shown = to; payEl.textContent = money(to); return; }
  const from = shown, t0 = performance.now();
  const step = now => {
    const p = Math.min((now - t0) / 600, 1), e = 1 - Math.pow(1 - p, 3);
    shown = from + (to - from) * e; payEl.textContent = money(shown);
    if (p < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
};

function compute() {
  const price = num(calc.price.value), down = num(calc.down.value), trade = num(calc.trade.value);
  const apr = +aprIn.value, n = +calc.querySelector('[name="term"]:checked').value;
  $('[data-apr-out]').textContent = apr.toFixed(1) + '%';
  fill(aprIn);
  const over = down + trade > price && price > 0;
  calc.down.setAttribute('aria-invalid', over); calc.trade.setAttribute('aria-invalid', over);
  note.textContent = over ? 'Down payment plus trade-in cover the full price, so there is nothing to finance.' : '';
  const principal = Math.max(price - down - trade, 0);
  const m = pmt(principal, apr, n);
  const interest = Math.max(m * n - principal, 0);
  const total = principal + interest + Math.min(down + trade, price);
  tween(m);
  const pct = Math.min(m / GMAX, 1);
  arc.style.strokeDashoffset = 100 - pct * 100;
  needle.style.transform = `rotate(${-90 + pct * 180}deg)`;
  const parts = { down: Math.min(down, price), trade: Math.min(trade, Math.max(price - down, 0)), principal, interest };
  Object.entries(parts).forEach(([k, v]) => {
    $(`[data-bk="${k}"]`).style.width = total ? (v / total * 100) + '%' : '0';
    $(`[data-out="${k}"]`).textContent = money(v);
  });
  $('[data-out="interest2"]').textContent = money(interest);
  $('[data-out="total"]').textContent = money(total);
  const seg = $$('[name="term"]', calc).findIndex(r => r.checked);
  $('.segmented').style.setProperty('--seg', seg);
}
calc.addEventListener('input', compute);
calc.addEventListener('submit', e => e.preventDefault());
$$('.money input', calc).forEach(i => i.addEventListener('blur', () => { i.value = num(i.value).toLocaleString('en-US'); }));

/* Card buttons → calculator / test drive */
grid.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const car = CARS.find(c => c.id === (b.dataset.calcCar || b.dataset.driveCar));
  if (b.dataset.calcCar) {
    calc.price.value = car.price.toLocaleString('en-US');
    calc.down.value = Math.round(car.price * .1).toLocaleString('en-US');
    vehicleTag.hidden = false;
    vehicleTag.textContent = `${label(car)} ${car.trim} · STK #${car.id}`;
    compute();
    $('#finance').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    calc.price.focus({ preventScroll: true });
  } else {
    carSel.value = car.id;
    $('#test-drive').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    $('#td-name').focus({ preventScroll: true });
  }
});
compute();

/* ---------- Test-drive form ----------
   To connect Formspree, replace the setTimeout in submit with:
   fetch('https://formspree.io/f/FORM_ID', { method: 'POST', body: new FormData(tdForm), headers: { Accept: 'application/json' } })
     .then(r => r.ok ? showSuccess() : Promise.reject()).catch(() => alert('Sorry, please call us instead.'));
*/
const tdForm = $('[data-td-form]');
const success = $('[data-success]');
const tradeToggle = $('[data-trade-toggle]');
const tradeFields = $('[data-trade-fields]');
const dateIn = $('#td-date');
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
dateIn.min = iso(new Date());
tradeToggle.addEventListener('change', () => {
  tradeFields.hidden = !tradeToggle.checked;
  tradeToggle.setAttribute('aria-expanded', tradeToggle.checked);
});

const rules = {
  car: v => v ? '' : 'Pick a vehicle, or choose "Not sure yet".',
  name: v => v.trim().length > 1 ? '' : 'Please enter your name.',
  phone: v => v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a 10-digit mobile number so we can text a confirmation.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'That email looks incomplete, e.g. name@example.com.',
  date: v => !v ? 'Choose a day for your drive.' : v < dateIn.min ? 'That date has passed. Pick today or later.' : '',
  tradeVehicle: v => !tradeToggle.checked || v.trim().length > 3 ? '' : 'Tell us the year, make and model.',
  tradeMiles: v => !tradeToggle.checked || num(v) > 0 ? '' : 'Approximate mileage is fine.'
};
const setErr = (el, msg, errId) => {
  const err = $('#' + (errId || el.getAttribute('aria-describedby')));
  err.textContent = msg;
  if (el.setAttribute) el.setAttribute('aria-invalid', !!msg);
};
function validate() {
  let first = null;
  Object.entries(rules).forEach(([name, fn]) => {
    const el = tdForm.elements[name], msg = fn(el.value);
    setErr(el, msg);
    if (msg && !first) first = el;
  });
  const time = $('[name="time"]:checked', tdForm);
  setErr($('.slots', tdForm), time ? '' : 'Pick a time slot.', 'td-time-err');
  if (!time && !first) first = $('[name="time"]', tdForm);
  return first;
}
tdForm.addEventListener('input', e => {
  const fn = rules[e.target.name];
  if (fn && e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, fn(e.target.value));
  if (e.target.name === 'time') setErr($('.slots'), '', 'td-time-err');
});
tdForm.addEventListener('submit', e => {
  e.preventDefault();
  const bad = validate();
  if (bad) { bad.focus(); return; }
  const btn = $('[data-submit]', tdForm);
  btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    const car = CARS.find(c => c.id === carSel.value);
    const when = new Date(dateIn.value + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('[data-success-msg]').textContent = `${tdForm.elements.name.value.trim().split(' ')[0]}, ${car ? 'the ' + label(car) : 'a few of our favorites'} will be ready ${when} at ${$('[name="time"]:checked', tdForm).value}. We'll text ${tdForm.elements.phone.value.trim()} within the hour to confirm.`;
    btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy');
    tdForm.hidden = true; success.hidden = false; success.focus();
  }, 1100);
});
$('[data-again]').addEventListener('click', () => {
  tdForm.reset(); tradeFields.hidden = true; tradeToggle.setAttribute('aria-expanded', 'false');
  success.hidden = true; tdForm.hidden = false; carSel.focus();
});

/* ---------- Mobile nav ---------- */
const toggle = $('[data-nav-toggle]'), nav = $('[data-nav]');
const setNav = open => {
  toggle.setAttribute('aria-expanded', open); nav.classList.toggle('is-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) setTimeout(() => $('a', nav).focus(), 320);
};
toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a') && nav.classList.contains('is-open')) setNav(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
});
matchMedia('(min-width: 960px)').addEventListener('change', () => setNav(false));

/* Header state */
const header = $('[data-header]');
const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- Hours: highlight today + open now ---------- */
const HOURS = { 0: [11, 17], 6: [9, 19] };
const now = new Date(), day = now.getDay(), [o, c] = HOURS[day] || [9, 20];
const row = $(`.hours tr[data-days="${day}"]`); if (row) row.classList.add('is-today');
const h = now.getHours() + now.getMinutes() / 60, open = h >= o && h < c;
$('[data-open-now]').classList.toggle('is-open', open);
$('[data-open-text]').textContent = open ? `Open now · until ${c > 12 ? c - 12 : c} PM` : `Closed now · opens ${h < o ? 'at' : 'tomorrow'} ${h < o ? o : (HOURS[(day + 1) % 7] || [9])[0]} AM`;
$('[data-year]').textContent = now.getFullYear();

/* ---------- Reveal on scroll ---------- */
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('is-in'));
})();

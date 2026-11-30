import '@fontsource-variable/commissioner/full.css';
import '@fontsource/mynerve/latin-400.css';
import './style.css';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, drinks, midnight, packages } from './data/menu.js';
import { pavingCanvas } from './paving.js';
import { createLights } from './lights.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const PHONE = '919359795401';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
const waLink = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k !== null && k !== undefined && k !== ''));
  return n;
};

// Hours run past midnight, so 25 is 1 AM.
function fmtHour(h, step = 1) {
  const mins = Math.round((h * 60) / step) * step;
  const H = Math.floor(mins / 60) % 24;
  return `${H % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
}

/* ---------- smooth scrolling ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, anchors: { offset: -70 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Run a scene only while its section is on screen.
function runWhileVisible(target, scene) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? scene.start() : scene.stop()), { rootMargin: '80px' }).observe(target);
}
function onResize(target, fn) {
  new ResizeObserver(() => fn()).observe(target);
}

/* ---------- the running clock ---------- */
const clock = $('#clock');
let arriveP = 0; // progress through the arrival section
$$('[data-from]').forEach((section) => {
  const from = +section.dataset.from, to = +section.dataset.to;
  ScrollTrigger.create({
    trigger: section, start: 'top center',
    // The last section runs to the very end, so the clock lands on 4:00 AM.
    end: section.id === 'visit' ? 'bottom bottom' : 'bottom center',
    onUpdate: (s) => {
      // Sections being left behind also update, so only the current one counts.
      const atEnd = section.id === 'visit' && s.progress === 1;
      if (!s.isActive && !atEnd) return;
      if (section.id === 'top' && arriveP < 0.2) {
        clock.textContent = fmtHour(+$('#hour').value, 5);
        return;
      }
      clock.textContent = fmtHour(from + (to - from) * s.progress);
    },
  });
});

function openNow() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const h = +p.find((x) => x.type === 'hour').value;
  return h >= 11 || h < 4;
}
function showStatus() {
  const open = openNow();
  $('#status').textContent = open ? 'Open right now' : 'Opens at 11 AM';
  $('#status2').textContent = open ? 'Open right now' : 'Closed right now, opens at 11 AM';
}
showStatus();
setInterval(showStatus, 60000);

/* ---------- 1. arrival ---------- */
const stage = $('#stage');
const roomEl = $('#room');
const hero = $('#hero');
const dial = $('#dial');
const scrim = $('.scrim');
const hourInput = $('#hour');
const FOCUS_Y = 0.4;
let court = null;

function setHour(h) {
  const label = fmtHour(h, 5);
  $('#hourOut').textContent = label;
  hourInput.setAttribute('aria-valuetext', label);
  if (arriveP < 0.2) clock.textContent = label;
  court?.setHour(h);
}
hourInput.addEventListener('input', () => setHour(+hourInput.value));

function arrive(p) {
  arriveP = p;
  // The walk takes the first 72% of the scroll, then the room holds.
  const walk = clamp(p / 0.72);
  court?.setProgress(court ? walk : 0);
  const out = smooth(0.04, 0.24, walk);
  [hero, dial].forEach((n) => {
    n.style.opacity = 1 - out;
    n.style.visibility = out > 0.98 ? 'hidden' : 'visible';
  });
  scrim.style.opacity = 1 - out;
  const inside = court ? smooth(0.93, 1, walk) : smooth(0.3, 0.6, walk);
  roomEl.style.opacity = inside;
  roomEl.style.visibility = inside > 0.02 ? 'visible' : 'hidden';
}
ScrollTrigger.create({ trigger: '#top', start: 'top top', end: 'bottom bottom', onUpdate: (s) => arrive(s.progress), onRefresh: (s) => arrive(s.progress) });

// Points of interest, as fractions of the photo.
const spots = [
  [0.5, 0.21, 'The bougainvillea', 'The bougainvillea tree rises from a white pot and spreads right under the roof beams.'],
  [0.31, 0.345, 'Blue windows', 'Blue window frames with a brass wall lamp between each pair.'],
  [0.47, 0.575, 'The stone floor', 'Dark stones set in pale grout, laid like a lane in an island village.'],
  [0.33, 0.48, 'The long sofa', 'Cushioned seating runs the length of the room, with space to push tables together for a group.'],
  [0.86, 0.94, 'The railing', 'The blue railing separates the dining room from the terrazzo floor by the bar.'],
];
const spotText = $('#spotText');
const spotButtons = spots.map(([, , name, text]) => {
  const b = el('button', { className: 'spot', type: 'button' });
  b.setAttribute('aria-label', name);
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    spotButtons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    spotText.textContent = text;
  });
  $('#spots').append(b);
  return b;
});
function placeSpots() {
  const w = stage.clientWidth, h = stage.clientHeight, A = 1800 / 1553;
  const iw = Math.max(w, h * A), ih = iw / A;
  spots.forEach(([x, y], i) => {
    const px = x * iw - (iw - w) * 0.5;
    const py = y * ih - (ih - h) * FOCUS_Y;
    spotButtons[i].style.left = `${px}px`;
    spotButtons[i].style.top = `${py}px`;
    spotButtons[i].hidden = px < 26 || px > w - 26 || py < 90 || (py > h * 0.6 && px < w * 0.56) || py > h - 40;
  });
}
onResize(stage, placeSpots);

function webgl() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

async function loadCourtyard() {
  const { createCourtyard } = await import('./scenes/courtyard.js');
  const canvas = $('#courtyard');
  court = createCourtyard(canvas, { roomSrc: '/img/room.webp', logoSrc: '/img/logo.jpg', focusY: FOCUS_Y, reduced });
  setHour(+hourInput.value);
  arrive(arriveP);
  canvas.classList.add('ready');
  onResize(stage, court.resize);
  runWhileVisible(stage, court);

  // Open on a short sweep from afternoon into sunset.
  if (!reduced && arriveP < 0.02) {
    const s = { h: 15.4 };
    const intro = gsap.to(s, {
      h: 18.2, duration: 3.4, ease: 'power2.inOut',
      onUpdate: () => { hourInput.value = s.h; setHour(s.h); },
    });
    hourInput.addEventListener('pointerdown', () => intro.kill(), { once: true });
    hourInput.addEventListener('keydown', () => intro.kill(), { once: true });
  }

  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)];
  };
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const [x, y] = toNdc(e);
    court.setPointer(x, y);
    canvas.style.cursor = arriveP < 0.4 && court.overTree(x, y) ? 'pointer' : '';
  });
  canvas.addEventListener('click', (e) => {
    const [x, y] = toNdc(e);
    if (arriveP < 0.5 && court.overTree(x, y)) court.shake();
  });
}

/* ---------- 2. menu ---------- */
const tabs = $('#tabs');
const panel = $('#panel');
const query = $('#q');
const fSig = $('#fSig');
const fJain = $('#fJain');
const nicheLabel = $('#nicheLabel');
let chapter = 0;
let niche = null;

const tabButtons = chapters.map((c, i) => {
  const b = el('button', { className: 'tab', type: 'button', id: `tab-${c.id}`, textContent: c.title });
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'panel');
  b.addEventListener('click', () => pickChapter(i));
  b.addEventListener('pointerenter', () => { niche?.hover(i); nicheLabel.textContent = c.title; });
  b.addEventListener('pointerleave', () => { niche?.hover(-1); nicheLabel.textContent = chapters[chapter].title; });
  tabs.append(b);
  return b;
});
tabs.addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  pickChapter((chapter + d + chapters.length) % chapters.length);
  tabButtons[chapter].focus();
});

function pickChapter(i) {
  chapter = i;
  query.value = '';
  tabButtons.forEach((b, n) => {
    b.setAttribute('aria-selected', String(n === i));
    b.tabIndex = n === i ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', `tab-${chapters[i].id}`);
  nicheLabel.textContent = chapters[i].title;
  niche?.select(i);
  const b = tabButtons[i];
  if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  renderMenu();
}

function renderItem([name, price, tags = '', note = '']) {
  const label = el('span', { className: 'item-name' }, name);
  if (tags.includes('s')) label.append(el('span', { className: 'sig', textContent: 'Signature' }));
  if (tags.includes('j')) label.append(el('span', { className: 'jain', textContent: 'Jain' }));
  if (note) label.append(el('small', { textContent: note }));
  const amt = el('span', { className: 'amt' });
  [].concat(price).forEach((p) => amt.append(el('span', { textContent: p === null ? '–' : inr(p) })));
  return el('li', { className: 'item' }, label, amt);
}

function renderMenu() {
  const q = query.value.trim().toLowerCase();
  const sig = fSig.getAttribute('aria-pressed') === 'true';
  const jain = fJain.getAttribute('aria-pressed') === 'true';
  const source = q ? chapters : [chapters[chapter]];
  // Match dishes first. Section titles only count when no dish matches, so
  // "ramen" finds ramen and "pizza" still lists every pizza.
  const dishText = (g, [name, , , note = '']) => `${name} ${note} ${g.name}`.toLowerCase();
  const byDish = q && chapters.some((c) => c.groups.some((g) => g.items.some((it) => dishText(g, it).includes(q))));
  const frag = document.createDocumentFragment();
  let shown = 0;

  source.forEach((c) => {
    const groups = c.groups
      .map((g) => ({
        ...g,
        items: g.items.filter((it) => {
          const tags = it[2] || '';
          return (!sig || tags.includes('s')) && (!jain || tags.includes('j')) &&
            (!q || (byDish ? dishText(g, it) : c.title.toLowerCase()).includes(q));
        }),
      }))
      .filter((g) => g.items.length);
    if (!groups.length) return;
    frag.append(el('h3', { textContent: c.title }));
    if (c.note) frag.append(el('p', { className: 'panel-note', textContent: c.note }));
    groups.forEach((g) => {
      shown += g.items.length;
      const head = el('div', { className: 'group-head' }, el('h4', { textContent: g.name }));
      if (g.cols) head.append(el('div', { className: 'cols' }, ...g.cols.map((t) => el('span', { textContent: t }))));
      frag.append(el('div', { className: 'group' }, head, el('ul', {}, ...g.items.map(renderItem))));
    });
  });

  if (!shown) {
    frag.append(el('p', { className: 'empty', textContent: q ? `Nothing on the menu matches “${query.value.trim()}”. Try another dish, or clear the filters.` : 'No dishes here match those filters. Try another part of the menu.' }));
  }
  panel.replaceChildren(frag);
  if (!reduced) gsap.from($$('.item', panel).slice(0, 14), { y: 12, opacity: 0, duration: 0.45, stagger: 0.025, ease: 'power3.out', clearProps: 'all' });
  refreshSoon();
}
let refreshTimer = 0;
function refreshSoon() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 160);
}
query.addEventListener('input', renderMenu);
[fSig, fJain].forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  renderMenu();
}));

async function loadNiche() {
  const { createNiche } = await import('./scenes/niche.js');
  const canvas = $('#niche');
  niche = createNiche(canvas, {
    reduced,
    onPick: pickChapter,
    onHover: (i) => { nicheLabel.textContent = chapters[i < 0 ? chapter : i].title; },
  });
  niche.select(chapter);
  onResize(canvas, niche.resize);
  runWhileVisible(canvas, niche);
}

/* ---------- 3. plates ---------- */
(() => {
  const ring = $('#platesRing');
  const plates = $$('.plate', ring);
  const dishes = $$('#plates .dish');
  let spin = 0, vel = 0, dragging = false, lastA = 0, p = 0;

  function place() {
    const R = ring.clientWidth / 2;
    const travel = window.innerWidth * 0.5 + R * 1.7;
    const pos = p * (plates.length - 1);
    plates.forEach((img, i) => {
      // Hold each plate in place, then roll quickly to the next one.
      const base = Math.min(plates.length - 2, Math.floor(pos));
      const eased = base + smooth(0.3, 0.7, pos - base);
      const d = i - eased;
      const x = d * travel;
      const roll = (x / R) * (180 / Math.PI);
      const s = +img.style.getPropertyValue('--s') || 1;
      img.style.transform = `translateX(${x}px) rotate(${roll + spin + pos * 24}deg) scale(${s})`;
      img.style.visibility = Math.abs(d) > 0.98 ? 'hidden' : 'visible';
    });
    const on = Math.round(pos);
    // Text clears out while a plate rolls across its side of the screen.
    dishes.forEach((n, i) => n.classList.toggle('is-on', i === on && Math.abs(pos - on) < 0.27));
  }
  ScrollTrigger.create({ trigger: '#plates', start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; place(); }, onRefresh: (s) => { p = s.progress; place(); } });

  const angle = (e) => {
    const r = ring.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  ring.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastA = angle(e);
    ring.setPointerCapture(e.pointerId);
  });
  ring.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angle(e);
    const d = ((a - lastA + 540) % 360) - 180;
    lastA = a;
    spin += d;
    vel = d;
    place();
  });
  const end = () => { dragging = false; };
  ring.addEventListener('pointerup', end);
  ring.addEventListener('pointercancel', end);
  gsap.ticker.add(() => {
    if (dragging || Math.abs(vel) < 0.02) return;
    spin += vel;
    vel *= reduced ? 0 : 0.965;
    place();
  });
})();

/* ---------- 4. the long table ---------- */
(() => {
  const stageEl = $('#tableStage');
  const img = $('#tableImg');
  const copy = $('#tableCopy');
  const ring = $('#tableRing');
  const A = 2725 / 2000;
  const stops = [
    { x: 0.5, y: 0.36, z: 1.0, title: 'Order for the whole table', text: 'One kitchen cooks Indian, Italian, Thai, Chinese, Japanese and more, so everyone gets what they want.' },
    { x: 0.685, y: 0.125, z: 1.95, title: 'Classic Spring Roll', text: 'Crisp, cut to share, with a bowl of sauce in the middle.', price: 295 },
    { x: 0.295, y: 0.17, z: 1.95, title: 'Sabz Biryani', text: 'Served in a metal handi and finished with fresh herbs.', price: 320, sig: true },
    { x: 0.445, y: 0.478, z: 1.95, title: 'Thai Green Curry', text: 'Topped with basil, and served with steamed rice.', price: 420 },
    { x: 0.135, y: 0.57, z: 1.75, flip: true, title: 'Dim Sum Platter', text: 'Twelve pieces in a bamboo steamer, with teriyaki and spicy lemongrass sauces.', price: 695 },
    { x: 0.574, y: 0.575, z: 1.95, title: 'World’s Best Gulab Jamun', text: 'That’s its name on the menu. Order one piece or two.', price: '₹40 or ₹75', sig: true },
  ];
  const dishes = stops.map((s, i) => {
    const d = el('article', { className: 'dish' + (i ? '' : ' is-on') + (s.flip ? ' flip' : '') }, el('h2', { textContent: s.title }), el('p', { textContent: s.text }));
    if (s.price) {
      const line = el('p', { className: 'price' });
      if (s.sig) line.append(el('em', { textContent: 'Signature' }), ' ');
      line.append(typeof s.price === 'number' ? inr(s.price) : s.price);
      d.append(line);
    }
    copy.append(d);
    return d;
  });

  let p = 0;
  function place() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight;
    const portrait = w < 601 || (w < 901 && h > w);
    const cy = portrait ? 0.38 : 0.5;
    const pos = p * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(pos));
    const t = smooth(0.22, 0.78, pos - i);
    const a = stops[i], b = stops[i + 1];
    const mix = (k) => a[k] + (b[k] - a[k]) * t;
    const side = (s) => (s.flip ? 0.34 : 0.66);
    const cx = portrait ? 0.5 : side(a) + (side(b) - side(a)) * t;
    // Pull back a little while travelling between dishes.
    const z = mix('z') - Math.sin(t * Math.PI) * 0.22 * (i ? 1 : 0);
    const base = Math.max(w, h / A) * (portrait ? 1.16 : 1.04);
    const iw = base * z, ih = iw * A;
    const x = clamp(w * cx - mix('x') * iw, w - iw, 0);
    const y = clamp(h * cy - mix('y') * ih, h - ih, 0);
    img.style.width = `${base}px`;
    img.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`;
    const on = Math.round(pos);
    dishes.forEach((n, k) => n.classList.toggle('is-on', k === on));
    stageEl.classList.toggle('is-flip', !!stops[on].flip);
    ring.style.left = `${x + stops[on].x * iw}px`;
    ring.style.top = `${y + stops[on].y * ih}px`;
    ring.classList.toggle('is-on', on > 0 && Math.abs(pos - on) < 0.24);
  }
  ScrollTrigger.create({ trigger: '#table', start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; place(); }, onRefresh: (s) => { p = s.progress; place(); } });
  onResize(stageEl, place);
})();

/* ---------- 5. drinks ---------- */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  };
  const liquid = $('#liquid');
  const labels = $('#glassLabels');
  const ice = $('#ice');
  const title = $('#glassTitle');
  const TOP = 92, BOTTOM = 490;
  let tl = null;

  const buttons = drinks.map((d, i) => {
    const b = el('button', { className: 'drink', type: 'button' }, el('span', { textContent: d.name }), el('span', { textContent: inr(d.price) }));
    b.addEventListener('click', () => pour(i));
    $('#drinkList').append(b);
    return b;
  });

  function pour(i, animate = !reduced) {
    const d = drinks[i];
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    title.textContent = `${d.name}, from the bottom: ${d.layers.map((l) => l[0]).join(', ')}`;
    tl?.kill();
    liquid.replaceChildren();
    labels.replaceChildren();
    tl = gsap.timeline();
    const total = d.layers.reduce((s, l) => s + l[2], 0);
    let y = BOTTOM;
    d.layers.forEach(([name, color, share], k) => {
      const h = ((BOTTOM - TOP) * share) / total;
      const y1 = y - h;
      const rect = svg('rect', { x: 40, width: 220, y: y1, height: h + 14, fill: color });
      liquid.append(rect);
      const my = y1 + h / 2;
      const g = svg('g', {});
      g.append(svg('line', { class: 'lead', x1: 214 + (BOTTOM - my) * 0.045, x2: 262, y1: my, y2: my }));
      const text = svg('text', { x: 270, y: my + 5.5 });
      text.textContent = name;
      g.append(text);
      labels.append(g);
      if (animate) {
        tl.from(rect, { attr: { y, height: 0 }, duration: 0.6, ease: 'power2.out' }, k * 0.42);
        tl.from(g, { opacity: 0, x: -10, duration: 0.4 }, k * 0.42 + 0.22);
      }
      y = y1;
    });
    if (animate) tl.from(ice, { y: -46, duration: 1, ease: 'bounce.out' }, 0.25);
  }
  pour(0, false);
  ScrollTrigger.create({ trigger: '.glass-wrap', start: 'top 70%', once: true, onEnter: () => pour(0) });

  if (!reduced) gsap.fromTo('.arch-tall img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.arch-tall', scrub: true } });

  // Drag to scroll the photo strip, with a tilt that follows the speed.
  const strip = $('#strip');
  let down = false, sx = 0, sl = 0, tilt = 0, lastLeft = 0;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; sx = e.clientX; sl = strip.scrollLeft;
    strip.classList.add('is-drag');
    strip.setPointerCapture(e.pointerId);
  });
  strip.addEventListener('pointermove', (e) => { if (down) strip.scrollLeft = sl - (e.clientX - sx) * 1.25; });
  const up = () => { down = false; strip.classList.remove('is-drag'); };
  strip.addEventListener('pointerup', up);
  strip.addEventListener('pointercancel', up);
  if (!reduced) {
    const figs = $$('.arch', strip);
    gsap.ticker.add(() => {
      const v = strip.scrollLeft - lastLeft;
      lastLeft = strip.scrollLeft;
      const next = tilt + (clamp(v * 0.55, -16, 16) - tilt) * 0.14;
      if (Math.abs(next - tilt) < 0.01 && Math.abs(next) < 0.02) return;
      tilt = next;
      figs.forEach((f) => (f.style.transform = `rotateY(${tilt.toFixed(2)}deg)`));
    });
    gsap.to(strip, { scrollLeft: 220, ease: 'none', scrollTrigger: { trigger: strip, start: 'top bottom', end: 'top 35%', scrub: true } });
  }
})();

/* ---------- 6. parties ---------- */
(() => {
  const guests = $('#guests');
  let current = packages[0];
  packages.forEach((p, i) => {
    const input = el('input', { type: 'radio', name: 'pack', value: p.id, checked: i === 0 });
    const label = el('label', { className: 'pack' }, input,
      el('span', {}, p.name, el('b', { textContent: inr(p.price) }), el('small', { textContent: `per guest, ${p.min}+` })));
    input.addEventListener('change', () => choose(p));
    $('#packs').append(label);
  });
  function choose(p) {
    current = p;
    guests.min = p.min;
    guests.max = p.kitty ? 40 : 120;
    guests.value = p.kitty ? 12 : 50;
    $('#packName').textContent = p.name;
    $('#packHas').replaceChildren(...p.has.map((t) => el('li', { textContent: t })));
    update();
  }
  function update() {
    const n = +guests.value;
    const total = inr(n * current.price);
    $('#guestsOut').textContent = n;
    $('#total').textContent = total;
    $('#packLink').href = waLink(`Hi Mykonos, I'd like to ask about the ${current.name} package (₹${current.price} + GST per guest) for ${n} guests. My estimate is ${total} plus GST. Which dates are free?`);
  }
  guests.addEventListener('input', update);
  choose(current);
})();

/* ---------- 7. midnight ---------- */
$('#late').append(...midnight.map(([name, price, note]) => {
  const left = el('span', {}, name);
  if (note) left.append(el('small', { className: note === 'Signature' ? 'hand' : '', textContent: note }));
  return el('li', {}, left, el('b', { textContent: inr(price) }));
}));
(() => {
  const section = $('#midnight');
  const canvas = $('#lights');
  const lights = createLights(canvas, { reduced });
  let w = canvas.clientWidth;
  onResize(canvas, () => {
    if (canvas.clientWidth !== w) { w = canvas.clientWidth; lights.resize(); }
  });
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    lights.move(e.clientX - r.left, e.clientY - r.top);
  });
  section.addEventListener('pointerleave', lights.leave);
  runWhileVisible(section, lights);
})();

/* ---------- 8. visit ---------- */
(() => {
  const form = $('#reserve');
  const date = $('#rDate'), time = $('#rTime'), name = $('#rName'), size = $('#rSize'), error = $('#rError');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  date.min = today;
  date.value = today;
  for (let h = 11; h <= 27; h += 0.5) time.append(el('option', { value: String(h), textContent: fmtHour(h), selected: h === 20 }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fail = (input, msg) => { error.textContent = msg; input.focus(); };
    const n = Number(size.value);
    if (!name.value.trim()) return fail(name, 'Add your name so the restaurant knows who is coming.');
    if (!date.value || date.value < today) return fail(date, 'Choose today or a later date.');
    if (!Number.isInteger(n) || n < 1 || n > 60) return fail(size, 'Enter between 1 and 60 guests.');
    error.textContent = '';
    const h = +time.value;
    const day = new Date(`${date.value}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    const late = h >= 24 ? ` (late night after ${day})` : '';
    window.open(waLink(`Hi Mykonos, I'd like to reserve a table.\nName: ${name.value.trim()}\nDate: ${day}\nTime: ${fmtHour(h)}${late}\nGuests: ${n}`), '_blank', 'noopener');
  });
})();

/* ---------- start ---------- */
pickChapter(0);

const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 400));
idle(() => {
  pavingCanvas(512, 6).toBlob((blob) => {
    if (blob) $('#visit').style.setProperty('--paving', `url(${URL.createObjectURL(blob)})`);
  }, 'image/jpeg', 0.86);
});

if (webgl()) {
  loadCourtyard().catch((err) => { console.error('Courtyard scene failed to load', err); court = null; arrive(arriveP); });
  // The niche waits until the visitor is heading towards it.
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    loadNiche().catch((err) => console.error('Niche scene failed to load', err));
  }, { rootMargin: '150% 0px' });
  io.observe($('#niche'));
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());

if (import.meta.env.DEV) {
  window.__site = { lenis, setHour, ScrollTrigger, get court() { return court; } };
}

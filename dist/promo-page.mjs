// One landing page for every promotion. All of its content comes from the Promotions collection;
// versions, prices and figures come from Car Versions.
import {range} from './car-data.mjs';
import {loadPromotions} from './promo-data.mjs';
import {fill, euro, versionsOf, startVersion, chargeDays, check, requestValues, priorities} from './promo-core.mjs';
import {OUT, words, hold, rise, appear, whenSeen, follow, entering, passing, digits, turn, swapCar, unfold, drag, openDialog, closeDialog} from './promo-motion.mjs';
import {createFormStore, FORM_ERROR} from './js/wix/form-store.js';

const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const svg = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const arrow = svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'), cross = svg('<path d="M6 6l12 12M18 6 6 18"/>'), tick = svg('<path d="m5 12 5 5 9-10"/>');
const phoneIcon = svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>');
const arrowBack = svg('<path d="M19 12H5m6 6-6-6 6-6"/>');
const KIT = {
  tick, shield: svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="M12 8.5v4M12 15.5v.01"/>'),
  screen: svg('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M9 20.5h6M7 9h4M7 12.5h2.5"/><circle cx="15.5" cy="11" r="2"/>'),
  phone: svg('<rect x="4" y="3" width="9" height="18" rx="2"/><path d="M7.5 18h2M16 9.5a4 4 0 0 1 0 5M18.6 7a8 8 0 0 1 0 10"/>'),
  charge: svg('<rect x="7" y="2.5" width="10" height="14" rx="2"/><path d="m12.5 6-2 3.5h3l-2 3.5M4 18.5c4.5 2.6 11.5 2.6 16 0"/>'),
  climate: svg('<path d="M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.5 4.5 12 7l2.5-2.500M9.5 19.5 12 17l2.5 2.5"/>'),
  gauge: svg('<path d="M4.5 18a9 9 0 1 1 15 0M12 14l4-5"/><circle cx="12" cy="14" r="1.3"/><path d="M7 14h.01M9 9.500h.01"/>'),
  camera: svg('<path d="M4 7.500h3.500L9 5h6l1.5 2.500H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.3"/>'),
  radar: svg('<path d="M9 9.5 10 7h4l1 2.500M8.5 9.500h7V15h-7ZM5.5 8.500a7 7 0 0 0 0 7.500M2.8 6.500a11 11 0 0 0 0 11.500M18.5 8.500a7 7 0 0 1 0 7.500M21.2 6.500a11 11 0 0 1 0 11.5"/>'),
  lane: svg('<path d="M6 3 3 21M18 3l3 18M12 4v3M12 10.500v3M12 17v3"/>'),
  plug: svg('<path d="M8.5 3v5M15.5 3v5M6 8h12v3a6 6 0 0 1-12 0ZM12 17v4"/>'),
  home: svg('<path d="m3.5 11.5 8.5-8 8.5 8M6 9.500V20h12V9.500M12.8 10l-2 3.200h2.600l-2 3.3"/>'),
  light: svg('<path d="M12 5.500c5 0 8 2.8 8 6.500s-3 6.5-8 6.500c-1.3-4-1.3-9 0-13ZM8 7 3 6M7.3 12H3M8 17l-5 1"/>'),
  key: svg('<circle cx="8" cy="15.5" r="4.5"/><path d="m11.5 12.5 8.5-8.500M16.5 7.500l2.5 2.5"/>'),
  pin: svg('<path d="M12 21c4-4.5 6.5-7.8 6.5-11.200a6.5 6.5 0 0 0-13 0C5.5 13.2 8 16.5 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>'),
  gears: svg('<path d="M6 6v12M12 6v12M18 6v6H6"/><circle cx="6" cy="4.5" r="1.5"/><circle cx="12" cy="4.5" r="1.5"/><circle cx="18" cy="4.5" r="1.5"/><circle cx="6" cy="19.5" r="1.5"/><circle cx="12" cy="19.5" r="1.5"/>'),
  seat: svg('<path d="M7 3.500c2 0 2.5 1 2.8 2.500L11 13h5.500a2 2 0 0 1 2 2v1.500H10a3 3 0 0 1-3-2.400L5.2 6A2 2 0 0 1 7 3.500ZM9 20.500h9"/>'),
  tailgate: svg('<path d="M3 18v-6l3-5h8M3 18h13v-5L14 7l6-3.500M19 9v6m-2-2 2 2 2-2" /><circle cx="7.5" cy="18" r="1.8"/>'),
  wheel: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M20.5 9.200l-6.6 2.200M17.3 19.300l-4.1-5.700M6.7 19.300l4.1-5.700M3.5 9.200l6.6 2.2"/>')
};
const bare = price => String(price || '').replace(/[,.]\s*$/, ''), sentence = text => text ? text[0].toUpperCase() + text.slice(1) : '';
const LOGOS = {Volkswagen: 'volkswagen', 'Škoda': 'skoda', CUPRA: 'cupra', Audi: 'audi', SEAT: 'seat'};
const brandMark = p => LOGOS[p.brand] ? `<img src="${e(window.uniAsset(`assets/brands/${LOGOS[p.brand]}.svg`))}" alt="" width="40" height="40">` : '';
// Wix Media resizes on request, so phones never download the full photo.
export function photo(src, width) {
  if (!src.startsWith('https://static.wixstatic.com/media/') || src.includes('/v1/')) return src;
  return `${src}/v1/fit/w_${width},h_${width},q_85,enc_auto/photo.${/\.png$/i.test(src) ? 'png' : 'jpg'}`;
}
const img = (src, alt, {sizes = '100vw', eager = false} = {}) => src ? `<img src="${e(photo(src, 1600))}" srcset="${[700, 1100, 1600, 2200, 2800].map(w => `${e(photo(src, w))} ${w}w`).join(',')}" sizes="${sizes}" alt="${e(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '';
// Every button that opens the request form. data-lp-ask says what the visitor wants.
const ask = (intent, label, cls, from) => `<button type="button" class="lp-btn ${cls}" data-lp-ask="${intent}" data-lp-from="${from}" aria-haspopup="dialog"><span>${label}</span><i aria-hidden="true">${arrow}</i></button>`;
const book = from => ask('drive', 'Book a test drive', 'is-blue', from), quote = from => ask('price', 'Get price and finance', 'is-white', from);
const helpMe = from => `<p class="lp-help">Not sure what you need? <button type="button" data-lp-ask="help" data-lp-from="${from}" aria-haspopup="dialog">We’ll help you choose</button></p>`;
const tel = number => 'tel:+357' + number.replace(/\D/g, '');
const track = (event, promo, detail = {}) => window.dataLayer?.push({event, promotion: promo.id, ...detail});

function figures(list) { return list.map(f => `<div><dt>${e(f.label)}</dt><dd class="num">${e(f.value)}${f.unit ? `<small>${e(f.unit)}</small>` : ''}</dd></div>`).join(''); }
// The version's price stands behind the car, as large as the car itself.
const carPhoto = (p, v) => img(v.src, `${p.brand} ${v.name}`, {sizes: '(max-width:1100px) 100vw, 1100px'});
const lasts = (v, km) => { const days = chargeDays(v.range, km); return {days, unit: days === 1 ? 'day' : 'days'}; };
function rangeMarkup(v, km) {
  const {days, unit} = lasts(v, km);
  return `<p>In the <span data-lp-car>${e(v.name)}</span>, about every</p><p class="num" style="color:#fff"><span data-lp-count>${days}</span><small data-lp-unit>${unit}</small></p><ul class="lp-days" data-lp-days aria-hidden="true">${'<li></li>'.repeat(days)}</ul><p>Based on the official WLTP range of up to <span data-lp-wltp>${v.range}</span> km. Your range depends on speed, load, climate control and driving style.</p>`;
}

// Figures run from the last version's value to the new one, so the difference is easy to see.
function roll(list, before, now) {
  const start = performance.now(), cells = [...list.querySelectorAll('dd')];
  const step = time => {
    const t = Math.min(1, Math.max(0, time - start) / 600), ease = 1 - (1 - t) ** 3;
    cells.forEach((cell, i) => {
      const end = parseFloat(now[i].value), from = before[i], places = (String(now[i].value).split('.')[1] || '').length;
      if (cell.isConnected && from !== end && !isNaN(from) && !isNaN(end)) cell.firstChild.textContent = t === 1 ? now[i].value : (from + (end - from) * ease).toFixed(places);
    });
    if (t < 1 && list.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function page(p, versions, v, km) {
  const back = `background:${p.colour}`;
  const long = p.title.length > 22;
  return `<section class="lp-hero${long ? ' is-long' : ''}" style="${back};--tone:${p.colour};--focus:${p.hero.focus}%"><div class="lp-hero-photo">${img(p.hero.src, p.hero.alt, {sizes: '(max-width:1100px) 100vw, 75vw', eager: true})}</div><div class="lp-wrap">
<div class="lp-copy"><p class="lp-from">${brandMark(p)}<span>${e(p.availability || `${p.launch ? 'New from' : 'Offer from'} ${p.brand}`)}</span></p><h1>${words(e(p.title))}</h1><p class="lp-intro">${e(p.intro)}</p>${p.price ? `<p class="lp-price"><strong class="num">${e(bare(p.price))}</strong><span>${e(sentence(p.conditions))}</span></p>` : ''}
<div class="lp-act">${book('hero')}${quote('hero')}</div>${helpMe('hero')}</div></div></section>
${versions.length ? `<section class="lp-pick"><div class="lp-wrap"><div class="lp-pick-head"><h2>${e(p.choose.title || p.title)}</h2>${p.choose.text ? `<p class="lp-lead">${e(p.choose.text)}</p>` : ''}</div>
<div class="lp-floor" data-lp-stage><p class="lp-ghost num" aria-hidden="true">${digits(euro(v.price))}</p><div class="lp-car">${carPhoto(p, v)}</div></div>
<dl class="lp-figs" data-lp-figures>${figures(v.figures)}</dl>
<fieldset class="lp-versions" aria-label="Choose a version"><i class="lp-mark" aria-hidden="true"></i>${versions.map((x, i) => `<label class="lp-v"><input type="radio" name="lpVersion" value="${i}" ${x === v ? 'checked' : ''}><span><b>${e(x.name)}</b><em>${e(x.line)}</em><span class="num">${euro(x.price)}</span></span></label>`).join('')}</fieldset>
<div class="lp-pick-cta">${book('versions')}${helpMe('versions')}</div>${p.choose.note ? `<p class="lp-note">${e(p.choose.note)}</p>` : ''}</div></section>`
: `<section class="lp-pack"><figure>${img(p.packageImage, p.packageAlt, {sizes: '(max-width:1100px) 100vw, 60vw'})}</figure><div><h2>${e(p.choose.title || p.title)}</h2>${p.choose.text ? `<p class="lp-lead">${e(p.choose.text)}</p>` : ''}${p.price ? `<p class="lp-price"><strong class="num">${e(bare(p.price))}</strong><span>${e(sentence(p.conditions))}</span></p>` : ''}<dl class="lp-figs">${figures(p.figures)}</dl><div class="lp-pick-cta">${book('versions')}${quote('versions')}</div>${p.choose.note ? `<p class="lp-note">${e(p.choose.note)}</p>` : ''}</div></section>`}
${p.stories.length ? p.stories.some(s => s.src) ? `<div class="lp-chapters" style="${back};--tone:${p.colour}">${p.stories.map(s => `<section class="lp-chapter">${img(s.src || p.hero.src, s.alt || s.title)}<div class="lp-wrap"><h2>${words(e(s.title))}</h2><p>${e(s.text)}</p></div><div class="lp-shade" aria-hidden="true"></div></section>`).join('')}</div>` : `<div class="lp-says" style="${back}"><div class="lp-wrap">${p.stories.map(s => `<section><h2>${e(s.title)}</h2><p>${e(s.text)}</p></section>`).join('')}</div></div>` : ''}
${p.kit.length ? `<section class="lp-kit${p.kitPhoto.src ? ' has-photo' : ''}"><div class="lp-kit-top" ${p.kitPhoto.src ? `style="${back};--tone:${p.colour}"` : ''}>${img(p.kitPhoto.src, p.kitPhoto.alt, {})}<h2 class="lp-wrap">${words(e(p.kitTitle))}</h2></div><div class="lp-wrap"><ul>${p.kit.map(k => `<li><i aria-hidden="true">${KIT[k.icon]}</i><div><b>${e(k.name)}</b>${k.detail ? `<span>${e(k.detail)}</span>` : ''}</div></li>`).join('')}</ul>${p.kitPhoto.src ? '<p class="lp-note">The picture may show optional equipment.</p>' : ''}</div></section>` : ''}
${p.showRange && v?.range ? `<section class="lp-range" style="${back}"><div class="lp-wrap"><div><h2>How often would you charge?</h2><p>Set your daily drive and see how long one full charge lasts.</p><div class="lp-slider"><label for="lpKm"><span>Your daily drive</span><output for="lpKm" data-lp-km>${km} km</output></label><input id="lpKm" type="range" min="10" max="150" step="5" value="${km}" style="--at:${(km - 10) / 140}"></div></div><div class="lp-answer" data-lp-range>${rangeMarkup(v, km)}</div><p class="lp-sr" data-lp-say aria-live="polite"></p></div></section>` : ''}
${p.gallery.length > 1 ? `<section class="lp-gallery"><div class="lp-wrap"><h2>Take a closer look.</h2><div><button type="button" data-lp-slide="-1" aria-label="Previous photos">${arrowBack}</button><button type="button" data-lp-slide="1" aria-label="More photos">${arrow}</button></div></div><ul data-lp-strip tabindex="0" aria-label="Photos of the ${e(p.name)}">${p.gallery.map(x => `<li>${img(x.src, x.alt, {sizes: '(max-width:760px) 86vw, 900px'})}</li>`).join('')}</ul></section>` : ''}
${p.cover.length ? `<section class="lp-cover"><div class="lp-wrap"><h2>Looked after, long after you collect the keys.</h2><dl>${p.cover.map(c => `<div><dt class="num">${e(c.big)}</dt><dd><b>${e(c.title)}</b>${e(c.text)}</dd></div>`).join('')}</dl></div></section>` : ''}
${p.faqs.length ? `<section class="lp-faq"><div class="lp-wrap"><h2>Before you book</h2><div>${[{q: 'What happens after I send a request?', a: 'An advisor calls you to agree a day and time and answers your first questions. You drive the car, talk through price and finance, then decide in your own time.'}, ...p.faqs].map((q, i) => `<details ${i ? '' : 'open'}><summary>${e(q.q)}${svg('<path d="M12 5v14M5 12h14"/>')}</summary><p>${e(q.a)}</p></details>`).join('')}</div></div></section>` : ''}
<section class="lp-end" style="${back};--tone:${p.colour}">${img(p.closing.src || p.hero.src, p.closing.alt)}<div class="lp-wrap"><div><h2>${words(e(p.closing.title))}</h2><p>${e(p.closing.text)}</p><div class="lp-act">${book('end')}${quote('end')}</div></div>${p.showroom.length ? `<p class="lp-visit">${p.showroom.map((x, i) => i ? e(x) : `<b>${e(x)}</b>`).join('<br>')}<br><a class="lp-tel" href="${tel(p.phone)}">${phoneIcon}Call ${e(p.phone)}</a></p>` : ''}</div></section>
${p.legal ? `<p class="lp-wrap lp-legal">${e(p.legal)}</p>` : ''}
<div class="lp-bar" data-lp-bar><span><small>${e(p.name)}</small><b>${e(bare(p.price))}</b></span>${book('bar')}</div>
<dialog class="lp-dialog" data-lp-dialog aria-labelledby="lpTitle"><button type="button" class="lp-x" data-lp-close aria-label="Close">${cross}</button><div class="lp-side" style="${back};--focus:${p.hero.focus}%"><div class="lp-side-photo">${img(p.hero.src, '', {sizes: '420px'})}</div><div class="lp-side-text" data-lp-side></div></div><div class="lp-form" data-lp-form><p class="lp-wait" role="status">Preparing your form…</p></div></dialog>`;
}

function closed(root) {
  root.innerHTML = `<div class="lp-wrap lp-state"><h1 style="font-size:clamp(38px,5cqw,64px);line-height:1.04">This promotion isn’t running.</h1><p>See what’s new and on offer from every Unicars brand.</p><a class="lp-btn is-blue" href="#offers"><span>See launches &amp; offers</span><i aria-hidden="true">${arrow}</i></a></div>`;
}

export async function mountPromo(root, id) {
  if (!root) return;
  const promo = (await loadPromotions()).find(x => x.id === id);
  if (!root.isConnected) return;
  if (!promo || promo.stage !== 'live') return closed(root);
  const model = promo.modelKey ? (await range().catch(() => [])).find(m => m.id === promo.modelKey) : null;
  if (!root.isConnected) return;
  const p = fill(promo, model?.price), versions = versionsOf(promo, model);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let current = versions[startVersion(promo, versions)], km = 40;
  document.title = p.title + ' | Unicars';
  root.innerHTML = page(p, versions, current, km);
  const $ = name => root.querySelector(`[data-lp-${name}]`);
  const form = requestForm(root, $('dialog'), p, versions, model?.versions.some(x => x.powertrain === 'electric'));
  root.addEventListener('click', event => {
    const slide = event.target.closest('[data-lp-slide]');
    if (slide) return $('strip').scrollBy({left: slide.dataset.lpSlide * $('strip').clientWidth * .7, behavior: still ? 'auto' : 'smooth'});
    const button = event.target.closest('[data-lp-ask]');
    if (!button) return;
    const {lpAsk: intent, lpFrom: from} = button.dataset;
    // The version counts only when the visitor asks from the version list; elsewhere they may not have one in mind.
    form.open(intent, from === 'versions' && intent !== 'help' ? current : undefined, button);
    track('promotion_book_click', p, {intent, position: from});
  });
  // The blue panel slides to the chosen version.
  const mark = root.querySelector('.lp-mark');
  function placeMark() {
    const card = mark?.parentElement.querySelector('input:checked')?.parentElement;
    if (card) Object.assign(mark.style, {width: card.offsetWidth + 'px', height: card.offsetHeight + 'px', transform: `translate(${card.offsetLeft}px,${card.offsetTop}px)`});
  }
  if (mark) new ResizeObserver(placeMark).observe(mark.parentElement);
  // One bar per day: bars come and go at the end of the row while the number stays put.
  function drawRange() {
    if (!$('range') || !current?.range) return;
    const {days, unit} = lasts(current, km), row = $('days');
    $('car').textContent = current.name; $('count').textContent = days; $('unit').textContent = unit; $('wltp').textContent = current.range;
    while (row.children.length > days) row.lastChild.remove();
    for (let i = 0; row.children.length < days; i++) {
      const bar = row.appendChild(document.createElement('li'));
      if (!still) bar.animate([{transform: 'scaleY(0)'}, {transform: 'none'}], {duration: 420, delay: i * 18, easing: OUT, fill: 'backwards'});
    }
  }
  const sayRange = () => { if ($('say') && current?.range) { const {days, unit} = lasts(current, km); $('say').textContent = `${current.name}: about every ${days} ${unit}`; } };
  root.addEventListener('change', event => {
    if (event.target.id === 'lpKm') sayRange();
    if (event.target.name !== 'lpVersion') return;
    current = versions[Number(event.target.value)];
    const before = [...$('figures').querySelectorAll('dd')].map(x => parseFloat(x.textContent)), shown = $('stage').querySelector('.lp-car img:last-child')?.src;
    placeMark();
    $('figures').innerHTML = figures(current.figures);
    if (!still) roll($('figures'), before, current.figures);
    turn($('stage').querySelector('.lp-ghost'), euro(current.price), still);
    if (photo(current.src, 1600) !== shown) swapCar($('stage').querySelector('.lp-car'), carPhoto(p, current), still);
    drawRange(); sayRange();
    track('promotion_version', p, {version: current.name});
  });
  root.addEventListener('input', event => {
    if (event.target.id !== 'lpKm') return;
    km = Number(event.target.value); $('km').textContent = km + ' km'; event.target.style.setProperty('--at', (km - 10) / 140); drawRange();
  });
  // The phone bar appears once the hero's own buttons are out of view.
  new IntersectionObserver(seen => $('bar')?.classList.toggle('is-away', seen.at(-1).isIntersecting)).observe(root.querySelector('.lp-act .lp-btn'));
  if (!still) move(root);
}

function move(root) {
  const $ = selector => root.querySelector(selector), all = selector => [...root.querySelectorAll(selector)];
  // Opening: the headline rises at once; the car comes out of the dark as soon as its photo is ready.
  const hero = $('.lp-hero'), car = hero.querySelector('.lp-hero-photo img');
  rise(hero.querySelector('h1'), 80);
  appear([hero.querySelector('.lp-from'), hero.querySelector('.lp-intro'), hero.querySelector('.lp-price'), ...hero.querySelectorAll('.lp-act .lp-btn'), hero.querySelector('.lp-help')], {delay: 160, gap: 60});
  if (car) {
    hold(car);
    Promise.race([car.decode().catch(() => {}), new Promise(done => setTimeout(done, 2500))]).then(() => {
      car.classList.remove('is-held');
      car.animate([{opacity: 0, transform: 'scale(1.14)', filter: 'brightness(.25)'}, {opacity: 1, offset: .35}, {opacity: 1, transform: 'none', filter: 'none'}], {duration: 2200, easing: OUT});
    });
  }
  // Headlines on photos wait for their photo.
  for (const block of [...all('.lp-chapter'), ...all('.lp-kit.has-photo .lp-kit-top'), ...all('.lp-end')]) {
    const title = block.querySelector('h2'), rest = block.matches('.lp-chapter') ? [...block.querySelectorAll('p')] : block.matches('.lp-end') ? [...block.querySelectorAll('h2+p,.lp-act .lp-btn,.lp-visit')] : [];
    hold(title, ...rest);
    whenSeen(title, () => { rise(title); appear(rest, {delay: 260}); }, .1);
  }
  all('.lp-kit ul').forEach(list => list.querySelectorAll('svg *').forEach(x => x.setAttribute('pathLength', 1)));
  all('.lp-kit li').forEach((item, i) => { item.style.setProperty('--i', i % 4); hold(item); whenSeen(item, () => { item.classList.remove('is-held'); item.classList.add('is-drawn'); }, .4); });
  const bars = $('.lp-days');
  whenSeen(bars, () => [...bars.children].forEach((bar, i) => bar.animate([{transform: 'scaleY(0)'}, {transform: 'none'}], {duration: 600, delay: i * Math.min(45, 900 / bars.children.length), easing: OUT, fill: 'backwards'})), .5);
  unfold($('.lp-faq'));
  drag($('[data-lp-strip]'));

  // Scroll: the car drives on to the showroom floor, and each photo chapter covers the one before.
  const chapters = all('.lp-chapter'), bay = $('.lp-car'), ghost = $('.lp-ghost'), strip = $('[data-lp-strip]');
  const drift = (frame, photo) => ({on: photo && frame, at: passing, draw: t => { photo.style.transform = `translateY(${(t - .5) * 9}%) scale(1.1)`; }});
  follow(root, [
    {on: car && hero, at: box => -box.top / box.height, draw: t => { car.parentElement.style.transform = `translateY(${t * 16}%)`; }},
    {on: bay && $('.lp-floor'), at: (box, height) => entering(box, height) / .72, draw: t => { const left = (1 - t) ** 2; bay.style.transform = `translateX(${left * 46}%)`; ghost.style.transform = `translateX(${left * -9}%)`; }},
    ...chapters.map(chapter => ({on: chapter, at: entering, draw: t => { chapter.firstElementChild.style.scale = 1.24 - t * .2; }})),
    ...chapters.slice(0, -1).map((chapter, i) => { const shade = chapter.querySelector('.lp-shade'), copy = chapter.querySelector('.lp-wrap'), picture = chapter.firstElementChild; return {on: chapters[i + 1], at: entering, draw: t => { shade.style.opacity = t * .7; copy.style.transform = `translateY(${t * -90}px)`; picture.style.translate = `0 ${t * -7}%`; }}; }),
    {on: strip, at: (box, height) => entering(box, height) / .8, draw: t => { strip.style.transform = `translateX(${(1 - t) ** 2 * 26}%)`; }},
    drift($('.lp-pack figure'), $('.lp-pack img')), drift($('.lp-kit-top'), $('.lp-kit-top img')), drift($('.lp-end'), $('.lp-end>img'))
  ]);
}

// The request form opens over the page: step 1 is what they want, step 2 is how to reach them.
// The answers go to the "Unicars - Offer enquiries" form in Wix, and stay filled in if the visitor closes and comes back.
function requestForm(root, dialog, p, versions, electric) {
  const box = dialog.querySelector('[data-lp-form]'), side = dialog.querySelector('[data-lp-side]');
  const data = {intent: 'drive', version: '', city: '', matters: [], name: '', phone: '', email: '', consent: false};
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let origin, step = 1, err = {}, store, roles = {}, busy = false, shown = '';
  const target = role => Object.keys(roles).find(k => roles[k].role === role);
  const field = role => store?.getState().form?.fields.find(f => f.target === target(role));
  const version = () => data.intent === 'help' ? undefined : versions[data.version === '' ? -1 : Number(data.version)];
  const error = key => `<p class="lp-err" id="lpErr-${key}" role="alert" ${err[key] ? '' : 'hidden'}>${e(err[key])}</p>`;
  const chip = (type, name, value, on) => `<label class="lp-c"><input type="${type}" name="${name}" value="${e(value)}" ${on ? 'checked' : ''}><span>${e(value)}</span></label>`;
  const input = (key, label, attrs) => `<label><span class="lab">${label}</span><input class="lp-in" name="${key}" value="${e(data[key])}" aria-describedby="lpErr-${key}" ${err[key] ? 'aria-invalid="true"' : ''} ${attrs}>${error(key)}</label>`;
  const optional = '<small>(optional)</small>';
  const WORDS = {
    drive: {title: p.formTitle, sub: 'Tell us where. We’ll call you to agree a day and time.', send: 'Request my test drive', done: 'We have your request. An advisor will call you to agree a day and time.', name: 'Test drive'},
    price: {title: 'Get your price and finance options', sub: 'Tell us what you have in mind and we’ll send you the options.', send: 'Send me my options', done: 'We have your request. An advisor will be in touch with your price and finance options.', name: 'Price and finance'},
    help: {title: 'Let’s find the right one for you', sub: 'Tell us what matters to you. An advisor will call and talk you through it.', send: 'Ask an advisor to call me', done: 'We have your request. An advisor will call to help you choose.', name: 'Help choosing'}
  };
  const say = () => WORDS[data.intent];
  function drawSide() {
    const v = version();
    side.innerHTML = `<p class="lp-side-kind">${say().name}</p><p class="lp-side-name num">${e(v?.name || p.name)}</p><p class="lp-side-price">${v ? euro(v.price) : e(bare(p.price))}</p>${p.points.length ? `<ul class="lp-side-points">${p.points.map(x => `<li>${tick}<span>${e(x)}</span></li>`).join('')}</ul>` : ''}<p class="lp-side-tel">Prefer to talk? <a href="${tel(p.phone)}">Call ${e(p.phone)}</a></p>`;
  }
  const head = sub => `<div class="lp-prog" role="img" aria-label="Step ${step} of 2"><b class="is-on"></b><b ${step > 1 ? 'class="is-on"' : ''}></b></div><h2 id="lpTitle" tabindex="-1">${e(step === 1 ? say().title : 'How can we reach you?')}</h2><p class="lp-form-sub">${e(sub)}</p>`;
  const cities = () => `<fieldset aria-describedby="lpErr-city"><legend>Your nearest city ${data.intent === 'drive' ? '' : optional}</legend><div class="lp-chips">${(field('city')?.choices || []).map(c => chip('radio', 'city', c.value, data.city === c.value)).join('')}</div>${error('city')}</fieldset>`;
  const which = () => versions.length > 1 ? `<label><span class="lab">Which version?</span><span class="lp-select"><select class="lp-in" name="version"><option value="">I’m not sure yet</option>${versions.map((v, i) => `<option value="${i}" ${data.version === String(i) ? 'selected' : ''}>${e(v.name)}, ${euro(v.price)}</option>`).join('')}</select>${svg('<path d="m6 9 6 6 6-6"/>')}</span></label>` : '';
  const matters = () => `<fieldset><legend>What matters most to you? <small>Choose any that apply.</small></legend><div class="lp-chips is-two">${priorities(electric).map(x => chip('checkbox', 'matters', x, data.matters.includes(x))).join('')}</div></fieldset>`;
  // way: 1 brings the next step in from the right, -1 brings the last one back from the left.
  function draw(focus, way = 0) {
    drawSide();
    if (step === 3) {
      box.innerHTML = `<div class="lp-done" role="status"><i aria-hidden="true">${tick}</i><h2 id="lpTitle" tabindex="-1">Thank you, ${e(data.name.trim().split(/\s+/)[0])}.</h2><p>${say().done}</p><button class="lp-btn is-blue" type="button" data-lp-close><span>Back to the page</span><i aria-hidden="true">${arrow}</i></button></div>`;
    } else if (step === 1) {
      box.innerHTML = `${head(say().sub)}<form class="lp-f" novalidate>${data.intent === 'help' ? matters() : data.intent === 'price' ? which() + cities() : cities() + which()}<button class="lp-btn is-blue" type="submit"><span>Continue</span><i aria-hidden="true">${arrow}</i></button></form>`;
    } else {
      box.innerHTML = `${head('We’ll only use your details to answer this request.')}<form class="lp-f" novalidate>${input('name', 'Your name', 'type="text" autocomplete="name"')}<div class="lp-two">${input('phone', data.intent === 'price' ? `Phone ${optional}` : 'Phone', 'type="tel" inputmode="tel" autocomplete="tel"')}${input('email', 'Email address', 'type="email" inputmode="email" autocomplete="email"')}</div><div><label class="lp-ok"><input type="checkbox" name="consent" aria-describedby="lpErr-consent" ${data.consent ? 'checked' : ''}><span>${e(field('consent')?.label || 'I agree to be contacted about this enquiry.')}</span></label><a class="lp-policy" href="https://www.unicars.com/en/privacy.php" target="_blank" rel="noopener">Privacy policy</a>${error('consent')}</div>${error('form')}<div class="lp-send"><button class="lp-back" type="button">Back</button><button class="lp-btn is-blue" type="submit" ${busy ? 'disabled' : ''}><span>${busy ? 'Sending…' : say().send}</span><i aria-hidden="true">${arrow}</i></button></div><p class="lp-calm">No obligation to buy.</p></form>`;
    }
    if (way && !still) { const form = box.querySelector('.lp-f'); appear(step === 3 ? box.firstElementChild.children : [box.querySelector('h2'), box.querySelector('.lp-form-sub'), ...form.children], {x: step === 3 ? 0 : way * 36, y: step === 3 ? 18 : 0, gap: 38, duration: 620}); }
    box.classList.toggle('is-new', way === 1);
    if (focus) { box.querySelector(focus)?.focus({preventScroll: true}); box.scrollTop = dialog.scrollTop = 0; }
  }
  const showErrors = () => { draw(); const first = ['city', 'name', 'phone', 'email', 'consent'].find(k => err[k]); if (first) box.querySelector(`[name="${first}"]`)?.focus(); };
  async function send() {
    if (busy) return;
    busy = true; err = {}; draw();
    const values = requestValues(data, p, version(), location.href, versions.length), sent = {};
    for (const [role, value] of Object.entries(values)) if (field(role)) sent[target(role)] = value;
    store.setValues({...store.getState().values, ...sent});
    const outcome = await store.submit().catch(() => false);
    busy = false;
    if (!root.isConnected) return;
    if (outcome) { step = 3; track('promotion_request', p, {intent: data.intent, version: version()?.name}); draw('h2', 1); data.consent = false; return; }
    const errors = store.getState().errors;
    for (const key of ['name', 'phone', 'email', 'consent']) if (errors[target(key)]) err[key] = errors[target(key)];
    if (!Object.keys(err).length) err.form = `Your request wasn’t sent. Please try again, or call ${p.phone}.`;
    showErrors();
  }
  box.addEventListener('submit', event => {
    event.preventDefault();
    err = check(step, data);
    if (Object.keys(err).length) return showErrors();
    if (step === 1) { step = 2; draw('h2', 1); track('promotion_form_step2', p, {intent: data.intent}); } else send();
  });
  const read = event => {
    const t = event.target;
    if (t.name === 'consent') data.consent = t.checked;
    else if (t.name === 'matters') data.matters = [...box.querySelectorAll('[name=matters]:checked')].map(x => x.value);
    else if (t.name in data) { data[t.name] = t.value; if (t.name === 'version') drawSide(); }
    else return;
    const key = t.name;
    if (err[key]) { delete err[key]; const note = document.getElementById('lpErr-' + key); if (note) note.hidden = true; t.removeAttribute('aria-invalid'); }
  };
  box.addEventListener('input', read); box.addEventListener('change', read);
  dialog.addEventListener('click', event => {
    if (event.target.closest('.lp-back')) { step = 1; err = {}; draw('h2', -1); }
    else if (event.target === dialog || event.target.closest('[data-lp-close]')) shut();
  });
  const shut = () => still ? dialog.close() : closeDialog(dialog, origin);
  dialog.addEventListener('cancel', event => { if (event.target === dialog) { event.preventDefault(); shut(); } });
  dialog.addEventListener('close', () => { document.documentElement.style.removeProperty('--lp-gap'); });
  (async () => {
    try {
      const config = (await (await fetch('data/wix-forms.json')).json()).campaign;
      roles = config.hints;
      store = createFormStore({formId: config.formId});
      store.subscribe(state => {
        if (shown || !box.isConnected) return;
        if (state.form && !state.closed) { shown = 'ready'; draw(dialog.open && 'h2'); }
        else if (state.closed || state.errors[FORM_ERROR]) { shown = 'failed'; fail(); }
      });
      store.start();
    } catch { shown = 'failed'; fail(); }
  })();
  function fail() { drawSide(); box.innerHTML = `<h2 id="lpTitle" tabindex="-1">${e(say().title)}</h2><p class="lp-form-sub">The form didn’t load. Call us and we’ll arrange it.</p><a class="lp-btn is-blue" style="margin-top:22px" href="${tel(p.phone)}"><span>Call ${e(p.phone)}</span><i aria-hidden="true">${phoneIcon}</i></a>`; }
  return {
    open(intent, chosen, from) {
      origin = from;
      if (busy) return dialog.showModal();
      if (step === 3 || intent !== data.intent) step = 1;
      data.intent = intent; err = {};
      if (chosen) data.version = String(versions.indexOf(chosen));
      // Keeps the page still when its scrollbar goes away behind the form.
      document.documentElement.style.setProperty('--lp-gap', innerWidth - document.documentElement.clientWidth + 'px');
      dialog.showModal();
      if (shown === 'ready') draw('h2'); else if (shown === 'failed') fail(); else drawSide();
      if (!still) openDialog(dialog, from);
    }
  };
}

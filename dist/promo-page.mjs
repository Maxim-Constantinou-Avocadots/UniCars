// One landing page for every promotion. All of its content comes from the Promotions collection;
// versions, prices and figures come from Car Versions.
import {range} from './car-data.mjs';
import {loadPromotions} from './promo-data.mjs';
import {fill, euro, versionsOf, startVersion, chargeDays, check, requestValues, priorities, reasons, sceneSteps} from './promo-core.mjs';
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
export function photo(src, width, quality = 85) {
  if (!src.startsWith('https://static.wixstatic.com/media/') || src.includes('/v1/')) return src;
  return `${src}/v1/fit/w_${width},h_${width},q_${quality},enc_auto/photo.${/\.png$/i.test(src) ? 'png' : 'jpg'}`;
}
const img = (src, alt, {sizes = '100vw', eager = false} = {}) => src ? `<img src="${e(photo(src, 1600, eager ? 92 : 85))}" srcset="${[700, 1100, 1600, 2200, 2800].map(w => `${e(photo(src, w, eager ? 92 : 85))} ${w}w`).join(',')}" sizes="${sizes}" alt="${e(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '';
// Every button that opens the request form. data-lp-ask says what the visitor wants.
const ask = (intent, label, cls, from) => `<button type="button" class="button ${cls} action-button lp-btn" data-lp-ask="${intent}" data-lp-from="${from}" aria-haspopup="dialog"><span>${label}</span><span class="action-icon">${arrow}</span></button>`;
const book = from => ask('drive', 'Book a test drive', 'primary', from), quote = from => ask('price', 'Get price and finance', 'secondary', from);
const helpMe = from => `<p class="lp-help">${from === 'hero' ? 'No obligation to buy. ' : ''}Not sure what you need? <button type="button" data-lp-ask="help" data-lp-from="${from}" aria-haspopup="dialog">We’ll help you choose</button></p>`;
const tel = number => 'tel:+357' + number.replace(/\D/g, '');
const track = (event, promo, detail = {}) => window.dataLayer?.push({event, promotion: promo.id, ...detail});

function figures(list) { return list.map(f => `<div><dt>${e(f.label)}</dt><dd class="num">${e(f.value)}${f.unit ? `<small>${e(f.unit)}</small>` : ''}</dd></div>`).join(''); }
// The version's price stands behind the car, as large as the car itself.
const stageMarkup = (p, v) => `<p class="lp-ghost num" aria-hidden="true">${euro(v.price)}</p>${img(v.src, `${p.brand} ${v.name}`, {sizes: '(max-width:1100px) 100vw, 1100px'})}`;
// One card per version. The words every name starts with ("ID. Polo") go on their own small line.
function versionCards(versions, v) {
  const names = versions.map(x => x.name.split(' ')), top = Math.max(...versions.map(x => x.range || 0));
  let same = 0;
  while (names.length > 1 && names.every(n => n.length > same + 1 && n[same] === names[0][same])) same++;
  return versions.map((x, i) => `<label class="lp-v"><input type="radio" name="lpVersion" value="${i}" ${x === v ? 'checked' : ''}><span class="lp-card"><span class="lp-card-top"><span><small>${e(names[i].slice(0, same).join(' '))}</small> <b>${e(names[i].slice(same).join(' '))}</b></span><i aria-hidden="true">${tick}</i></span><span class="num lp-card-price">${euro(x.price)}</span>${top && x.range ? `<span class="lp-meter" aria-hidden="true"><span style="width:${Math.round(x.range / top * 100)}%"></span></span>` : ''}<span class="lp-card-facts">${x.figures.map(f => `<span><span>${e(f.label)}</span> <b>${e(f.value)} ${e(f.unit)}</b></span>`).join('')}</span></span></label>`).join('');
}
function rangeMarkup(v, km) {
  const days = chargeDays(v.range, km);
  return `<p>In the ${e(v.name)}, about every</p><p class="num" style="color:#fff">${days}<small>${days === 1 ? 'day' : 'days'}</small></p><ul class="lp-days" aria-hidden="true">${'<li></li>'.repeat(days)}</ul><p>Based on the official WLTP range of up to ${v.range} km. Your range depends on speed, load, climate control and driving style.</p>`;
}

// What the offer includes, right before the buttons: *Hero points* from the CMS. Nothing about the company goes here.
const tags = p => p.points.length ? `<ul class="lp-tags">${p.points.map(x => `<li>${KIT[/wireless|screen/i.test(x) ? 'screen' : /cable/i.test(x) ? 'plug' : /battery|charg/i.test(x) ? 'charge' : /roadside|call/i.test(x) ? 'phone' : /seat/i.test(x) ? 'seat' : /gearbox|automatic/i.test(x) ? 'gears' : /warranty|cover|guarantee/i.test(x) ? 'shield' : 'tick']}${e(x)}</li>`).join('')}</ul>` : '';
const score = p => p.rating ? `<p class="lp-score"><b>${e(p.rating.score)}</b><span>out of 5, ${p.rating.link ? `<a href="${e(p.rating.link)}" target="_blank" rel="noopener">${e(p.rating.source)}</a>` : e(p.rating.source)}</span></p>` : '';
// Questions on one side, the chosen answer on a photo beside them. On smaller screens each answer opens under its question.
const TOPICS = [[/after i send|call|contact/i, 'phone'], [/commit|obligation|warranty/i, 'shield'], [/month|financ|price|€|cost/i, 'euro'], [/away|where|travel/i, 'pin'], [/home/i, 'home'], [/charg|plug|electric|range/i, 'charge'], [/version|gti|quattro|sportback|add/i, 'gauge'], [/available|deliver|when/i, 'key']];
KIT.euro = svg('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.600a4.300 4.300 0 1 0 0 6.800M6.800 10.800h6M6.800 13.200h6"/>');
function questions(p) {
  const list = [{q: 'What happens after I send a request?', a: 'An advisor calls you to agree a day and time and answers your first questions. You drive the car, talk through price and finance, then decide in your own time.'}, ...p.faqs];
  const shot = p.gallery.at(-1) || p.closing, src = shot.src || p.hero.src;
  return `<section class="lp-faq"><div class="lp-wrap"><h2>Good questions. Straight answers.</h2><div class="lp-qa" data-lp-qa style="--tone:${p.colour}">
<div class="lp-qs">${list.map((x, i) => `<details name="lpFaq" ${i ? '' : 'open'}><summary><i aria-hidden="true">${KIT[TOPICS.find(([words]) => words.test(x.q))?.[1] || 'tick']}</i><span>${e(x.q)}</span>${svg('<path d="M12 5v14M5 12h14"/>')}</summary><div class="lp-a"><b aria-hidden="true">${e(x.q)}</b><p>${e(x.a)}</p></div></details>`).join('')}</div>
<div class="lp-answers"><div class="lp-answers-photo">${img(src, '', {sizes: '(max-width:1100px) 100vw, 800px'})}</div><div class="lp-ask"><p>Something else on your mind?</p><div>${ask('help', 'Ask an advisor', 'secondary', 'faq')}<a class="lp-tel" href="${tel(p.phone)}">${phoneIcon}Call ${e(p.phone)}</a></div></div></div>
</div></div></section>`;
}
function page(p, versions, v, km, electric) {
  const back = `background:${p.colour}`;
  const long = p.title.length > 22;
  return `<section class="lp-hero${long ? ' is-long' : ''}" style="${back};--tone:${p.colour};--focus:${p.hero.focus}%"><div class="lp-hero-photo">${img(p.hero.src, p.hero.alt, {sizes: '(max-width:1100px) 100vw, 75vw', eager: true})}</div><div class="lp-wrap">
<div class="lp-copy"><p class="lp-from">${brandMark(p)}<span>${e(p.availability || `Authorised ${p.brand} importer in Cyprus`)}</span></p><h1>${e(p.title)}</h1><p class="lp-intro">${e(p.intro)}</p>${p.price ? `<p class="lp-price"><strong class="num">${e(bare(p.price))}</strong><span>${e(sentence(p.conditions))}</span></p>` : ''}
${tags(p)}<div class="lp-act">${book('hero')}${quote('hero')}</div>${helpMe('hero')}${score(p)}</div></div></section>
${versions.length ? `<section class="lp-pick"><div class="lp-wrap"><div class="lp-pick-head"><h2>${e(p.choose.title || p.title)}</h2>${p.choose.text ? `<p class="lp-lead">${e(p.choose.text)}</p>` : ''}</div>
<div class="lp-floor" data-lp-stage>${stageMarkup(p, v)}</div>
${versions.length > 1 ? `<div class="lp-steps"><p data-lp-count role="status"></p><div><button type="button" data-lp-step="-1" aria-label="Previous version">${arrowBack}</button><button type="button" data-lp-step="1" aria-label="Next version">${arrow}</button></div></div>` : ''}</div>
<fieldset class="lp-versions" aria-label="Choose a version"><div data-lp-cards>${versionCards(versions, v)}</div></fieldset>
<div class="lp-wrap"><div class="lp-pick-cta">${book('versions')}${helpMe('versions')}</div>${p.choose.note ? `<p class="lp-note">${e(p.choose.note)}</p>` : ''}</div></section>`
: `<section class="lp-pack">${img(p.packageImage, p.packageAlt, {sizes: '(max-width:1100px) 100vw, 60vw'})}<div><h2>${e(p.choose.title || p.title)}</h2>${p.choose.text ? `<p class="lp-lead">${e(p.choose.text)}</p>` : ''}${p.price ? `<p class="lp-price"><strong class="num">${e(bare(p.price))}</strong><span>${e(sentence(p.conditions))}</span></p>` : ''}<dl class="lp-figs">${figures(p.figures)}</dl><div class="lp-pick-cta">${book('versions')}${quote('versions')}</div>${p.choose.note ? `<p class="lp-note">${e(p.choose.note)}</p>` : ''}</div></section>`}
<section class="lp-cover"><div class="lp-wrap">${p.cover.length ? `<h2>Looked after, long after you collect the keys.</h2><dl>${p.cover.map(c => `<div><dt class="num">${e(c.big)}</dt><dd><b>${e(c.title)}</b>${e(c.text)}</dd></div>`).join('')}</dl>` : ''}
<h3>Why buy from Unicars</h3><ul class="lp-why">${reasons(p, electric).map(x => `<li><i aria-hidden="true">${KIT[x.icon]}</i><b>${e(x.title)}</b><p>${e(x.text)}</p></li>`).join('')}</ul>
${p.reviews.length ? `<h3>What our customers say</h3>${score(p)}<div class="lp-reviews">${p.reviews.map(x => `<figure><blockquote>${e(x.quote)}</blockquote><figcaption><b>${e(x.name)}</b>${e(x.detail)}</figcaption></figure>`).join('')}</div>` : ''}</div></section>
${p.stories.length ? p.storiesSideBySide && p.stories.every(s => s.src) ? `<div class="lp-trio" style="${back}"><div class="lp-wrap">${p.stories.map(s => `<section>${img(s.src, s.alt || s.title, {sizes: '(max-width:1100px) 92vw, 42vw'})}<h2>${e(s.title)}</h2><p>${e(s.text)}</p></section>`).join('')}</div></div>` : p.stories.some(s => s.src) ? `<div class="lp-chapters${p.stories.length > 1 ? ' is-scene' : ''}" data-lp-scene style="${back};--tone:${p.colour};--count:${p.stories.length}"><div class="lp-scene">${p.stories.map(s => `<section class="lp-chapter">${img(s.src || p.hero.src, s.alt || s.title)}<div class="lp-wrap"><h2>${e(s.title)}</h2><p>${e(s.text)}</p></div></section>`).join('')}${p.stories.length > 1 ? `<div class="lp-marks"><div class="lp-wrap">${p.stories.map((s, i) => `<button type="button" data-lp-mark="${i}" aria-label="Show: ${e(s.title)}"><i></i></button>`).join('')}</div></div>` : ''}</div></div>` : `<div class="lp-says" style="${back}"><div class="lp-wrap">${p.stories.map(s => `<section><h2>${e(s.title)}</h2><p>${e(s.text)}</p></section>`).join('')}</div></div>` : ''}
${p.kit.length ? `<section class="lp-kit${p.kitPhoto.src ? ' has-photo' : ''}"><div class="lp-kit-top" ${p.kitPhoto.src ? `style="${back};--tone:${p.colour}"` : ''}>${img(p.kitPhoto.src, p.kitPhoto.alt, {})}<h2 class="lp-wrap">${e(p.kitTitle)}</h2></div><div class="lp-wrap"><ul>${p.kit.map(k => `<li><i aria-hidden="true">${KIT[k.icon]}</i><div><b>${e(k.name)}</b>${k.detail ? `<span>${e(k.detail)}</span>` : ''}</div></li>`).join('')}</ul>${p.kitPhoto.src ? '<p class="lp-note">The picture may show optional equipment.</p>' : ''}</div></section>` : ''}
${p.showRange && v?.range ? `<section class="lp-range" style="${back}"><div class="lp-wrap"><div><h2>How often would you charge?</h2><p>Set your daily drive and see how long one full charge lasts.</p><div class="lp-slider"><label for="lpKm"><span>Your daily drive</span><output for="lpKm" data-lp-km>${km} km</output></label><input id="lpKm" type="range" min="10" max="150" step="5" value="${km}"></div></div><div class="lp-answer" data-lp-range aria-live="polite">${rangeMarkup(v, km)}</div></div></section>` : ''}
${p.gallery.length > 1 ? `<section class="lp-gallery"><div class="lp-wrap"><h2>Take a closer look.</h2><div><button type="button" data-lp-slide="-1" aria-label="Previous photos">${arrowBack}</button><button type="button" data-lp-slide="1" aria-label="More photos">${arrow}</button></div></div><ul data-lp-strip tabindex="0" aria-label="Photos of the ${e(p.name)}">${p.gallery.map(x => `<li>${img(x.src, x.alt, {sizes: '(max-width:760px) 86vw, 900px'})}</li>`).join('')}</ul></section>` : ''}
${p.faqs.length ? questions(p) : ''}
<section class="lp-end" data-lp-request style="${back};--tone:${p.colour}">${img(p.closing.src || p.hero.src, p.closing.alt)}<div class="lp-wrap"><div class="lp-end-copy"><h2>${e(p.closing.title)}</h2><p>${e(p.closing.text)}</p>${p.showroom.length ? `<p class="lp-visit">${p.showroom.map((x, i) => i ? e(x) : `<b>${e(x)}</b>`).join('<br>')}<br><a class="lp-tel" href="${tel(p.phone)}">${phoneIcon}Call ${e(p.phone)}</a></p>` : ''}</div><div class="lp-form is-inline" data-lp-inline><p class="lp-wait" role="status">Preparing your form…</p></div></div></section>
${p.legal ? `<p class="lp-wrap lp-legal">${e(p.legal)}</p>` : ''}
<div class="lp-bar" data-lp-bar><span><small>${e(p.name)}</small><b>${e(bare(p.price))}</b></span>${book('bar')}</div>
<dialog class="lp-dialog" data-lp-dialog aria-labelledby="lpTitle"><button type="button" class="lp-x" data-lp-close aria-label="Close">${cross}</button><div class="lp-side" style="${back};--focus:${p.hero.focus}%"><div class="lp-side-photo">${img(p.hero.src, '', {sizes: '420px'})}</div><div class="lp-side-text" data-lp-side></div></div><div class="lp-form" data-lp-form><p class="lp-wait" role="status">Preparing your form…</p></div></dialog>`;
}

function closed(root) {
  root.innerHTML = `<div class="lp-wrap lp-state"><h1 style="font-size:clamp(38px,5cqw,64px);line-height:1.04">This promotion isn’t running.</h1><p>See what’s new and on offer from every Unicars brand.</p><a class="button primary action-button lp-btn" href="#offers"><span>See launches &amp; offers</span><span class="action-icon">${arrow}</span></a></div>`;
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
  const electric = model?.versions.some(x => x.powertrain === 'electric');
  document.title = p.title + ' | Unicars';
  root.innerHTML = page(p, versions, current, km, electric);
  const $ = name => root.querySelector(`[data-lp-${name}]`);
  const form = requestForm(root, $('dialog'), p, versions, electric);
  requestForm(root, null, p, versions, electric, $('inline'));
  root.addEventListener('click', event => {
    const step = event.target.closest('[data-lp-step]');
    if (step) return choose(versions.indexOf(current) + Number(step.dataset.lpStep));
    const slide = event.target.closest('[data-lp-slide]');
    if (slide) return $('strip').scrollBy({left: slide.dataset.lpSlide * $('strip').clientWidth * .7, behavior: still ? 'auto' : 'smooth'});
    const button = event.target.closest('[data-lp-ask]');
    if (!button) return;
    const {lpAsk: intent, lpFrom: from} = button.dataset;
    // The version counts only when the visitor asks from the version list; elsewhere they may not have one in mind.
    form.open(intent, from === 'versions' && intent !== 'help' ? current : undefined);
    track('promotion_book_click', p, {intent, position: from});
  });
  const row = $('cards'), cards = row ? [...row.children] : [];
  const place = card => card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
  // Shows a version everywhere on the page. The row moves so its card is in full view.
  function show(index, behavior) {
    current = versions[index];
    if ($('count')) $('count').textContent = `${index + 1} of ${versions.length} versions`;
    root.querySelectorAll('[data-lp-step]').forEach(x => { x.disabled = !versions[index + Number(x.dataset.lpStep)]; });
    if (behavior) row.scrollTo({left: place(cards[index]), behavior: still ? 'auto' : behavior});
  }
  function choose(index, behavior = 'smooth') {
    if (!versions[index] || versions[index] === current) return;
    cards[index].querySelector('input').checked = true;
    show(index, behavior);
    const old = $('stage').querySelector('img').src;
    $('stage').querySelector('.lp-ghost').textContent = euro(current.price);
    if (photo(current.src, 1600) !== old) $('stage').innerHTML = stageMarkup(p, current);
    if ($('range') && current.range) $('range').innerHTML = rangeMarkup(current, km);
    track('promotion_version', p, {version: current.name});
  }
  if (row) {
    show(versions.indexOf(current), 'auto');
    root.addEventListener('change', event => { if (event.target.name === 'lpVersion') choose(Number(event.target.value)); });
    // On a phone, the card a swipe stops on is the chosen one.
    let touched = false, rest;
    row.addEventListener('touchstart', () => { touched = true; }, {passive: true});
    row.addEventListener('scroll', () => {
      if (!touched) return;
      clearTimeout(rest);
      rest = setTimeout(() => {
        touched = false;
        const far = card => Math.abs(place(card) - row.scrollLeft);
        if (row.clientWidth <= 760) choose(cards.indexOf(cards.reduce((a, b) => far(b) < far(a) ? b : a)), null);
      }, 160);
    }, {passive: true});
  }
  root.addEventListener('input', event => {
    if (event.target.id !== 'lpKm') return;
    km = Number(event.target.value); $('km').textContent = km + ' km'; $('range').innerHTML = rangeMarkup(current, km);
  });
  // One answer at a time; beside the photo there is always one showing.
  const qa = $('qa');
  if (qa) {
    const all = [...qa.querySelectorAll('details')], wide = () => root.clientWidth > 1100;
    qa.addEventListener('toggle', event => { if (event.target.open) all.forEach(x => { if (x !== event.target) x.open = false; }); }, true);
    qa.addEventListener('click', event => { if (wide() && event.target.closest('summary')?.parentElement.open) event.preventDefault(); });
    new ResizeObserver(() => { if (wide() && !all.some(x => x.open)) all[0].open = true; }).observe(root);
  }
  scene($('scene'), $('bar'), still);
  // The phone bar shows only while neither the hero's own buttons nor the form on the page are in view.
  const inView = new Set(), watch = new IntersectionObserver(seen => {
    seen.forEach(x => inView[x.isIntersecting ? 'add' : 'delete'](x.target));
    $('bar')?.classList.toggle('is-away', inView.size > 0);
  });
  watch.observe(root.querySelector('.lp-act .lp-btn')); watch.observe($('inline'));
}

// The story photos share one screen: scrolling draws the next photo in from the right, like a view passing a car window.
// Each photo gets --in (0 to 1, how far it has arrived) and --out (how far the next one covers it); promo.css does the rest.
function scene(box, bar, still) {
  if (!box?.matches('.is-scene')) return;
  const stage = box.firstElementChild, photos = [...stage.querySelectorAll('.lp-chapter')], marks = [...stage.querySelectorAll('[data-lp-mark]')];
  const stepSize = () => (box.offsetHeight - stage.offsetHeight) / (photos.length - 1);
  let waiting = false;
  function draw() {
    waiting = false;
    const at = sceneSteps(-box.getBoundingClientRect().top / stepSize(), photos.length);
    photos.forEach((photo, i) => { photo.style.setProperty('--in', at[i]); photo.style.setProperty('--out', at[i + 1] || 0); });
    const now = at.filter(x => x >= .5).length - 1;
    marks.forEach((mark, i) => { mark.style.setProperty('--in', at[i]); if (i === now) mark.setAttribute('aria-current', 'true'); else mark.removeAttribute('aria-current'); });
  }
  const later = () => {
    if (!box.isConnected) { removeEventListener('scroll', later); removeEventListener('resize', fit); return; }
    if (!waiting) { waiting = true; requestAnimationFrame(draw); }
  };
  addEventListener('scroll', later, {passive: true}); addEventListener('resize', fit);
  // On a phone the booking bar covers the bottom of the screen, so the photos stop above it.
  function fit() { box.style.setProperty('--bar', (bar?.offsetHeight || 0) + 'px'); later(); }
  stage.addEventListener('click', event => {
    const mark = event.target.closest('[data-lp-mark]');
    if (mark) scrollTo({top: box.getBoundingClientRect().top + scrollY + stepSize() * mark.dataset.lpMark, behavior: still ? 'auto' : 'smooth'});
  });
  fit(); draw();
}

// The request form opens over the page: step 1 is what they want, step 2 is how to reach them.
// With `card`, the same request sits on the page itself, with every field in one step.
// The answers go to the "Unicars - Offer enquiries" form in Wix, and stay filled in if the visitor closes and comes back.
function requestForm(root, dialog, p, versions, electric, card) {
  const box = card || dialog.querySelector('[data-lp-form]'), side = dialog?.querySelector('[data-lp-side]');
  const id = card ? 'lpCard' : 'lp', from = card ? 'page' : 'popup';
  const data = {intent: 'drive', version: '', city: '', matters: [], name: '', phone: '', email: '', consent: false};
  let step = 1, err = {}, store, roles = {}, busy = false, shown = '';
  const target = role => Object.keys(roles).find(k => roles[k].role === role);
  const field = role => store?.getState().form?.fields.find(f => f.target === target(role));
  const version = () => data.intent === 'help' ? undefined : versions[data.version === '' ? -1 : Number(data.version)];
  const error = key => `<p class="lp-err" id="${id}Err-${key}" role="alert" ${err[key] ? '' : 'hidden'}>${e(err[key])}</p>`;
  const chip = (type, name, value, on) => `<label class="lp-c"><input type="${type}" name="${name}" value="${e(value)}" ${on ? 'checked' : ''}><span>${e(value)}</span></label>`;
  const input = (key, label, attrs) => `<label><span class="lab">${label}</span><input class="lp-in" name="${key}" value="${e(data[key])}" aria-describedby="${id}Err-${key}" ${err[key] ? 'aria-invalid="true"' : ''} ${attrs}>${error(key)}</label>`;
  const optional = '<small>(optional)</small>';
  const WORDS = {
    drive: {title: p.formTitle, sub: 'Tell us where. We’ll call you to agree a day and time.', send: 'Request my test drive', done: 'We have your request. An advisor will call you to agree a day and time.', name: 'Test drive'},
    price: {title: 'Get your price and finance options', sub: 'Tell us what you have in mind and we’ll send you the options.', send: 'Send me my options', done: 'We have your request. An advisor will be in touch with your price and finance options.', name: 'Price and finance'},
    help: {title: 'Let’s find the right one for you', sub: 'Tell us what matters to you. An advisor will call and talk you through it.', send: 'Ask an advisor to call me', done: 'We have your request. An advisor will call to help you choose.', name: 'Help choosing'}
  };
  const say = () => WORDS[data.intent];
  function drawSide() {
    if (!side) return;
    const v = version();
    side.innerHTML = `<p class="lp-side-kind">${say().name}</p><p class="lp-side-name num">${e(v?.name || p.name)}</p><p class="lp-side-price">${v ? euro(v.price) : e(bare(p.price))}</p>${p.points.length ? `<ul class="lp-side-points">${p.points.map(x => `<li>${tick}<span>${e(x)}</span></li>`).join('')}</ul>` : ''}<p class="lp-side-tel">Prefer to talk? <a href="${tel(p.phone)}">Call ${e(p.phone)}</a></p>`;
  }
  const head = sub => `<div class="lp-prog" role="img" aria-label="Step ${step} of 2"><b class="is-on"></b><b ${step > 1 ? 'class="is-on"' : ''}></b></div><h2 id="lpTitle" tabindex="-1">${e(step === 1 ? say().title : 'How can we reach you?')}</h2><p class="lp-form-sub">${e(sub)}</p>`;
  const cities = () => `<fieldset aria-describedby="${id}Err-city"><legend>Your nearest city ${data.intent === 'drive' ? '' : optional}</legend><div class="lp-chips">${(field('city')?.choices || []).map(c => chip('radio', 'city', c.value, data.city === c.value)).join('')}</div>${error('city')}</fieldset>`;
  const which = () => versions.length > 1 ? `<label><span class="lab">Which version?</span><span class="lp-select"><select class="lp-in" name="version"><option value="">I’m not sure yet</option>${versions.map((v, i) => `<option value="${i}" ${data.version === String(i) ? 'selected' : ''}>${e(v.name)}, ${euro(v.price)}</option>`).join('')}</select>${svg('<path d="m6 9 6 6 6-6"/>')}</span></label>` : '';
  const matters = () => `<fieldset><legend>What matters most to you? <small>Choose any that apply.</small></legend><div class="lp-chips is-two">${priorities(electric).map(x => chip('checkbox', 'matters', x, data.matters.includes(x))).join('')}</div></fieldset>`;
  const consent = () => `<div><label class="lp-ok"><input type="checkbox" name="consent" aria-describedby="${id}Err-consent" ${data.consent ? 'checked' : ''}><span>${e(field('consent')?.label || 'I agree to be contacted about this enquiry.')}</span></label><a class="lp-policy" href="https://www.unicars.com/en/privacy.php" target="_blank" rel="noopener">Privacy policy</a>${error('consent')}</div>`;
  const person = () => `${input('name', 'Your name', 'type="text" autocomplete="name"')}<div class="lp-two">${input('phone', data.intent === 'price' ? `Phone ${optional}` : 'Phone', 'type="tel" inputmode="tel" autocomplete="tel"')}${input('email', 'Email address', 'type="email" inputmode="email" autocomplete="email"')}</div>`;
  const cityList = () => `<label><span class="lab">Nearest city ${data.intent === 'drive' ? '' : optional}</span><span class="lp-select"><select class="lp-in" name="city" aria-describedby="${id}Err-city" ${err.city ? 'aria-invalid="true"' : ''}><option value="">Choose a city</option>${(field('city')?.choices || []).map(c => `<option value="${e(c.value)}" ${data.city === c.value ? 'selected' : ''}>${e(c.value)}</option>`).join('')}</select>${svg('<path d="m6 9 6 6 6-6"/>')}</span>${error('city')}</label>`;
  const kinds = () => `<fieldset><legend>What would you like?</legend><div class="lp-chips">${[['drive', 'Test drive'], ['price', 'Price and finance'], ['help', 'Help choosing']].map(([value, label]) => `<label class="lp-c"><input type="radio" name="intent" value="${value}" ${data.intent === value ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></fieldset>`;
  const sendButton = () => `<button class="button primary action-button lp-btn" type="submit" ${busy ? 'disabled' : ''}><span>${busy ? 'Sending…' : say().send}</span><span class="action-icon">${arrow}</span></button>`;
  function drawCard(focus) {
    box.innerHTML = step === 3 ? `<div class="lp-done" role="status"><i aria-hidden="true">${tick}</i><h3 tabindex="-1">Thank you, ${e(data.name.trim().split(/\s+/)[0])}.</h3><p>${say().done}</p></div>`
      : `<h3>${e(say().title)}</h3><p class="lp-form-sub">${{drive: 'Leave your details and we’ll call you to agree a day and time.', price: 'Leave your details and we’ll send you the options.', help: 'Leave your details and an advisor will call to help you choose.'}[data.intent]}</p><form class="lp-f" novalidate>${kinds()}${person()}<div class="${versions.length > 1 && data.intent !== 'help' ? 'lp-two' : ''}">${cityList()}${data.intent === 'help' ? '' : which()}</div>${consent()}${error('form')}${sendButton()}<p class="lp-calm">No obligation to buy.</p></form>`;
    if (focus) box.querySelector(focus)?.focus({preventScroll: true});
    if (step === 3) box.scrollIntoView({block: 'center'});
  }
  function draw(focus) {
    if (card) return drawCard(focus);
    drawSide();
    if (step === 3) {
      box.innerHTML = `<div class="lp-done" role="status"><i aria-hidden="true">${tick}</i><h2 id="lpTitle" tabindex="-1">Thank you, ${e(data.name.trim().split(/\s+/)[0])}.</h2><p>${say().done}</p><button class="button primary action-button lp-btn" type="button" data-lp-close><span>Back to the page</span><span class="action-icon">${arrow}</span></button></div>`;
    } else if (step === 1) {
      box.innerHTML = `${head(say().sub)}<form class="lp-f" novalidate>${data.intent === 'help' ? matters() : data.intent === 'price' ? which() + cities() : cities() + which()}<button class="button primary action-button lp-btn" type="submit"><span>Continue</span><span class="action-icon">${arrow}</span></button></form>`;
    } else {
      box.innerHTML = `${head('We’ll only use your details to answer this request.')}<form class="lp-f" novalidate>${person()}${consent()}${error('form')}<div class="lp-send"><button class="lp-back" type="button">Back</button>${sendButton()}</div><p class="lp-calm">No obligation to buy. Unicars is the authorised ${e(p.brand)} importer in Cyprus.</p></form>`;
    }
    if (focus) { box.querySelector(focus)?.focus({preventScroll: true}); box.scrollTop = dialog.scrollTop = 0; }
  }
  const showErrors = () => { draw(); const first = (card ? ['name', 'phone', 'email', 'city', 'consent'] : ['city', 'name', 'phone', 'email', 'consent']).find(k => err[k]); if (first) box.querySelector(`[name="${first}"]`)?.focus(); };
  async function send() {
    if (busy) return;
    busy = true; err = {}; draw();
    const values = requestValues(data, p, version(), location.href, versions.length), sent = {};
    for (const [role, value] of Object.entries(values)) if (field(role)) sent[target(role)] = value;
    store.setValues({...store.getState().values, ...sent});
    const outcome = await store.submit().catch(() => false);
    busy = false;
    if (!root.isConnected) return;
    if (outcome) { step = 3; track('promotion_request', p, {intent: data.intent, version: version()?.name, position: from}); draw(card ? 'h3' : 'h2'); data.consent = false; return; }
    const errors = store.getState().errors;
    for (const key of ['name', 'phone', 'email', 'consent']) if (errors[target(key)]) err[key] = errors[target(key)];
    if (!Object.keys(err).length) err.form = `Your request wasn’t sent. Please try again, or call ${p.phone}.`;
    showErrors();
  }
  box.addEventListener('submit', event => {
    event.preventDefault();
    err = card ? {...check(1, data), ...check(2, data)} : check(step, data);
    if (Object.keys(err).length) return showErrors();
    if (step === 1 && !card) { step = 2; draw('h2'); track('promotion_form_step2', p, {intent: data.intent}); } else send();
  });
  const read = event => {
    const t = event.target;
    if (t.name === 'consent') data.consent = t.checked;
    else if (t.name === 'matters') data.matters = [...box.querySelectorAll('[name=matters]:checked')].map(x => x.value);
    else if (t.name in data) { data[t.name] = t.value; if (t.name === 'version') drawSide(); if (t.name === 'intent') { if (event.type === 'change') { err = {}; draw('[name=intent]:checked'); } return; } }
    else return;
    const key = t.name;
    if (err[key]) { delete err[key]; const note = document.getElementById(`${id}Err-${key}`); if (note) note.hidden = true; t.removeAttribute('aria-invalid'); }
  };
  box.addEventListener('input', read); box.addEventListener('change', read);
  dialog?.addEventListener('click', event => {
    if (event.target.closest('.lp-back')) { step = 1; err = {}; draw('h2'); }
    else if (event.target === dialog || event.target.closest('[data-lp-close]')) dialog.close();
  });
  dialog?.addEventListener('close', () => { document.documentElement.style.removeProperty('--lp-gap'); });
  (async () => {
    try {
      const config = (await (await fetch('data/wix-forms.json')).json()).campaign;
      roles = config.hints;
      store = createFormStore({formId: config.formId});
      store.subscribe(state => {
        if (shown || !box.isConnected) return;
        if (state.form && !state.closed) { shown = 'ready'; draw(dialog?.open && 'h2'); }
        else if (state.closed || state.errors[FORM_ERROR]) { shown = 'failed'; fail(); }
      });
      store.start();
    } catch { shown = 'failed'; fail(); }
  })();
  function fail() { drawSide(); box.innerHTML = `${card ? `<h3>${e(say().title)}</h3>` : `<h2 id="lpTitle" tabindex="-1">${e(say().title)}</h2>`}<p class="lp-form-sub">The form didn’t load. Call us and we’ll arrange it.</p><a class="button primary action-button lp-btn" style="margin-top:22px" href="${tel(p.phone)}"><span>Call ${e(p.phone)}</span><span class="action-icon">${phoneIcon}</span></a>`; }
  return {
    open(intent, chosen) {
      if (busy) return dialog.showModal();
      if (step === 3 || intent !== data.intent) step = 1;
      data.intent = intent; err = {};
      if (chosen) data.version = String(versions.indexOf(chosen));
      // Keeps the page still when its scrollbar goes away behind the form.
      document.documentElement.style.setProperty('--lp-gap', innerWidth - document.documentElement.clientWidth + 'px');
      dialog.showModal();
      if (shown === 'ready') draw('h2'); else if (shown === 'failed') fail(); else drawSide();
    }
  };
}

// One landing page for every promotion. All of its content comes from the Promotions collection;
// versions, prices and figures come from Car Versions.
import {range} from './car-data.mjs';
import {loadPromotions} from './promo-data.mjs';
import {fill, euro, versionsOf, startVersion, chargeDays, check, requestValues} from './promo-core.mjs';
import {createFormStore, FORM_ERROR} from './js/wix/form-store.js';

const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const svg = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const arrow = svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'), down = svg('<path d="M12 5v14m-6-6 6 6 6-6"/>'), tick = svg('<path d="m5 12 5 5 9-10"/>');
const phoneIcon = svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>');
// Wix Media resizes on request, so phones never download the full photo.
export function photo(src, width) {
  if (!src.startsWith('https://static.wixstatic.com/media/') || src.includes('/v1/')) return src;
  return `${src}/v1/fit/w_${width},h_${width},q_85,enc_auto/photo.${/\.png$/i.test(src) ? 'png' : 'jpg'}`;
}
const img = (src, alt, {sizes = '100vw', eager = false} = {}) => src ? `<img src="${e(photo(src, 1600))}" srcset="${[700, 1100, 1600, 2200].map(w => `${e(photo(src, w))} ${w}w`).join(',')}" sizes="${sizes}" alt="${e(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '';
const book = (cls = 'is-blue') => `<button type="button" class="lp-btn ${cls}" data-lp-book><span>Book a test drive</span><i aria-hidden="true">${arrow}</i></button>`;
const tel = number => 'tel:+357' + number.replace(/\D/g, '');
const track = (event, promo, detail = {}) => window.dataLayer?.push({event, promotion: promo.id, ...detail});

function figures(list) { return list.map(f => `<div><dt>${e(f.label)}</dt><dd class="num">${e(f.value)}${f.unit ? `<small>${e(f.unit)}</small>` : ''}</dd></div>`).join(''); }
function stageMarkup(p, v) {
  const cut = v?.src;
  return `<div class="lp-stage ${cut ? 'is-cutout' : 'is-photo'}">${cut ? img(v.src, `${p.brand} ${v.name}`, {sizes: '(max-width:1100px) 100vw, 760px'}) : img(p.packageImage, p.packageAlt, {sizes: '(max-width:1100px) 100vw, 860px'})}</div>`;
}
function rangeMarkup(v, km) {
  const days = chargeDays(v.range, km);
  return `<p>In the ${e(v.name)}, about every</p><p class="num" style="color:#fff">${days}<small>${days === 1 ? 'day' : 'days'}</small></p><ul class="lp-days" aria-hidden="true">${'<li></li>'.repeat(days)}</ul><p>Based on the official WLTP range of up to ${v.range} km. Your range depends on speed, load, climate control and driving style.</p>`;
}

function page(p, versions, v, km) {
  const back = `background:${p.colour}`;
  return `<header class="lp-head"><div class="lp-wrap"><a href="#home" aria-label="Unicars home"><img src="${e(window.uniAsset('assets/logo.png'))}" alt="Unicars. Driving your stories." width="158" height="43"></a><div class="lp-head-side"><a class="lp-tel" href="${tel(p.phone)}" aria-label="Call the showroom on ${e(p.phone)}">${phoneIcon}<span>${e(p.phone)}</span></a>${book()}</div></div></header>
<section class="lp-hero" style="${back}"><div class="lp-hero-art" style="--fade:${p.hero.fade}%">${img(p.hero.src, p.hero.alt, {sizes: '(max-width:760px) 100vw, 60vw', eager: true})}</div><div class="lp-wrap"><h1>${e(p.title)}</h1><p>${e(p.intro)} ${p.price ? `<strong>${e(p.price)}</strong>` : ''} ${e(p.conditions)}</p><div class="lp-actions">${book()}${p.secondButton ? `<button type="button" class="lp-btn is-line" data-lp-to="lpPick"><span>${e(p.secondButton)}</span><i aria-hidden="true">${down}</i></button>` : ''}</div></div></section>
<div class="lp-wrap lp-main"><section class="lp-pick" id="lpPick"><h2>${e(p.choose.title || p.title)}</h2>${p.choose.text ? `<p class="lp-lead">${e(p.choose.text)}</p>` : ''}<div data-lp-stage>${stageMarkup(p, v)}</div><dl class="lp-figs" data-lp-figures aria-live="polite">${figures(v?.figures || p.figures)}</dl>
${versions.length ? `<fieldset class="lp-versions" aria-label="Choose a version">${versions.map((x, i) => `<label class="lp-v"><input type="radio" name="lpVersion" value="${i}" ${x === v ? 'checked' : ''}><span><i aria-hidden="true">${tick}</i><span><b>${e(x.name)}</b><em>${e(x.line)}</em></span><span class="num">${euro(x.price)}</span></span></label>`).join('')}</fieldset>` : ''}${p.choose.note ? `<p class="lp-note">${e(p.choose.note)}</p>` : ''}</section>
<div class="lp-form-col" id="lpForm"><div class="lp-form" data-lp-form><p class="lp-wait" role="status">Preparing your form…</p></div><div class="lp-form-foot">Prefer to talk?<a class="lp-tel" href="${tel(p.phone)}">Call ${e(p.phone)}</a></div></div></div>
${p.stories.length ? `<div class="lp-wrap lp-stories${p.stories.some(s => s.src) ? '' : ' is-text'}">${p.stories.map(s => `<section class="lp-story">${s.src ? `<figure>${img(s.src, s.alt || s.title, {sizes: '(max-width:760px) 100vw, 800px'})}</figure>` : ''}<div><h3>${e(s.title)}</h3><p>${e(s.text)}</p></div></section>`).join('')}</div>` : ''}
${p.kit.length ? `<section class="lp-wrap lp-kit"><h2>${e(p.kitTitle)}</h2><ul class="lp-check">${p.kit.map(k => `<li>${tick}<span>${e(k)}</span></li>`).join('')}</ul></section>` : ''}
${p.showRange && v?.range ? `<section class="lp-range" style="${back}"><div class="lp-wrap"><div><h2>How often would you charge?</h2><p>Set your daily drive and see how long one full charge lasts.</p><div class="lp-slider"><label for="lpKm"><span>Your daily drive</span><output for="lpKm" data-lp-km>${km} km</output></label><input id="lpKm" type="range" min="10" max="150" step="5" value="${km}"></div></div><div class="lp-answer" data-lp-range aria-live="polite">${rangeMarkup(v, km)}</div></div></section>` : ''}
<section class="lp-wrap lp-next"><h2>What happens next</h2><ol class="lp-steps">${[['Send your request', 'Pick what you’d like, choose your city and leave your details.'], ['We call you', 'A Unicars advisor agrees a day and time that suits you, and answers your first questions.'], ['Take the wheel', 'Drive the car, talk through price and finance, then decide in your own time.']].map(([t, d], i) => `<li><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></section>
${p.cover.length ? `<section class="lp-cover"><div class="lp-wrap"><h2>Looked after, long after you collect the keys.</h2><dl>${p.cover.map(c => `<div><dt class="num">${e(c.big)}</dt><dd><b>${e(c.title)}</b>${e(c.text)}</dd></div>`).join('')}</dl></div></section>` : ''}
${p.faqs.length ? `<section class="lp-faq"><div class="lp-wrap"><h2>Before you book</h2><div>${p.faqs.map((q, i) => `<details ${i ? '' : 'open'}><summary>${e(q.q)}${svg('<path d="M12 5v14M5 12h14"/>')}</summary><p>${e(q.a)}</p></details>`).join('')}</div></div></section>` : ''}
<section class="lp-end"><div class="lp-wrap"><div class="lp-end-card" style="${back}"><div class="lp-end-copy"><h2>${e(p.closing.title)}</h2><p>${e(p.closing.text)}</p><div class="lp-actions">${book()}</div>${p.showroom.length ? `<p class="lp-visit">${p.showroom.map((x, i) => i ? e(x) : `<b>${e(x)}</b>`).join('<br>')}</p>` : ''}</div>${img(p.closing.src || p.hero.src, p.closing.alt, {sizes: '(max-width:760px) 100vw, 620px'})}</div></div></section>
<div class="lp-foot" role="contentinfo"><div class="lp-wrap">${p.legal ? `<p>${e(p.legal)}</p>` : ''}<nav aria-label="Legal"><a href="https://www.unicars.com/en/privacy.php" target="_blank" rel="noopener">Privacy policy</a><a href="https://www.unicars.com/en/terms.php" target="_blank" rel="noopener">Terms of use</a><a href="#home">Unicars home</a><span style="align-self:center">© ${new Date().getFullYear()} Unicars Ltd</span></nav></div></div>
<div class="lp-bar" data-lp-bar><span><small>${e(p.name)}</small><b>${e((p.price || '').replace(/[,.]$/, ''))}</b></span>${book()}</div>`;
}

function closed(root) {
  root.innerHTML = `<header class="lp-head"><div class="lp-wrap"><a href="#home" aria-label="Unicars home"><img src="${e(window.uniAsset('assets/logo.png'))}" alt="Unicars" width="158" height="43"></a></div></header><div class="lp-wrap lp-state"><h1 style="font-size:clamp(38px,5cqw,64px);line-height:1.04">This promotion isn’t running.</h1><p>See what’s new and on offer from every Unicars brand.</p><a class="lp-btn is-blue" href="#offers"><span>See launches &amp; offers</span><i aria-hidden="true">${arrow}</i></a></div>`;
}

export async function mountPromo(root, id) {
  if (!root) return;
  const promo = (await loadPromotions()).find(x => x.id === id);
  if (!root.isConnected) return;
  if (!promo || promo.stage !== 'live') return closed(root);
  const model = promo.modelKey ? (await range().catch(() => [])).find(m => m.id === promo.modelKey) : null;
  if (!root.isConnected) return;
  const p = fill(promo, model?.price), versions = versionsOf(promo, model);
  let current = versions[startVersion(promo, versions)], km = 40;
  document.title = p.title + ' | Unicars';
  root.innerHTML = page(p, versions, current, km);
  const $ = name => root.querySelector(`[data-lp-${name}]`);
  const form = requestForm(root, $('form'), p, () => current);
  const go = to => document.getElementById(to)?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  root.addEventListener('click', event => {
    if (event.target.closest('[data-lp-book]')) { form.drive(); go('lpForm'); track('promotion_book_click', p); }
    const to = event.target.closest('[data-lp-to]'); if (to) go(to.dataset.lpTo);
  });
  root.addEventListener('change', event => {
    if (event.target.name !== 'lpVersion') return;
    current = versions[Number(event.target.value)];
    $('stage').innerHTML = stageMarkup(p, current); $('figures').innerHTML = figures(current.figures);
    if ($('range') && current.range) $('range').innerHTML = rangeMarkup(current, km);
    form.refresh(); track('promotion_version', p, {version: current.name});
  });
  root.addEventListener('input', event => {
    if (event.target.id !== 'lpKm') return;
    km = Number(event.target.value); $('km').textContent = km + ' km'; $('range').innerHTML = rangeMarkup(current, km);
  });
  // The phone bar steps aside while the form is on screen.
  new IntersectionObserver(seen => $('bar')?.classList.toggle('is-away', seen[0].isIntersecting), {threshold: .15}).observe(document.getElementById('lpForm'));
}

function requestForm(root, box, p, version) {
  const data = {drive: true, city: '', name: '', phone: '', email: '', consent: false};
  let step = 1, err = {}, store, roles = {}, busy = false, shown = '';
  const target = role => Object.keys(roles).find(k => roles[k].role === role);
  const field = role => store?.getState().form?.fields.find(f => f.target === target(role));
  const error = key => `<p class="lp-err" id="lpErr-${key}" role="alert" ${err[key] ? '' : 'hidden'}>${e(err[key])}</p>`;
  const chip = (name, label, value, on) => `<label class="lp-c"><input type="radio" name="${name}" value="${e(value)}" ${on ? 'checked' : ''}><span>${e(label)}</span></label>`;
  const input = (key, label, attrs) => `<label><span class="lab">${label}</span><input class="lp-in" name="${key}" value="${e(data[key])}" aria-describedby="lpErr-${key}" ${err[key] ? 'aria-invalid="true"' : ''} ${attrs}>${error(key)}</label>`;
  const summary = () => { const v = version(); return `<div class="lp-sum" data-lp-sum><span><b>${e(v?.name || p.name)}</b><br>${data.drive ? 'Test drive' : 'Price and finance'}${data.city ? ', ' + e(data.city) : ''}</span><b>${v ? euro(v.price) : e(p.price.replace(/[,.]$/, ''))}</b></div>`; };
  const head = () => `${p.availability ? `<p class="lp-avail">${tick}<span>${e(p.availability)}</span></p>` : ''}<h2 tabindex="-1">${e(p.formTitle)}</h2><p class="lp-form-sub">Two short steps. A request doesn’t commit you to buying.</p><div class="lp-prog"><span class="track"><b style="width:${step * 50}%"></b></span><em>Step ${step} of 2</em></div>`;
  function draw(focus) {
    if (step === 3) {
      box.innerHTML = `<div class="lp-done" role="status"><i aria-hidden="true">${tick}</i><h2 tabindex="-1">Thank you, ${e(data.name.trim().split(/\s+/)[0])}.</h2><p>${data.drive ? 'We have your request. An advisor will call you to agree a day and time.' : 'We have your request. An advisor will be in touch with your price and finance options.'}</p>${summary()}<a class="lp-btn is-white" href="${tel(p.phone)}"><span>Can’t wait? Call ${e(p.phone)}</span><i aria-hidden="true">${phoneIcon}</i></a></div>`;
      root.querySelector('.lp-form-foot').hidden = true;
    } else if (step === 1) {
      box.innerHTML = `${head()}<form class="lp-f" novalidate><fieldset><legend>What would you like?</legend><div class="lp-chips">${chip('want', 'Book a test drive', 'drive', data.drive)}${chip('want', 'Get price and finance options', 'price', !data.drive)}</div></fieldset><fieldset aria-describedby="lpErr-city"><legend>Your nearest city</legend><div class="lp-chips is-city">${(field('city')?.choices || []).map(c => chip('city', c.label, c.value, data.city === c.value)).join('')}</div>${error('city')}</fieldset><button class="lp-btn is-blue" type="submit"><span>Continue</span><i aria-hidden="true">${arrow}</i></button></form>`;
    } else {
      box.innerHTML = `${head()}${summary()}<form class="lp-f" novalidate>${input('name', 'Your name', 'type="text" autocomplete="name"')}${input('phone', data.drive ? 'Phone, so we can agree a time' : 'Phone (optional)', 'type="tel" inputmode="tel" autocomplete="tel"')}${input('email', 'Email address', 'type="email" inputmode="email" autocomplete="email"')}<div><label class="lp-ok"><input type="checkbox" name="consent" aria-describedby="lpErr-consent" ${data.consent ? 'checked' : ''}><span>${e(field('consent')?.label || 'I agree to be contacted about this enquiry.')}</span></label><a class="lp-policy" href="https://www.unicars.com/en/privacy.php" target="_blank" rel="noopener">Privacy policy</a>${error('consent')}</div>${error('form')}<button class="lp-btn is-blue" type="submit" ${busy ? 'disabled' : ''}><span>${busy ? 'Sending…' : data.drive ? 'Request my test drive' : 'Get my price options'}</span><i aria-hidden="true">${arrow}</i></button><button class="lp-back" type="button">Back to step 1</button></form>`;
    }
    if (focus) box.querySelector(focus)?.focus({preventScroll: true});
  }
  // A new step starts at its first line, even when the button that opened it was lower down the page.
  const next = () => { draw('h2'); if (box.getBoundingClientRect().top < 100) document.getElementById('lpForm').scrollIntoView({block: 'start'}); };
  const showErrors = () => { draw(); const first = ['city', 'name', 'phone', 'email', 'consent'].find(k => err[k]); if (first) box.querySelector(`[name="${first}"]`)?.focus(); };
  async function send() {
    if (busy) return;
    busy = true; err = {}; draw();
    const values = requestValues(data, p, version(), location.href), sent = {};
    for (const [role, value] of Object.entries(values)) if (field(role)) sent[target(role)] = value;
    store.setValues({...store.getState().values, ...sent});
    const outcome = await store.submit().catch(() => false);
    busy = false;
    if (!root.isConnected) return;
    if (outcome) { step = 3; track('promotion_request', p, {intent: data.drive ? 'test drive' : 'price', version: version()?.name}); next(); return; }
    const errors = store.getState().errors;
    for (const key of ['name', 'phone', 'email', 'consent']) if (errors[target(key)]) err[key] = errors[target(key)];
    if (!Object.keys(err).length) err.form = `Your request wasn’t sent. Please try again, or call ${p.phone}.`;
    showErrors();
  }
  box.addEventListener('submit', event => {
    event.preventDefault();
    err = check(step, data);
    if (Object.keys(err).length) return showErrors();
    if (step === 1) { step = 2; next(); track('promotion_form_step2', p); } else send();
  });
  const read = event => {
    const t = event.target;
    if (t.name === 'want') data.drive = t.value === 'drive';
    else if (t.name === 'consent') data.consent = t.checked;
    else if (t.name in data) data[t.name] = t.value;
    else return;
    const key = t.name;
    if (err[key]) { delete err[key]; const note = document.getElementById('lpErr-' + key); if (note) note.hidden = true; t.removeAttribute('aria-invalid'); }
  };
  box.addEventListener('input', read); box.addEventListener('change', read);
  box.addEventListener('click', event => { if (event.target.closest('.lp-back')) { step = 1; err = {}; next(); } });
  (async () => {
    try {
      const config = (await (await fetch('data/wix-forms.json')).json()).campaign;
      roles = config.hints;
      store = createFormStore({formId: config.formId});
      store.subscribe(state => {
        if (shown || !box.isConnected) return;
        if (state.form && !state.closed) { shown = 'ready'; draw(); }
        else if (state.closed || state.errors[FORM_ERROR]) { shown = 'failed'; fail(); }
      });
      store.start();
    } catch { fail(); }
  })();
  function fail() { box.innerHTML = `<h2>${e(p.formTitle)}</h2><p class="lp-form-sub">The form didn’t load. Call us and we’ll arrange it.</p><a class="lp-btn is-blue" style="margin-top:22px" href="${tel(p.phone)}"><span>Call ${e(p.phone)}</span><i aria-hidden="true">${phoneIcon}</i></a>`; }
  return {
    refresh() { const box2 = box.querySelector('[data-lp-sum]'); if (box2) box2.outerHTML = summary(); },
    drive() { if (step === 1 && shown === 'ready') { data.drive = true; const radio = box.querySelector('[name=want][value=drive]'); if (radio) radio.checked = true; } }
  };
}

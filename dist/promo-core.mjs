// Promotions collection → landing pages and homepage banners. Pure functions, no page code.
import {mediaUrl, brandName, slug} from './cms-values.mjs';
import {facts} from './compare-core.mjs';

export const lines = text => String(text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
const rows = text => lines(text).map(line => line.split('|').map(x => x.trim()));
export const euro = n => '€' + Math.round(n).toLocaleString('en-IE');
const text = value => String(value ?? '').trim();
const day = value => text(value?.$date || value).slice(0, 10);
const colour = value => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(text(value)) ? text(value) : '#1d2437';
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Nicosia'}).format(now);

// "Rear-view camera, with front and rear sensors" → name and detail, plus the icon that suits it.
const ICONS = [
  [/carplay|android auto/i, 'phone'], [/wireless.*charg/i, 'charge'], [/vehicle to|bidirectional/i, 'home'], [/cable/i, 'plug'],
  [/camera|parking sensor/i, 'camera'], [/cruise|cockpit|driver display/i, 'gauge'], [/side assist|traffic alert|front assist/i, 'radar'], [/lane/i, 'lane'],
  [/navigation/i, 'pin'], [/screen|display|infotainment/i, 'screen'], [/climate|air condition/i, 'climate'], [/headl(?:ight|amp)|led/i, 'light'],
  [/keyless|digital key/i, 'key'], [/alarm|airbag/i, 'shield'], [/gearbox|dsg|transmission/i, 'gears'], [/seat/i, 'seat'], [/tailgate|boot/i, 'tailgate'], [/wheel|bumper/i, 'wheel']
];
export function feature(line) {
  const [, name, detail] = line.match(/^(.{6,}?)(?:\s*[|,]\s*|\s+(?=with\s))(.+)$/i) || [, line, ''];
  return {name, detail: detail && detail[0].toUpperCase() + detail.slice(1), icon: ICONS.find(([words]) => words.test(name))?.[1] || ICONS.find(([words]) => words.test(line))?.[1] || 'tick'};
}

// "live", "early" (before Start date) or "ended" (the day after End date).
export const stage = (data, now = today()) => day(data.endDate) && day(data.endDate) < now ? 'ended' : day(data.startDate) > now ? 'early' : 'live';

export function promotion(data, now) {
  const id = slug(data.pageAddress || data.modelKey || data.title);
  if (data.published !== true || !text(data.title) || !id) return null;
  return {
    id, stage: stage(data, now), order: data.sortOrder ?? 9999,
    title: text(data.title), brand: brandName(data.brand), name: text(data.shortName) || text(data.title), modelKey: text(data.modelKey),
    launch: !/offer/i.test(data.promotionType || ''),
    banner: {image: mediaUrl(data.bannerImage), title: text(data.bannerTitle), line: text(data.bannerLine)},
    intro: text(data.intro), price: text(data.priceText), conditions: text(data.priceConditions),
    hero: {src: mediaUrl(data.heroImage), alt: text(data.heroAlt) || text(data.title), fade: Math.min(60, Math.max(0, Number(data.heroFade ?? 22) || 0)), focus: Math.min(100, Math.max(0, Number(data.heroFocus ?? 50)))},
    points: lines(data.heroPoints).slice(0, 4),
    colour: colour(data.backgroundColour),
    choose: {title: text(data.chooseTitle), text: text(data.chooseText), note: text(data.priceNote)},
    showVersions: data.showVersions === true, defaultVersion: text(data.defaultVersion).toLowerCase(),
    packageImage: mediaUrl(data.packageImage), packageAlt: text(data.packageAlt) || text(data.title),
    figures: rows(data.figures).filter(x => x.length > 2).map(([value, unit, label]) => ({value, unit, label})),
    formTitle: text(data.formTitle) || 'Book your test drive', availability: text(data.availability),
    stories: [1, 2, 3].map(n => ({src: mediaUrl(data[`story${n}Image`]), title: text(data[`story${n}Title`]), text: text(data[`story${n}Text`]), alt: text(data[`story${n}Alt`])})).filter(x => x.title),
    storiesSideBySide: data.storiesSideBySide === true,
    gallery: (Array.isArray(data.gallery) ? data.gallery : []).map(x => ({src: mediaUrl(x), alt: text(x.alt || x.description)})).filter(x => x.src),
    kitTitle: text(data.equipmentTitle) || 'Standard equipment', kit: lines(data.equipment).map(feature), kitPhoto: {src: mediaUrl(data.equipmentImage), alt: text(data.equipmentAlt)},
    showRange: data.showRangePlanner === true,
    cover: rows(data.cover).filter(x => x[1]).map(([big, title, detail = '']) => ({big, title, text: detail})),
    why: rows(data.whyUnicars).filter(x => x[1]).slice(0, 4).map(([title, detail]) => ({title, text: detail})),
    rating: rows(data.rating).filter(x => x[1] && /^[1-5]([.,]\d)?$/.test(x[0])).map(([score, source, link = '']) => ({score, source, link: /^https:\/\//.test(link) ? link : ''}))[0],
    reviews: rows(data.reviews).filter(x => x[1]).slice(0, 3).map(([quote, name, detail = '']) => ({quote, name, detail})),
    faqs: rows(data.faqs).filter(x => x[1]).map(([q, a]) => ({q, a})),
    closing: {title: text(data.closingTitle) || 'Take the next step.', text: text(data.closingText), src: mediaUrl(data.closingImage), alt: text(data.closingAlt)},
    showroom: lines(data.showroom), phone: text(data.phone) || '22 204 222', legal: text(data.legal)
  };
}
// Why buy from Unicars, when *Why Unicars* is empty. Sources: the site's About, Quality and Servicing pages.
export function reasons(p, electric) {
  const list = p.why.length ? p.why : [
    {title: `Authorised ${p.brand} importer`, text: 'Genuine parts, and staff trained by factory trainers.'},
    {title: 'Five cities across Cyprus', text: 'Find us in Nicosia, Limassol, Larnaca, Paphos and Paralimni.'},
    {title: 'ISO 9001 since 2006', text: 'Our quality management is certified to the international standard.'},
    electric ? {title: 'Our own charging network', text: 'Plus Cyprus’s first high-voltage battery repair centre.'} : {title: 'Two-year guarantee', text: 'On all workshop work and the genuine parts we fit.'}
  ];
  return list.map(x => ({...x, icon: [[/charg|battery|electric/i, 'charge'], [/importer|official|authori[sz]ed/i, 'shield'], [/cit(y|ies)|showroom|near/i, 'pin'], [/guarantee|parts|workshop/i, 'gears']].find(([words]) => words.test(x.title))?.[1] || 'tick'}));
}
export const promotions = (items, now) => {
  const seen = new Set();
  return items.map(x => promotion(x, now)).filter(p => p && !seen.has(p.id) && seen.add(p.id)).sort((a, b) => a.order - b.order);
};

// {price} in any text becomes the lowest price in Car Versions, so a price is only ever edited once.
export function fill(value, price) {
  if (typeof value === 'string') return value.replaceAll('{price}', price ? euro(price) : 'the current price');
  if (Array.isArray(value)) return value.map(x => fill(x, price));
  return value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v, price)])) : value;
}

const shown = value => value.lo === value.hi ? value.lo : value.hi;
export function versionsOf(promo, model) {
  if (!promo.showVersions || !model) return [];
  // Trim names are used only when every version has its own; otherwise all versions keep their full CMS name.
  const names = model.versions.map(v => v.trimName), ownNames = names.every(Boolean) && new Set(names).size === names.length;
  return model.versions.map(v => {
    const f = facts({model, version: v});
    const name = !ownNames ? v.title : v.trimName.toLowerCase().includes(model.model.toLowerCase()) ? v.trimName : `${model.model} ${v.trimName}`;
    const range = f.range ? Number(f.range.hi) : 0, electric = v.powertrain === 'electric';
    return {
      id: v.id, name, price: v.price, range, src: promo.packageImage || mediaUrl(v.photo),
      // Facts the name already gives are not repeated.
      line: [
        f.battery && electric && !name.includes(`${shown(f.battery)} kWh`) && `${shown(f.battery)} kWh battery`,
        range && `up to ${range} km`,
        !name.includes(`${v.powerPs} PS`) && v.powerPs && `${v.powerPs} PS`,
        f.sprint && name.includes(`${v.powerPs} PS`) && `0 to 100 km/h in ${f.sprint.lo} s`
      ].filter(Boolean).join(', ').replace(/^u/, 'U'),
      figures: [
        range && {value: range, unit: 'km', label: electric ? 'Range, up to' : 'Electric range, up to'},
        f.fuel && {value: shown(f.fuel), unit: 'l/100 km', label: 'Combined fuel use, up to'},
        f.sprint && {value: f.sprint.lo, unit: 's', label: '0 to 100 km/h'},
        v.powerPs && {value: v.powerPs, unit: 'PS', label: 'Maximum power'},
        f.dc && {value: shown(f.dc), unit: 'kW', label: 'DC fast charging, up to'}
      ].filter(Boolean).slice(0, 4)
    };
  });
}
export function startVersion(promo, versions) {
  const at = versions.findIndex(v => promo.defaultVersion && [v.id, v.name].some(x => x.toLowerCase() === promo.defaultVersion));
  return at < 0 ? versions.reduce((best, v, i) => v.price < versions[best].price ? i : best, 0) : at;
}
export const chargeDays = (range, km) => Math.max(1, Math.floor(range / km));

/* ---- Request form. The questions, rules and inbox belong to the "Unicars - Offer enquiries" form in Wix. ---- */
// Local numbers are typed without a country code: 99 123456 → +35799123456.
export function phoneNumber(value) {
  const raw = text(value).replace(/[^\d+]/g, '');
  if (!raw) return '';
  if (raw.startsWith('+')) return raw;
  if (raw.startsWith('00')) return '+' + raw.slice(2);
  return raw.length === 11 && raw.startsWith('357') ? '+' + raw : raw.length === 8 ? '+357' + raw : raw;
}
export function check(step, form) {
  const err = {};
  if (step === 1) { if (form.intent === 'drive' && !form.city) err.city = 'Please choose a city so the right team calls you.'; return err; }
  if (text(form.name).length < 2) err.name = 'Please enter your name.';
  const phone = phoneNumber(form.phone);
  if ((form.intent !== 'price' || phone) && !/^\+\d{10,15}$/.test(phone)) err.phone = 'Please enter a phone number, for example 99 123456.';
  if (!/^\S+@\S+\.\S{2,}$/.test(text(form.email))) err.email = 'Please enter an email like name@example.com.';
  if (form.consent !== true) err.consent = 'Please tick this so we can reply to you.';
  return err;
}
// What the visitor can say matters to them. Range only makes sense for electric cars.
export const priorities = electric => ['A lower price', 'Monthly payments', 'Space', ...(electric ? ['Driving range'] : ['Fuel economy']), 'Performance', 'Comfort and technology'];
// `versions` is how many the promotion has: with a choice and none picked, the advisor sees that the visitor is unsure.
export function requestValues(form, promo, version, page, versions = 0) {
  const message = [
    form.intent === 'price' && 'Please send price and finance options.',
    form.intent === 'help' && 'Please call me and help me choose.',
    form.matters?.length && `What matters most: ${form.matters.join(', ')}.`,
    versions > 1 && !version && 'Not sure which version yet.'
  ].filter(Boolean).join(' ');
  return {
    intent: form.intent === 'drive' ? 'Request a test drive' : 'Ask about this offer',
    offer: [promo.title, version?.name, version && euro(version.price)].filter(Boolean).join(' · ').slice(0, 300),
    name: text(form.name), email: text(form.email), phone: phoneNumber(form.phone), city: form.city,
    message, consent: form.consent === true, page
  };
}

/* ---- Homepage banner ---- */
// Links each banner to its promotion by model key. A promotion with its own banner artwork updates or adds a slide;
// an ended promotion takes its slide down.
export function linkBanners(campaigns, list) {
  const ended = new Set(list.filter(p => p.stage === 'ended').map(p => p.modelKey));
  const live = list.filter(p => p.stage === 'live');
  for (const p of live) ended.delete(p.modelKey);
  const kept = campaigns.filter(c => !ended.has(c.model)).map(c => {
    const p = live.find(x => x.modelKey && x.modelKey === c.model);
    return p ? {...c, promo: p.id, title: p.banner.title || c.title, line: p.banner.line || c.line,
      // New artwork brings its own caption colour.
      ...(p.banner.image ? {image: p.banner.image, tone: [p.colour, p.colour, p.colour], light: false} : {})} : c;
  });
  const added = live.filter(p => p.banner.image && !campaigns.some(c => c.model === p.modelKey)).map(p => ({
    id: 'promo-' + p.id, brand: p.brand, title: p.banner.title || p.title, line: p.banner.line, name: p.name, type: p.launch ? 'launch' : 'offer',
    model: p.modelKey, image: p.banner.image, tone: [p.colour, p.colour, p.colour], promo: p.id
  }));
  return [...added, ...kept];
}

// How far each story photo has arrived, from 0 to 1, after scrolling `position` steps. Each photo rests before and after it moves.
export function sceneSteps(position, count) {
  return Array.from({length: count}, (_, i) => i ? Math.round(Math.min(1, Math.max(0, (position - i + .85) / .7)) * 1000) / 1000 : 1);
}

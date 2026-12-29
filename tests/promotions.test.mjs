import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reasons, feature, promotions, fill, versionsOf, startVersion, chargeDays, check, phoneNumber, requestValues, linkBanners, stage, sceneSteps} from '../dist/promo-core.mjs';

const read = f => readFileSync(f, 'utf8');
const seed = JSON.parse(read('data-imports/promotions-2026-12-24.json'));
const list = promotions(seed.items, '2026-12-24');
const [raval, kodiaq, polo] = list;
const model = {model: 'Raval', equipment: '', versions: [
  {id: 'raval-plus', title: 'Raval Plus 37 kWh', trimName: 'Raval Plus', price: 30900, powertrain: 'electric', powerPs: 135, batteryKwh: 37, summary: 'The 37 kWh LFP battery gives the Raval Plus 305–328 km of WLTP range. The motor delivers 264 Nm and takes the car from 0 to 100 km/h in 9.9 seconds. DC charging peaks at 90 kW.'},
  {id: 'raval-endurance', title: 'Raval Endurance 52 kWh', trimName: 'Endurance', price: 34900, powertrain: 'electric', powerPs: 211, batteryKwh: 52, summary: 'Endurance has the longest WLTP range at 413–446 km. Its 52 kWh NMC battery supports up to 105 kW DC charging. With 290 Nm of torque it reaches 100 km/h in 7.1 seconds. Consumption is 13.6–14.8 kWh/100 km combined WLTP.'}]};
const campaigns = [{id: 'cupra-raval', model: 'cupra-raval', title: 'A', line: 'a', image: 'a.webp'}, {id: 'troc', model: 'volkswagen-tiguan', title: 'B', line: 'b', image: 'b.webp'}];

test('Records become landing pages and every field used exists in the collection', () => {
  assert.deepEqual(list.map(p => p.id), ['cupra-raval', 'skoda-kodiaq', 'volkswagen-id-polo', 'volkswagen-t-roc', 'audi-q4-e-tron', 'volkswagen-id-3-neo']);
  const keys = new Set(seed.collection.fields.map(f => f.key));
  for (const item of seed.items) for (const key of Object.keys(item)) assert.ok(keys.has(key), key);
  const used = [...read('dist/promo-core.mjs').matchAll(/\bdata\.(\w+)/g)].map(m => m[1]);
  for (const key of used) assert.ok(keys.has(key), key);
  assert.equal(kodiaq.figures.length, 4);
  assert.equal(raval.cover.length, 3);
});
test('A hidden, untitled or duplicate record gives no page', () => {
  assert.equal(promotions([{...seed.items[0], published: false}, {published: true, modelKey: 'x'}]).length, 0);
  assert.equal(promotions([seed.items[0], seed.items[0]]).length, 1);
});
test('Dates start and end a promotion, last day included', () => {
  assert.equal(stage({endDate: '2026-12-24'}, '2026-12-24'), 'live');
  assert.equal(stage({endDate: '2026-12-23'}, '2026-12-24'), 'ended');
  assert.equal(stage({startDate: {$date: '2027-01-01T00:00:00Z'}}, '2026-12-24'), 'early');
  assert.equal(stage({}, '2026-12-24'), 'live');
});
test('Versions, prices and figures come from Car Versions', () => {
  const versions = versionsOf(raval, model);
  assert.deepEqual(versions.map(v => v.name), ['Raval Plus', 'Raval Endurance']);
  assert.equal(startVersion(raval, versions), 1);
  assert.equal(startVersion({defaultVersion: 'gone'}, versions), 0);
  assert.equal(versions[1].line, '52 kWh battery, up to 446 km, 211 PS');
  assert.deepEqual(versions[1].figures.map(f => String(f.value)), ['446', '7.1', '211', '105']);
  assert.equal(chargeDays(446, 40), 11);
  assert.deepEqual(versionsOf(kodiaq, model), []);
  const text = fill(raval, 29900);
  assert.equal(text.price, 'From €29,900,');
  assert.equal(text.faqs[0].q, 'Is €29,900 the full price?');
});
test('Versions that share a trim name keep their full names, and one photo can serve them all', () => {
  const summary = 'Up to 331 km of WLTP range and 0–100 km/h in 9.5 seconds. DC charging peaks at 88 kW.';
  const versions = versionsOf(polo, {model: 'ID. Polo', equipment: '', versions: [
    {id: '1', title: 'ID. Polo 37 kWh Trend · 116 PS', trimName: 'Trend', price: 26900, powertrain: 'electric', powerPs: 116, batteryKwh: 37, summary, photo: 'https://static.wixstatic.com/media/a.jpg'},
    {id: '2', title: 'ID. Polo 37 kWh Life · 116 PS', trimName: 'Life', price: 29900, powertrain: 'electric', powerPs: 116, batteryKwh: 37, summary},
    {id: '3', title: 'ID. Polo 52 kWh Life · 211 PS', trimName: 'Life', price: 35900, powertrain: 'electric', powerPs: 211, batteryKwh: 52, summary}]});
  assert.equal(versions[0].name, 'ID. Polo 37 kWh Trend · 116 PS');
  assert.equal(versions[0].line, 'Up to 331 km, 0 to 100 km/h in 9.5 s');
  assert.equal(startVersion(polo, versions), 2);
  assert.ok(versions.every(v => v.src === polo.packageImage));
});
test('The banner opens the landing page, and other slides keep the model page', () => {
  const linked = linkBanners(campaigns, [raval, kodiaq]);
  assert.equal(linked[0].promo, 'cupra-raval');
  assert.equal(linked[0].title, 'A');
  assert.equal(linked[1].promo, undefined);
  assert.equal(linked.length, 2);
  const js = read('dist/home.js');
  assert.match(js, /campaignHref=c=>c\.promo\?'#promo-'\+c\.promo:'#range-'\+c\.model/);
  assert.match(js, /data-hs-discover\]'\)\.href=campaignHref\(c\)/);
  assert.match(read('dist/app.js'), /startsWith\('promo-'\)\)\{html=window\.renderUniPromo/);
});
test('New artwork on an existing slide replaces its words and caption colour', () => {
  const [slide] = linkBanners([{id: 'troc', model: 'volkswagen-t-roc', title: 'Old', line: 'old', image: 'old.webp', tone: ['#eee', '#eee', '#eee'], light: true}], list);
  assert.equal(slide.title, 'The new Volkswagen T-Roc');
  assert.equal(slide.line, 'Now from €28,900.');
  assert.equal(slide.light, false);
  assert.deepEqual(slide.tone, ['#2b2420', '#2b2420', '#2b2420']);
  assert.match(slide.image, /^https:\/\/static\.wixstatic\.com/);
});
test('A promotion with artwork adds a slide, and an ended one removes its slide', () => {
  const added = linkBanners(campaigns, promotions([{title: 'New', published: true, modelKey: 'seat-leon', brand: 'seat', bannerImage: 'https://static.wixstatic.com/media/x.jpg'}], '2026-12-24'));
  assert.equal(added[0].promo, 'seat-leon');
  assert.equal(added.length, 3);
  const ended = linkBanners(campaigns, promotions([{...seed.items[0], endDate: '2026-12-01'}], '2026-12-24'));
  assert.deepEqual(ended.map(c => c.id), ['troc']);
  const early = linkBanners(campaigns, promotions([{...seed.items[0], startDate: '2027-01-01'}], '2026-12-24'));
  assert.equal(early[0].promo, undefined);
});
test('Equipment lines split into a name, a detail and a fitting icon', () => {
  assert.deepEqual(feature('Rear-view camera, with front and rear sensors'), {name: 'Rear-view camera', detail: 'With front and rear sensors', icon: 'camera'});
  assert.deepEqual(feature('Side Assist with Rear Traffic Alert'), {name: 'Side Assist', detail: 'With Rear Traffic Alert', icon: 'radar'});
  assert.deepEqual(feature('12.9-inch touchscreen'), {name: '12.9-inch touchscreen', detail: '', icon: 'screen'});
  for (const item of seed.items) for (const line of (item.equipment || '').split('\n').filter(Boolean)) assert.notEqual(feature(line).icon, 'tick', line);
});
test('The request form checks each step and fills the Wix offer form', () => {
  assert.ok(check(1, {intent: 'drive'}).city);
  assert.deepEqual(check(1, {intent: 'help'}), {});
  assert.deepEqual(Object.keys(check(2, {intent: 'drive'})), ['name', 'phone', 'email', 'consent']);
  assert.deepEqual(check(2, {intent: 'price', name: 'Maria', phone: '', email: 'm@example.com', consent: true}), {});
  assert.ok(check(2, {intent: 'help', name: 'Maria', phone: '', email: 'm@example.com', consent: true}).phone);
  assert.equal(phoneNumber('99 123456'), '+35799123456');
  assert.equal(phoneNumber('00357 99 123456'), '+35799123456');
  assert.equal(phoneNumber('+44 7700 900123'), '+447700900123');
  const form = JSON.parse(read('tests/fixtures/wix-form-schemas.json')).campaign, hints = JSON.parse(read('dist/data/wix-forms.json')).campaign.hints;
  const values = requestValues({intent: 'drive', name: 'Maria', phone: '99123456', email: 'm@example.com', city: 'Nicosia', consent: true}, raval, {name: 'Raval VZ', price: 37900}, 'https://x/#promo-cupra-raval');
  assert.equal(values.offer, 'The new CUPRA Raval · Raval VZ · €37,900');
  const unsure = requestValues({intent: 'help', matters: ['A lower price', 'Driving range'], name: 'Maria', phone: '99123456', email: 'm@example.com', city: '', consent: true}, raval, undefined, 'https://x/', 3);
  assert.equal(unsure.offer, 'The new CUPRA Raval');
  assert.equal(unsure.message, 'Please call me and help me choose. What matters most: A lower price, Driving range. Not sure which version yet.');
  assert.ok(form.fields.find(f => hints[f.target].role === 'intent').choices.some(c => c.value === unsure.intent));
  for (const f of form.fields.filter(f => f.required)) assert.ok(values[hints[f.target].role], f.label);
  for (const f of form.fields.filter(f => f.choices.length)) assert.ok(f.choices.some(c => c.value === values[hints[f.target].role]), f.label);
});

test('Landing pages use the site’s own buttons and never resize them', () => {
  const page = read('dist/promo-page.mjs'), css = read('dist/promo.css');
  assert.equal([...page.matchAll(/class="[^"]*lp-btn/g)].length, [...page.matchAll(/class="button [^"]*action-button lp-btn/g)].length);
  assert.doesNotMatch(css, /lp-btn[^{}]*\{[^}]*(min-height|padding|border-radius|background)/);
});

test('Trust points: standard reasons fit the car, and ratings and reviews show only when filled in', () => {
  const raval = list.find(x => x.id === 'cupra-raval');
  assert.equal(raval.rating, undefined);
  assert.deepEqual(raval.reviews, []);
  assert.match(reasons(raval, true)[0].title, /CUPRA/);
  assert.match(reasons(raval, true)[3].title, /charging/);
  assert.doesNotMatch(reasons(raval, false)[3].title, /charging/);
  const filled = promotions([{...seed.items[0], rating: '4.7 | 25 Google reviews | https://example.com', reviews: 'Great | Maria | Nicosia', whyUnicars: 'One | Two'}], '2026-12-24')[0];
  assert.equal(filled.rating.score, '4.7');
  assert.equal(filled.reviews[0].name, 'Maria');
  assert.equal(reasons(filled, true).length, 1);
  assert.equal(promotions([{...seed.items[0], rating: 'great | x'}], '2026-12-24')[0].rating, undefined);
});

test('Stories sit side by side only when the record says so', () => {
  assert.equal(polo.storiesSideBySide, true);
  assert.ok(polo.stories.length === 3 && polo.stories.every(s => s.src && s.alt));
  assert.equal(raval.storiesSideBySide, false);
});

test('Story photos arrive one at a time while scrolling, and rest before and after', () => {
  assert.deepEqual(sceneSteps(-2, 3), [1, 0, 0]);
  assert.deepEqual(sceneSteps(0, 3), [1, 0, 0]);
  assert.deepEqual(sceneSteps(.5, 3), [1, .5, 0]);
  assert.deepEqual(sceneSteps(1, 3), [1, 1, 0]);
  assert.deepEqual(sceneSteps(9, 3), [1, 1, 1]);
  const css = readFileSync(new URL('../dist/promo.css', import.meta.url), 'utf8');
  assert.match(css, /prefers-reduced-motion:no-preference\)\{\n\.lp-chapters\.is-scene/);
});

test('Hero tags hold only what the CMS says about the offer, and the page has its own request form', () => {
  const source = readFileSync(new URL('../dist/promo-page.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /years in Cyprus/);
  assert.match(source, /<section class="lp-end" data-lp-request[^]*data-lp-inline/);
  const records = JSON.parse(readFileSync(new URL('../data-imports/promotions-2026-12-24.json', import.meta.url), 'utf8'));
  const found = JSON.stringify(records).match(/"heroPoints":"[^"]+"/g);
  assert.equal(found.length, 6);
  for (const points of found) { assert.equal(points.split('\\n').length, 4); assert.doesNotMatch(points, /cyprus|unicars|importer/i); }
});

test('There is one request form: buttons lead to it, and nothing opens over the page', () => {
  const read = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
  const source = read('promo-page.mjs');
  assert.doesNotMatch(source, /<dialog|showModal|aria-haspopup/);
  assert.equal(source.match(/requestForm\(root/g).length, 2);
  assert.match(source, /root\.lpTest = /);
  assert.match(read('app.js'), /getElementById\('promoRoot'\)\?\.lpTest/);
});

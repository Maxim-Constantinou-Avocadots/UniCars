import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { figures, show, engines, metricsFor, scaleFor, explain, neighbours } from '../dist/drive-compare.mjs';

const read = path => readFile(new URL('../dist/' + path, import.meta.url), 'utf8');
const text = f => Object.fromEntries(Object.entries(f).filter(([, v]) => v?.lo).map(([k, v]) => [k, show(v)]));

test('figures are read from the CMS wording', () => {
  assert.deepEqual(text(figures({ powertrain: 'mild_hybrid', powerPs: 150, summary: '250 Nm of torque and 0–100 km/h in 8.1 seconds. Fuel consumption is 5.1–5.6 L/100 km combined WLTP. Top speed is 226 km/h. Combined CO₂ emissions are 117–128 g/km.' })),
    { fuel: '5.1–5.6', sprint: '8.1', co2: '117–128', torque: '250', power: '150' });
  assert.deepEqual(text(figures({ powertrain: 'plug_in_hybrid', powerPs: 204, summary: '126–143 km of combined electric range and 0–100 km/h in 7.4 seconds. Weighted fuel use is 1.1–1.4 L/100 km combined WLTP. With the battery depleted, fuel use is 4.9–5.4 L/100 km.' })),
    { fuel: '1.1–1.4', empty: '4.9–5.4', range: '126–143', sprint: '7.4', power: '204' });
  for (const [summary, range] of [['Electric range is 80–87 km. It reaches 100 km/h in 5.7 seconds.', '80–87'], ['Up to 123 km on electricity, 1.5 L/100 km combined WLTP.', '123'], ['The 20 kWh battery provides 117–126 km of WLTP electric range.', '117–126'], ['Weighted combined consumption of 1.3 L/100 km and 12.8 kWh/100 km.', undefined]])
    assert.equal(figures({ powertrain: 'plug_in_hybrid', summary }).range && show(figures({ powertrain: 'plug_in_hybrid', summary }).range), range);
});

test('eHub listings use their technical details and unreadable figures are left out', () => {
  assert.deepEqual(text(figures({ powertrain: 'petrol', technical: ['Combined CO2: 117 - 131 g/km', 'Combined Consumption: 5,2 – 5,8 l/100km'] })), { fuel: '5.2–5.8', co2: '117–131' });
  assert.deepEqual(text(figures({ powertrain: 'plug_in_hybrid', technical: ['Electric Range : 132-142 Km', 'Combined Consumption: 15,7–14,7 kWh/100 km plus 0,40,3 l/100km'] })), { range: '132–142' });
  assert.deepEqual(figures({ powertrain: 'petrol' }), {});
});

const v = (id, powerPs, fuel, sprint, extra = {}) => ({ id, powerPs, powertrain: 'petrol', price: 20000 + powerPs, title: id, summary: `0–100 km/h in ${sprint} seconds. Fuel consumption is ${fuel} L/100 km combined WLTP.`, ...extra });

test('versions share a row per engine and split only where the figures differ', () => {
  const manual = v('a', 95, '5.1', '10.8', { transmission: 'manual' }), auto = v('b', 95, '5.3', '11.5', { transmission: 'automatic' }), strong = v('c', 150, '6.0', '8.1'), trim = v('d', 150, '6.0', '8.1');
  const rows = engines([manual, auto, strong, trim], auto);
  assert.deepEqual(rows.map(r => r.label), ['95 PS petrol manual', '95 PS petrol automatic', '150 PS petrol']);
  assert.deepEqual(rows.map(r => r.selected), [false, true, false]);
  assert.deepEqual(metricsFor(rows[1].figures), ['fuel', 'sprint', 'power']);
  assert.equal(scaleFor('fuel', rows), 8);
  assert.equal(explain('fuel', rows[1], rows, 'Polo').note, 'About 53 litres for every 1,000 km');
  assert.match(explain('sprint', rows[1], rows, 'Polo').body, /quickest is the 150 PS petrol, at 8\.1 seconds/);
  assert.match(explain('sprint', rows[2], rows, 'Polo').body, /No other engine in the Polo range is quicker/);
});

test('a single engine is compared with similar models of the same brand', () => {
  const own = v('own', 150, '6.0', '8.1'), car = { id: 'x', model: 'X', brand: 'SEAT', bodyStyle: 'SUV', versions: [own] };
  const model = (id, brand, bodyStyle, versions) => ({ id, model: id, brand, bodyStyle, versions });
  const current = engines(car.versions, own)[0];
  const list = neighbours(car, current, [car, model('hatch', 'SEAT', 'Hatchback', [v('h', 151, '5.0', '9')]), model('suv', 'SEAT', 'SUV', [v('s', 300, '7.0', '6')]), model('other', 'Audi', 'SUV', [v('o', 150, '6', '8')]), model('ev', 'SEAT', 'SUV', [v('e', 150, '6', '8', { powertrain: 'electric' })])]);
  assert.deepEqual(list.map(r => r.link), ['#range-suv', '#range-hatch']);
});

test('the formula panel is gone and electric cars keep their charging options', async () => {
  const [view, index, module] = await Promise.all([read('car-view.mjs'), read('index.html'), read('drive-compare.mjs')]);
  assert.doesNotMatch(view, /Three factors in your estimate|costFormula|driveIcon/);
  assert.match(view, /!y\.length\?\(0,c\.jsx\)\(DriveCompare,/);
  assert.match(view, /Three ways to charge/);
  assert.match(index, /href="drive-compare\.css"/);
  assert.doesNotMatch(module, /skoda-|volkswagen-|audi-|cupra-|seat-/, 'no per-car settings');
});

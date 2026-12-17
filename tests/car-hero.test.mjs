import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { heroKit, heroWarranty, heroFuel, heroFigure, heroNote, photoFit, displayPhoto } from '../dist/car-hero.mjs';

const read = path => readFile(new URL('../dist/' + path, import.meta.url), 'utf8');

test('every Product Page A car uses the shared hero and eHub offers keep theirs', async () => {
  const [view, index] = await Promise.all([read('car-view.mjs'), read('index.html')]);
  assert.match(view, /if\(!e\.offer\)return\(0,c\.jsx\)\(CarHero,/);
  assert.match(index, /href="car-hero\.css"/);
  const hero = await read('car-hero.mjs');
  assert.doesNotMatch(hero, /skoda-|volkswagen-|audi-(?!')|cupra-|seat-/, 'no per-car settings');
});

test('equipment labels are short, complete and prefer equipment over cables', () => {
  assert.deepEqual(heroKit('Glass roof\nMatrix LED headlights\nHeated RS Lounge sports seats\n20-inch Draconis alloys'), ['Glass roof', 'Matrix LED headlights', 'Heated RS Lounge sports seats']);
  assert.deepEqual(heroKit('Mode 3 charging cable (16 A)\nAdaptive cruise control'), ['Adaptive cruise control', 'Mode 3 charging cable']);
  assert.deepEqual(heroKit('LED headlights\\nPark assist'), ['LED headlights', 'Park assist']);
  assert.deepEqual(heroKit('An item that is far too long to sit comfortably inside a label'), []);
  assert.deepEqual(heroKit(undefined), []);
});

test('warranty shows the battery only on electric cars', () => {
  const text = '5 years | Vehicle warranty or 100,000 km, whichever comes first\n8 years | High-voltage battery or 160,000 km, whichever comes first, on plug-in hybrids';
  assert.deepEqual(heroWarranty(text, true), { icon: 'battery', term: '8 years or 160,000 km', kind: 'battery warranty' });
  assert.deepEqual(heroWarranty(text, false), { icon: 'shield', term: '5 years or 100,000 km', kind: 'vehicle warranty' });
  assert.equal(heroWarranty('', true), null);
});

test('fuel label and figures describe the real line-up', () => {
  assert.equal(heroFuel(['electric']), 'Fully electric');
  assert.equal(heroFuel(['petrol', 'diesel']), 'Petrol or diesel');
  assert.equal(heroFuel(['petrol', 'diesel', 'mild_hybrid']), 'Choice of 3 powertrains');
  assert.deepEqual(heroFigure({ k: 'WLTP range', v: 'up to 568 km', n: 'x' }), { label: 'Maximum WLTP range', value: '568', unit: 'km', note: 'x', text: false });
  assert.deepEqual(heroFigure({ k: 'Power', v: '204–286 PS', n: '' }), { label: 'Power', value: '204–286', unit: 'PS', note: '', text: false });
  assert.equal(heroFigure({ k: 'Transmission', v: 'Manual / Automatic' }).text, true);
  const car = { brand: 'Volkswagen', powertrains: ['petrol', 'diesel'], versions: [{ transmission: 'manual' }, { transmission: 'automatic' }] };
  assert.equal(heroNote({ k: 'Indicative price from', n: 'Life' }, car, 'Golf'), 'Golf · Life');
  assert.equal(heroNote({ k: 'Transmission', n: 'Petrol' }, car, 'Golf'), 'Depends on the version');
  assert.equal(heroNote({ k: 'Powertrain', n: 'SUV' }, car, 'Golf'), 'On the starting version');
});

test('photos keep the car in view and load at display size', () => {
  assert.deepEqual(photoFit(1920, 826, false), { contain: false, position: '80% 50%' });
  assert.deepEqual(photoFit(1920, 1280, false), { contain: false, position: '62% 50%' });
  assert.equal(photoFit(1050, 634, true).contain, true);
  assert.equal(photoFit(1024, 1024, true).contain, false);
  assert.equal(displayPhoto('https://static.wixstatic.com/media/a_b~mv2.jpg'), 'https://static.wixstatic.com/media/a_b~mv2.jpg/v1/fit/w_1800,h_1800,q_90/car.webp');
  assert.equal(displayPhoto('vehicle-placeholder.svg'), 'vehicle-placeholder.svg');
});

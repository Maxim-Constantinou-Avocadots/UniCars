import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { figures, ehubFacts, ehubFigures, ehubIntro, ehubExtras, ehubKit, similarCars, photoPosition } from '../dist/ehub-page.mjs';

const read = path => readFile(new URL('../dist/' + path, import.meta.url), 'utf8');
const petrol = { brand: 'Volkswagen', model: 'T-Roc Cabrio', trim: 'Style 1.5TSI DSG', powertrain: 'petrol', body: 'convertible', condition: 'New car', color: 'Pure White/ Black', reference: 'Not stated', transmission: 'Automatic', price: 36500, comparePrice: 40330, saving: 3830,
  technical: ['Fuel Type: Petrol', 'Engine capacity: 1498cc', 'Output: 110kw / 150bhp', 'Transmision Type: DSG', 'Combined CO2: 145g/km', 'Combined Consumption: 6,4 l/100km'] };
const electric = { brand: 'Audi', model: 'Q6 e-tron', trim: 'quattro', powertrain: 'electric', body: 'suv', condition: 'Audi Approved', color: 'Ascari Blue', reference: 'VC1', transmission: 'Automatic', price: 68000, saving: 0, year: 2024, warrantyStart: '29/10/2024',
  technical: ['Electric Vehicle', 'Output: 185kw / 252bhp', 'Electric Combined Consumption WLPT: 18.6 -16.0 /kwh/100km', 'Electric Range (WLPT): 568 -542km', 'Net Battery Capacity: 83kwh'] };

test('eHub cars open their own page and range cars keep theirs', async () => {
  const [view, index] = await Promise.all([read('car-view.mjs'), read('index.html')]);
  assert.match(view, /return e\.offer\?createEhubPage\(s,Ye,e,t\):Cf\(e,t\)/);
  assert.match(index, /href="ehub-page\.css"/);
});

test('figures are read from the owner’s description however they are typed', () => {
  assert.deepEqual(figures('568 -542km'), [542, 568]);
  assert.deepEqual(figures('6,9 –7,7 l'), [6.9, 7.7]);
  const f = ehubFacts(petrol);
  assert.deepEqual([f.bhp, f.kw, f.engine, f.gearbox, f.use, f.co2, f.colour, f.reference], ['150', '110', '1,498 cc', 'DSG automatic', '6.4 L/100 km', '145 g/km', 'Pure White / Black', '']);
  const e = ehubFacts(electric);
  assert.deepEqual([e.range, e.battery, e.use, e.useLabel, e.drive, e.warranty], [[542, 568], '83 kWh', '16.0–18.6 kWh/100 km', 'Electricity use', 'All-wheel drive', '29 October 2024']);
  assert.equal(ehubFacts({ ...petrol, technical: ['Combined Consumption: 7,8/100km'] }).use, '7.8 L/100 km');
  assert.equal(ehubFacts({ ...petrol, technical: ['Combined Consumption: 15,7–14,7 kWh/100 km plus 0,40,3 l/100km'] }).use, '14.7–15.7 kWh/100 km');
});

test('the hero shows four figures and never an empty or invented one', () => {
  assert.deepEqual(ehubFigures(petrol, ehubFacts(petrol)).map(x => x.label), ['Offer price', 'Power', 'Fuel use', 'Gearbox']);
  const e = ehubFigures(electric, ehubFacts(electric));
  assert.deepEqual(e.map(x => x.label), ['Offer price', 'Power', 'Electric range', 'Battery']);
  assert.equal(e[0].note, '', 'no saving is claimed without a reference price');
  const bare = { ...petrol, technical: undefined, transmission: 'See details' };
  assert.deepEqual(ehubFigures(bare, ehubFacts(bare)).map(x => x.label), ['Offer price', 'Powertrain', 'Body']);
});

test('introduction and extras read cleanly', () => {
  assert.equal(ehubIntro(petrol, ehubFacts(petrol)), 'A new petrol convertible in Pure White / Black.');
  assert.equal(ehubIntro(electric, ehubFacts(electric)), 'An Audi Approved electric SUV in Ascari Blue.');
  assert.ok(ehubIntro(petrol, { ...ehubFacts(petrol), colour: 'Grenadillblack met.' }).endsWith('met.'));
  assert.deepEqual(ehubExtras({ equipment: ['Comfort package', 'Steering of price reduction'] }), ['Comfort package']);
  assert.deepEqual(ehubKit(['PLA (parking assist)', 'Soul/Soul/Black/Storm Gray', 'NEW PA 7.5J x 19', 'Comfort package']), ['Comfort package']);
});

test('similar cars leave out the car on screen and favour price, brand and body', () => {
  const base = { id: 'a', brand: 'Audi', body: 'suv', price: 40000 };
  const list = [base, { id: 'b', brand: 'SEAT', body: 'hatchback', price: 40000 }, { id: 'c', brand: 'Audi', body: 'suv', price: 44000 }, { id: 'd', brand: 'Audi', body: 'saloon', price: 40000 }];
  assert.deepEqual(similarCars(list, base).map(m => m.id), ['c', 'd', 'b']);
  assert.equal(photoPosition(1024, 1024), '50% 82%');
  assert.equal(photoPosition(1100, 550), '50% 50%');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCars, carsRoute, resolveCars, versionToAdd, facts, compare, feature, features, MAX_CARS} from '../dist/compare-core.mjs';

const version = (id, extra) => ({id, price: 30000, powerPs: 150, powertrain: 'petrol', transmission: 'automatic', trimName: 'Life', title: id, ...extra});
const model = (id, versions, extra = {}) => ({id, brand: 'Audi', model: id, price: Math.min(...versions.map(v => v.price)), versions, ...extra});
const petrol = model('petrol', [version('p1', {summary: 'Fuel use is 5.1–5.6 L/100 km. 0–100 km/h in 8.1 seconds.'}), version('p2', {price: 35000, trimName: 'Style', summary: 'Fuel use is 6.5 L/100 km.'})],
  {equipment: 'Heated front seats | No | Yes\nReversing camera | Optional with EDGE | Standard\nWinter package with heated front seats | €500 | €500', warranty: '5 years | Vehicle warranty up to 100,000 km\n8 years | High-voltage battery up to 160,000 km on PHEV only'});
const electric = model('electric', [version('e1', {price: 40000, powertrain: 'electric', powerPs: 286, batteryKwh: 63, summary: '59 kWh usable from a 63 kWh battery. 413–446 km of WLTP range and 0–100 km/h in 6.6 seconds. DC charging peaks at 165 kW. Consumption is 13.8–16.2 kWh/100 km combined WLTP.'})]);
const plugin = model('plugin', [version('h1', {powertrain: 'plug_in_hybrid', summary: 'Weighted fuel use is 0.4 L/100 km. Electric range is 110–118 km. With the battery depleted, fuel use is 5.4 L/100 km.'})]);
const pick = (m, i = 0) => ({model: m, version: m.versions[i]});
const metric = (result, id) => result.metrics.find(item => item.id === id);
const row = (result, label) => result.groups.flatMap(group => group.rows).find(item => item.label === label);

test('A shared address restores the same cars and rejects anything unsafe', () => {
  const cars = [{id: 'petrol', version: 'p2'}, {id: 'electric', version: ''}];
  assert.deepEqual(parseCars(carsRoute(cars)), cars);
  assert.equal(carsRoute([]), 'compare');
  assert.deepEqual(parseCars('compare?cars=<img>,petrol~"x",electric'), [{id: 'electric', version: ''}]);
  assert.equal(parseCars('compare?cars=a,b,c,d').length, MAX_CARS);
});
test('Hidden cars drop out and a version that has gone falls back to the starting price', () => {
  const shown = resolveCars([{id: 'gone'}, {id: 'petrol', version: 'old'}, {id: 'petrol', version: 'p2'}], [petrol, electric]);
  assert.deepEqual(shown.map(car => car.version.id), ['p1', 'p2']);
  assert.equal(versionToAdd(petrol, [{id: 'petrol', version: 'p1'}]), 'p2');
  assert.equal(versionToAdd(electric, [{id: 'electric', version: 'e1'}]), null);
});
test('Electric figures come from the summary, with the usable battery', () => {
  const f = facts(pick(electric));
  assert.deepEqual([f.range, f.battery.hi, f.dc.hi, f.use.lo, f.sprint.hi, f.fuel], [{lo: '413', hi: '446'}, '59', '165', '13.8', '6.6', undefined]);
});
test('Labels appear only on a fair comparison', () => {
  const same = compare([pick(petrol), pick(petrol, 1)]);
  assert.equal(metric(same, 'price').cells[0].best, true);
  assert.equal(metric(same, 'price').cells[1].over, 5000);
  assert.equal(metric(same, 'fuel').cells[0].best, true);
  assert.ok(metric(same, 'sprint').cells.every(cell => !cell.best), 'one car has no sprint time');
  assert.ok(metric(same, 'power').cells.every(cell => !cell.best), 'equal power has no winner');
  const mixed = compare([pick(petrol), pick(plugin), pick(electric)]);
  assert.ok(metric(mixed, 'fuel').cells.every(cell => !cell.best));
  assert.match(metric(mixed, 'fuel').cells[1].note, /5\.4 with an empty battery/);
  assert.equal(metric(mixed, 'fuel').cells[2].text, 'No fuel needed');
  assert.equal(metric(mixed, 'range').cells[0].text, 'Runs on fuel');
  assert.ok(compare([pick(petrol)]).metrics.every(item => item.cells.every(cell => !cell.best)));
});
test('Equipment follows the trim, and paid packs are never shown as standard', () => {
  const heated = features.find(([name]) => name === 'Heated front seats'), camera = features.find(([name]) => name === 'Reversing camera');
  assert.deepEqual([0, 1].map(i => feature(pick(petrol, i), heated)), ['Not available', 'Standard']);
  assert.deepEqual([0, 1].map(i => feature(pick(petrol, i), camera)), ['Optional', 'Standard']);
  assert.equal(feature(pick(electric), heated), '');
});
test('A row needs something to set it against', () => {
  const result = compare([pick(petrol), pick(electric)]);
  assert.equal(row(result, 'Heated front seats'), undefined);
  assert.equal(row(compare([pick(petrol)]), 'Heated front seats').cells[0].text, 'Not available');
  assert.equal(row(result, 'High-voltage battery'), undefined);
  assert.equal(row(result, 'Gearbox').differs, false);
  assert.equal(row(result, 'Engine').differs, true);
});
test('The control, bar and page are wired into the site', () => {
  const [html, app, library, script] = ['index.html', 'app.js', 'vehicle-library.js', 'compare.js'].map(file => readFileSync('dist/' + file, 'utf8'));
  assert.ok(html.indexOf('compare.js') < html.indexOf('vehicle-library.js') && html.includes('compare.css'));
  assert.match(app, /id==='compare'\|\|id\.startsWith\('compare\?'\)/);
  assert.match(library, /window\.uniCompare\?window\.uniCompare\.control\(m\)/);
  assert.doesNotMatch(script, /checked against|published by|snapshot/i);
});

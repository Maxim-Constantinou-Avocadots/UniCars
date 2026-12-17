import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { groupOf, stateOf, groupRows, differs } from '../dist/spec-table.mjs';

const read = path => readFile(new URL('../dist/' + path, import.meta.url), 'utf8');

test('rows are grouped by their wording', () => {
  const expected = {
    drive: ['Net battery capacity', 'WLTP range, up to', '0–100 km/h', 'DC charging, 10–80%', 'Combined CO₂ emissions (WLTP)', 'Gearbox'],
    ride: ['Adaptive chassis control', 'Dynamic steering', 'Comfort suspension'],
    exterior: ['Headlights', 'Standard wheels', 'Panoramic sunroof', 'Electric tailgate', 'Headlight range control'],
    comfort: ['Front seats', 'Keyless system', 'Heated steering wheel', 'Three-zone climate control', 'Ambient lighting'],
    tech: ['Wireless phone charging', 'Digital Cockpit Pro', 'Head-up display', 'SEAT CONNECT'],
    safety: ['Adaptive cruise control', 'Rear-view camera', 'Parking sensors', 'ISOFIX and top tether on outer rear seats'],
    warranty: ['Vehicle warranty', '24-hour roadside assistance'],
    options: ['Black Style package', 'PJ2 19-inch silver Rapeto', 'Head-up display (PS1)']
  };
  for (const [group, labels] of Object.entries(expected)) for (const label of labels) assert.equal(groupOf(label, ['Standard']), group, label);
  assert.equal(groupOf('Head-up display', ['€1,000', 'Not available']), 'options', 'priced extras are options');
  assert.equal(groupOf('1.5 TSI DSG · 150 PS', ['€27,300', '€32,600']), 'prices');
});

test('availability wording becomes a state and everything else stays as typed', () => {
  for (const text of ['Standard', 'yes', 'Included']) assert.equal(stateOf(text), 'yes');
  for (const text of ['—', 'No', 'Not available', '']) assert.equal(stateOf(text), 'no');
  assert.equal(stateOf('Optional'), 'optional');
  for (const text of ['Preparation only', '€500', 'Standard with Safelock', 'No extra charge']) assert.equal(stateOf(text), 'text');
});

test('grouping keeps every row, short tables get two parts, and matching rows can be hidden', () => {
  const short = [['Net battery capacity', '37 kWh', '52 kWh'], ['Headlights', 'LED', 'LED'], ['Rear-view camera', 'No', 'Standard']];
  assert.deepEqual(groupRows(short).map(g => [g.title, g.rows.length]), [['Performance and charging', 1], ['Equipment', 2]]);
  const long = Array.from({ length: 20 }, (_, i) => [['Headlights', 'Front seats', 'Top speed', 'Parking sensors'][i % 4] + ' ' + i, 'Standard']);
  assert.equal(groupRows(long).reduce((n, g) => n + g.rows.length, 0), 20);
  assert.ok(groupRows(long).length > 2);
  assert.equal(differs(['Standard', 'Yes']), false);
  assert.equal(differs(['—', 'Optional']), true);
});

test('car pages use the new table and it holds no per-car settings', async () => {
  const [view, index, module] = await Promise.all([read('car-view.mjs'), read('index.html'), read('spec-table.mjs')]);
  assert.match(view, /createSpecTable\(e\)/);
  assert.doesNotMatch(view, /car-table/);
  assert.match(index, /href="spec-table\.css"/);
  assert.doesNotMatch(module, /skoda-|volkswagen-|audi-|cupra-|seat-/);
});

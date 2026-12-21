// What the compare page shows for each car. Every value is read from the CMS: Car Versions (price, power,
// Summary, Equipment summary, Wheels) and Car Pages (Equipment comparison, Included, Warranty).
// Nothing is written per car. A fact the CMS doesn't hold shows as "Not listed".
import {figures, show} from './drive-compare.mjs';
import {stateOf, differs} from './spec-table.mjs';

export const MAX_CARS = 3;
const engineNames = {electric:'Electric', mild_hybrid:'Mild hybrid', full_hybrid:'Full hybrid', plug_in_hybrid:'Plug-in hybrid', petrol:'Petrol', diesel:'Diesel'};
const list = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);

/* ---- The shortlist: [{id, version}], also written in the page address so a comparison can be shared ---- */
const key = /^[\w-]+$/;
export function parseCars(route) {
  const value = new URLSearchParams(String(route || '').split('?')[1] || '').get('cars') || '';
  return value.split(',').map(part => part.split('~')).filter(([id, version = '']) => key.test(id) && (!version || key.test(version)))
    .slice(0, MAX_CARS).map(([id, version = '']) => ({id, version}));
}
export const carsRoute = cars => 'compare' + (cars.length ? '?cars=' + cars.map(car => car.id + (car.version ? '~' + car.version : '')).join(',') : '');

// Matches the shortlist with the cars on the website now. Hidden cars drop out, and a version that has gone
// falls back to the starting-price version.
export function resolveCars(cars, models) {
  return cars.map(({id, version}) => {
    const model = models.find(item => item.id === id);
    if (!model) return null;
    const selected = model.versions.find(item => item.id === version) || model.versions.find(item => item.price === model.price) || model.versions[0];
    return {model, version: selected};
  }).filter(Boolean).slice(0, MAX_CARS);
}
// Adding a model twice compares two of its versions, so the second starts on one that isn't shown yet.
export function versionToAdd(model, cars) {
  const used = new Set(cars.filter(car => car.id === model.id).map(car => car.version));
  const byPrice = [...model.versions].sort((a, b) => a.price - b.price);
  return byPrice.find(version => !used.has(version.id))?.id || null;
}

/* ---- Facts ---- */
// Equipment comparison has one column per trim, in the order the trims first appear in Car Versions.
export function table(model, version) {
  const trims = [...new Set(model.versions.map(item => item.trimName))];
  const column = trims.indexOf(version.trimName);
  return list(model.equipment).map(line => line.split('|').map(part => part.trim())).filter(row => row.length > 1 && row[0])
    .map(([label, ...values]) => ({label, value: values.length === 1 && trims.length === 1 ? values[0] : values[column] ?? ''}));
}
// A trim sold with several engines has one column, so its figures can't be tied to one version.
const oneEngine = (model, version) => new Set(model.versions.filter(item => item.trimName === version.trimName).map(item => item.powerPs)).size === 1;

const number = text => Number(String(text).replace(',', '.'));
const span = (lo, hi = lo) => { const pair = [lo, hi || lo].map(text => String(text).replace(',', '.')).sort((a, b) => a - b); return {lo: pair[0], hi: pair[1]}; };
const NUM = '(?:^|[^\\d.,/–-])(\\d+(?:[.,]\\d+)?)(?:\\s*[–-]\\s*(\\d+(?:[.,]\\d+)?))?\\s*';
const find = (text, unit) => { const match = String(text || '').match(new RegExp(NUM + unit, 'i')); return match ? span(match[1], match[2]) : null; };
const cell = (rows, label, unit) => {
  for (const row of rows) if (label.test(row.label)) {
    const match = row.value.match(new RegExp('^(?:up to |approx\\. |around |about )?(\\d+(?:[.,]\\d+)?)(?:\\s*[–-]\\s*(\\d+(?:[.,]\\d+)?))?\\s*' + unit + '\\.?$', 'i'));
    if (match) return span(match[1], match[2]);
  }
  return null;
};

export function facts({model, version}) {
  const electric = version.powertrain === 'electric';
  const text = version.summary || '', rows = oneEngine(model, version) ? table(model, version) : [];
  const out = figures(version);
  if (electric) { delete out.fuel; delete out.co2; delete out.empty; }
  out.sprint ||= cell(rows, /^0.100 km\/h(?: at maximum power)?$/i, '(?:s|seconds?)');
  out.torque ||= cell(rows, /^(?:maximum |system )?torque$/i, 'Nm');
  if (!electric) out.co2 ||= cell(rows, /^combined co[₂2] emissions/i, 'g/km');
  if (electric) {
    const wltp = text.split(/\.\s+/).find(part => /wltp/i.test(part) && find(part, 'km\\b(?!\\s*/)'));
    out.range = (wltp && find(wltp, 'km\\b(?!\\s*/)')) || cell(rows, /^(?:combined )?(?:wltp )?(?:electric )?range\b|^combined wltp range/i, 'km');
    out.use = find(text, 'kWh/100 km') || cell(rows, /consumption/i, '(?:kWh/100 km)?');
    if (out.use && !(number(out.use.hi) < 40)) delete out.use;
    const dc = text.match(/DC charging(?: peaks| peak)?(?: at| of)?(?: up to)? (\d+) kW/i) || text.match(/(\d+) kW DC\b/i);
    out.dc = dc ? span(dc[1]) : cell(rows, /^(?:maximum|peak) DC charging(?: power)?$/i, 'kW');
    const minutes = text.match(/10(?:%? to |–)80% [^.]*?(\d+) minutes/i);
    out.minutes = minutes ? span(minutes[1]) : cell(rows, /^DC charging, 10.80%$/i, '(?:min|minutes)');
  }
  if (electric) {
    // Usable energy, so cars are compared alike. Some records hold the gross figure in Battery kWh.
    const both = rows.find(row => /^battery.*(?:gross \/ usable|usable \/ gross)/i.test(row.label)), pair = both?.value.match(/([\d.]+) \/ ([\d.]+)/);
    const usable = text.match(/([\d.]+) kWh(?: of)? usable/i)?.[1] || (pair && String(Math.min(pair[1], pair[2])));
    out.battery = usable ? span(usable) : cell(rows, /^usable battery(?: capacity)?$|^net battery capacity$/i, 'kWh') || (version.batteryKwh && span(String(version.batteryKwh)));
  }
  for (const name of Object.keys(out)) if (!out[name]) delete out[name];
  return out;
}

function drive({model, version}) {
  const row = table(model, version).find(item => /^(?:drive|quattro all-wheel drive)$/i.test(item.label));
  const said = `${row && stateOf(row.value) === 'text' ? row.value : ''}. ${version.summary || ''}`;
  if (/quattro|4x4|4motion|\b4M\b/i.test(version.title || '') || (row && /^quattro/i.test(row.label) && stateOf(row.value) === 'yes')) return 'All-wheel drive';
  const match = said.match(/\b(all|four|front|rear)-wheel\b(?!.*\b(?:all|four|front|rear)-wheel\b)/i);
  if (match) return (/all|four/i.test(match[1]) ? 'All' : match[1][0].toUpperCase() + match[1].slice(1).toLowerCase()) + '-wheel drive';
  return /^(?:4motion|quattro)$/i.test(row?.value || '') ? 'All-wheel drive' : '';
}
const gearbox = version => /manual/i.test(version.transmission || '') ? 'Manual' : /auto|dsg/i.test(version.transmission || '') ? 'Automatic' : '';

/* ---- Equipment that matters when choosing between cars. Models word the same item differently. ---- */
const FEATURES = [
  ['Headlights', /^(?:standard |front |LED )?headlights$/i, /\b(?:(?:IQ\.LIGHT |HD )?LED(?: plus| matrix)?|matrix(?: LED)?|full LED) headlights\b/i],
  ['Climate control', /^(?:automatic )?climate control$|^climatronic$|^air conditioning$/i, /(?:(?:\d|single|dual|two|three|four)-zone )?(?:climate control|climatronic)|air conditioning/i],
  ['Heated front seats', /heated (?:\w+ )?(?:front |sports? )?seats\b(?!.*rear)/i, /heated (?:\w+ )?(?:front |sports? )?seats/i],
  ['Adaptive cruise control', /^adaptive cruise (?:control|assist)/i, /adaptive cruise/i],
  ['Reversing camera', /(?:rear(?:-view)?|reversing|360.*|area view) camera|^camera$|top view|360° (?:display|camera)/i, /(?:rear(?:-view)?|reversing|360°?) camera|top view|360° display/i],
  ['Parking sensors', /^(?:front and rear |rear )?parking sensors|^parking$/i, /(?:front and rear |rear )?parking sensors|park assist/i],
  ['Wireless phone charging', /wireless (?:\w+ )?(?:phone |smartphone )?charging/i, /wireless (?:phone |smartphone )?charging/i],
  ['Keyless entry', /^keyless/i, /keyless (?:entry|access|advanced|go)/i],
  ['Electric tailgate', /^(?:electric|power(?:ed)?)(?: |-)?(?:tailgate|boot)|^tailgate$/i, /(?:electric|powered) (?:tailgate|boot)/i]
];
const pack = /\bpack(?:age)?s?\b|·|\([A-Z0-9]{3}\)|^[A-Z0-9]{3} /;
export function feature(car, [name, label, wording]) {
  for (const row of table(car.model, car.version)) {
    if (!label.test(row.label.replace(/^optional /i, '')) || pack.test(row.label)) continue;
    const state = stateOf(row.value);
    if (/confirm|ask/i.test(row.value)) break;
    if (state === 'no') return 'Not available';
    // Part of a paid pack: "Optional with EDGE", "Included in ZVA", "€360".
    if (/^€|^from €|^optional (?:with|package|·)|^(?:included in|with) [A-Z0-9]{3}$/i.test(row.value) || /^optional /i.test(row.label)) return 'Optional';
    return state === 'yes' ? 'Standard' : row.value;
  }
  const said = [...list(car.version.equipmentSummary).flatMap(text => text.split(/\.\s+/)), ...list(car.model.included)].find(line => wording.test(line) && !/optional|not included|without/i.test(line));
  if (!said) return '';
  // Say which kind it is where the text does: "LED", "3-zone climate control".
  const kind = said.match(wording)[0].replace(/ headlights$/i, '');
  return /^(?:LED|HD|IQ|matrix|full|\d|single|dual|two|three|four|air)/i.test(kind) && ['Headlights', 'Climate control'].includes(name) ? kind[0].toUpperCase() + kind.slice(1) : 'Standard';
}

/* ---- Warranty: "5 years | Vehicle warranty up to 100,000 km" ---- */
const WARRANTY = [
  ['Vehicle', /vehicle|mechanical|manufacturer/i], ['High-voltage battery', /high-voltage|battery/i], ['Roadside assistance', /roadside/i],
  ['Anti-corrosion', /corrosion/i], ['Paintwork', /paint/i]
];
function warranty(car, [name, test]) {
  const plugged = ['electric', 'plug_in_hybrid', 'full_hybrid'].includes(car.version.powertrain);
  if (name === 'High-voltage battery' && !plugged) return null;
  const row = list(car.model.warranty).map(line => line.split('|').map(part => part.trim())).find(([, label = '']) => test.test(label) && (name !== 'Vehicle' || !/high-voltage|battery/i.test(label)));
  if (!row) return '';
  const limit = row[1].match(/(\d{2,3},\d{3}) km/);
  return row[0] + (limit ? ' or ' + limit[1] + ' km' : '');
}

/* ---- Rows ---- */
const NOT_LISTED = {text: '', state: 'unknown'};
const words = value => value ? {text: value, state: stateOf(value)} : NOT_LISTED;
const none = text => ({text, state: 'none'});
// `better` says which end is the good one. A label such as "Quickest" appears only when every car has the figure,
// they are measured the same way and one is clearly ahead.
const METRICS = [
  {id:'price', label:'Price', better:'low', best:'Lowest price'},
  {id:'range', label:'Electric range', unit:'km', better:'high', best:'Longest range', hint:'WLTP'},
  {id:'fuel', label:'Fuel use', unit:'L/100 km', better:'low', best:'Uses least fuel', hint:'Combined WLTP'},
  {id:'sprint', label:'0–100 km/h', unit:'s', better:'low', best:'Quickest'},
  {id:'power', label:'Power', unit:'PS', better:'high', best:'Most powerful'}
];
const isElectric = car => car.version.powertrain === 'electric', isPlugin = car => car.version.powertrain === 'plug_in_hybrid';

// A row needs a value, and nothing to set it against is no comparison: one known value beside "Not listed" is left out.
const compares = cells => cells.some(item => !['unknown', 'none'].includes(item.state)) && (cells.length === 1 || cells.filter(item => item.state !== 'unknown').length > 1);

export function compare(cars) {
  const all = cars.map(facts);
  const metrics = METRICS.map(metric => {
    const cells = cars.map((car, index) => {
      if (metric.id === 'price') return {value: car.version.price, price: car.version.price};
      if (metric.id === 'range' && !isElectric(car) && !isPlugin(car)) return none('Runs on fuel');
      if (metric.id === 'fuel' && isElectric(car)) return none('No fuel needed');
      const figure = all[index][metric.id];
      if (!figure) return NOT_LISTED;
      const empty = metric.id === 'fuel' && all[index].empty;
      return {value: number(figure.hi), text: show(figure), unit: metric.unit, note: metric.id === 'fuel' && isPlugin(car) ? (empty ? show(empty) + ' with an empty battery' : 'Charged regularly') : ''};
    });
    if (!cells.some(item => item.value)) return null;
    const values = cells.map(item => item.value), top = Math.max(...values.filter(Boolean));
    const goal = metric.better === 'low' ? Math.min(...values) : Math.max(...values);
    const fair = values.every(Boolean) && (metric.id !== 'fuel' || new Set(cars.map(isPlugin)).size === 1);
    const ahead = fair && cars.length > 1 && values.filter(value => value === goal).length === 1;
    cells.forEach(item => { if (item.value) { item.size = item.value / top; item.best = ahead && item.value === goal; } });
    return {...metric, cells};
  }).filter(Boolean);
  const cheapest = Math.min(...cars.map(car => car.version.price));
  metrics[0].cells.forEach(item => { if (cars.length > 1 && item.price > cheapest) item.over = item.price - cheapest; });

  const row = (label, read) => ({label, cells: cars.map((car, index) => { const value = read(car, all[index]); return typeof value === 'string' || !value ? words(value) : value; })});
  const figure = (label, name, unit, skip) => row(label, (car, f) => skip?.(car) || (f[name] ? show(f[name]) + ' ' + unit : ''));
  const groups = [
    {title: 'Engine and efficiency', rows: [
      row('Engine', car => engineNames[car.version.powertrain] || ''),
      row('Gearbox', car => gearbox(car.version)),
      row('Drive', drive),
      figure('Torque', 'torque', 'Nm'),
      figure('CO₂ emissions', 'co2', 'g/km', car => isElectric(car) && none('None while driving')),
      figure('Electricity use', 'use', 'kWh/100 km', car => !isElectric(car) && none('')),
      figure('Usable battery', 'battery', 'kWh', car => !isElectric(car) && none('')),
      figure('Peak DC charging', 'dc', 'kW', car => !isElectric(car) && none('')),
      figure('10–80% DC charge', 'minutes', 'minutes', car => !isElectric(car) && none(''))
    ]},
    {title: 'Equipment', rows: [
      row('Highlights', car => car.version.equipmentSummary || ''),
      row('Wheels', car => car.version.wheels || ''),
      ...FEATURES.map(item => row(item[0], car => feature(car, item)))
    ]},
    {title: 'Warranty', rows: WARRANTY.map(item => row(item[0], car => { const value = warranty(car, item); return value === null ? none('') : value; }))}
  ].map(group => ({...group, rows: group.rows.filter(item => compares(item.cells))
    .map(item => ({...item, differs: differs(item.cells.map(value => value.text || value.state))}))})).filter(group => group.rows.length);
  return {metrics: metrics.map(metric => ({...metric, differs: differs(metric.cells.map(item => String(item.price || item.text || item.state)))})), groups};
}
export const features = FEATURES;
export {drive, warranty, WARRANTY};

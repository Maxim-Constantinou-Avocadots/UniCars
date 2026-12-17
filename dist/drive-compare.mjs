// Petrol, diesel and hybrid cars: an interactive comparison of the official figures for each engine.
// Electric cars show their charging options here instead. Every number is read from the CMS text of the
// version (Car Versions → Summary) or, for eHub cars, from the listing's technical details.

const NUM = '(?<![\\d.,/])(\\d+(?:[.,]\\d+)?)(?:\\s*[–-]\\s*(\\d+(?:[.,]\\d+)?))?';
const span = match => {
  if (!match) return null;
  const pair = [match[1], match[2] || match[1]].map(text => text.replace(',', '.')).sort((a, b) => a - b);
  return { lo: pair[0], hi: pair[1] };
};
const find = (text, unit) => span(text.match(new RegExp(NUM + unit, 'i')));
export const show = v => v.lo === v.hi ? v.lo : v.lo + '–' + v.hi;

export function figures(version) {
  const parts = [version.summary, ...(Array.isArray(version.technical) ? version.technical : [])].filter(Boolean);
  const text = parts.join('. ');
  const sentences = parts.flatMap(part => part.split(/(?<=\.)\s+/));
  const plugin = version.powertrain === 'plug_in_hybrid';
  const out = {};
  for (const sentence of sentences) {
    const fuel = find(sentence, '\\s*L\\s*/\\s*100\\s*km');
    if (!fuel || !(fuel.hi < 40)) continue;
    const key = /depleted|empty battery|battery (?:is )?empty/i.test(sentence) ? 'empty' : 'fuel';
    out[key] ||= fuel;
  }
  if (plugin) {
    out.range = find(text.replace(/^[\s\S]*?electric range\s*(?:is|of|:)?\s*(?=\d)|^[\s\S]*$/i, ''), '\\s*km\\b(?!\\s*/)') || find(text, '\\s*km\\b(?!\\s*/)[^.]{0,30}?electric');
  } else delete out.empty;
  out.sprint = span(sentences.filter(s => /100 km\/h/i.test(s)).map(s => s.match(new RegExp(NUM + '[\\s-]*seconds?\\b', 'i'))).find(Boolean));
  out.co2 = find(text, '\\s*g\\s*/\\s*km');
  out.torque = find(text, '\\s*Nm\\b');
  const system = plugin && text.match(/\bdelivers? (\d+) PS\b/);
  const ps = Number(system?.[1] || version.powerPs || `${version.title || ''} ${version.trim || ''}`.match(/(\d{2,4})\s*PS\b/i)?.[1]);
  out.power = ps ? { lo: String(ps), hi: String(ps) } : null;
  out.provisional = sentences.some(s => /provisional/i.test(s));
  for (const key of Object.keys(out)) if (!out[key]) delete out[key];
  return out;
}

const KIND = { petrol: 'petrol', diesel: 'diesel', mild_hybrid: 'mild hybrid', full_hybrid: 'full hybrid', plug_in_hybrid: 'plug-in hybrid' };
const diesel = v => /diesel/i.test(v.fuel || '') && v.powertrain !== 'diesel';
function name(v, f) {
  const kind = KIND[v.powertrain] || 'version';
  return [f.power && f.power.hi + ' PS', diesel(v) && 'diesel', kind].filter(Boolean).join(' ');
}
const allWheel = v => {
  const badge = `${v.title || ''}`.match(/quattro|4x4|4motion|\b4M\b/i)?.[0];
  return badge ? (/^4m/i.test(badge) ? '4MOTION' : badge.toLowerCase()) : '';
};
const gearbox = v => /manual/i.test(v.transmission || '') ? 'manual' : /auto|dsg/i.test(v.transmission || '') ? 'automatic' : '';
const METRIC_KEYS = ['fuel', 'empty', 'range', 'sprint', 'co2', 'torque', 'power'];

// One row per engine. Versions that differ only in trim share a row; all-wheel drive or the gearbox
// gets its own row only where it changes the figures.
export function engines(versions, selected) {
  const items = versions.map(v => ({ v, f: figures(v) }));
  const split = (group, label, tests) => {
    const same = new Set(group.map(({ f }) => JSON.stringify(METRIC_KEYS.map(k => f[k])))).size === 1;
    if (same || !tests.length) return [{ label, group }];
    const [test, ...rest] = tests, parts = Map.groupBy ? Map.groupBy(group, x => test(x.v)) : group.reduce((m, x) => m.set(test(x.v), [...(m.get(test(x.v)) || []), x]), new Map());
    if (parts.size < 2) return split(group, label, rest);
    return [...parts].flatMap(([tag, part]) => split(part, tag ? label + ' ' + tag : label, rest));
  };
  const byName = new Map();
  for (const item of items) { const key = name(item.v, item.f); byName.set(key, [...(byName.get(key) || []), item]); }
  return [...byName].flatMap(([label, group]) => split(group, label, [allWheel, gearbox])).map(({ label, group }) => {
    const own = group.find(({ v }) => v.id === selected.id);
    const merged = {};
    if (!own) for (const key of METRIC_KEYS) {
      const all = group.map(({ f }) => f[key]).filter(Boolean);
      if (all.length) merged[key] = { lo: all.map(x => x.lo).sort((a, b) => a - b)[0], hi: all.map(x => x.hi).sort((a, b) => b - a)[0] };
    }
    const cheapest = group.reduce((a, b) => b.v.price < a.v.price ? b : a).v;
    const match = group.find(({ v }) => v.trimName && v.trimName === selected.trimName)?.v || cheapest;
    return { label, selected: !!own, version: own?.v || match, price: cheapest.price, figures: own ? own.f : { ...merged, provisional: group.some(({ f }) => f.provisional) } };
  }).sort((a, b) => a.price - b.price);
}

const METRICS = {
  fuel: { title: 'Fuel use', unit: 'L/100 km', chart: 'Litres per 100 km, combined WLTP', hint: 'A shorter bar means less fuel', step: 2, min: 8 },
  range: { title: 'Electric range', unit: 'km', chart: 'Kilometres on electricity, WLTP', hint: 'A longer bar means more range', step: 50, min: 100 },
  sprint: { title: '0–100 km/h', unit: 'seconds', chart: 'Seconds from 0 to 100 km/h', hint: 'A shorter bar means quicker', step: 2, min: 8 },
  co2: { title: 'CO₂ emissions', unit: 'g/km', chart: 'Grams of CO₂ per km, combined WLTP', hint: 'A shorter bar means lower emissions', step: 50, min: 150 },
  torque: { title: 'Torque', unit: 'Nm', chart: 'Torque in Nm', hint: 'A longer bar means more pull', step: 100, min: 300 },
  power: { title: 'Power', unit: 'PS', chart: 'Power in PS', hint: 'A longer bar means more power', step: 100, min: 200 }
};
export const metricsFor = f => ['fuel', 'range', 'sprint', 'co2', 'torque', 'power'].filter(key => f[key]).slice(0, 3);
export const scaleFor = (key, rows) => {
  const { step, min } = METRICS[key];
  const top = Math.max(...rows.flatMap(r => [r.figures[key]?.hi, key === 'fuel' && r.figures.empty?.hi].filter(Boolean).map(Number)));
  return Math.max(min, Math.ceil(top / step) * step);
};

export function explain(key, row, rows, model) {
  const f = row.figures, plugin = row.version.powertrain === 'plug_in_hybrid', the = f.power ? 'the ' + row.label : 'this car';
  const value = f[key] && show(f[key]);
  if (key === 'fuel') {
    if (plugin) return { note: value + ' L/100 km with regular charging', body: f.empty ? 'Once the battery is empty, petrol use rises to ' + show(f.empty) + ' L/100 km. The more often you charge, the less petrol you use.' : 'This weighted WLTP figure assumes you charge regularly. With an empty battery, the car uses more petrol.' };
    const litres = { lo: String(Math.round(f.fuel.lo * 10)), hi: String(Math.round(f.fuel.hi * 10)) };
    return { note: 'About ' + show(litres) + ' litres for every 1,000 km', body: 'Based on the combined WLTP figure for ' + the + '. Speed, traffic and equipment change what you use.' };
  }
  if (key === 'range') return { note: (f.range.lo === f.range.hi ? 'Up to ' : '') + value + ' km on electricity', body: 'Short daily drives can run on electricity when you start with a full battery. Speed, weather and equipment affect the range.' };
  if (key === 'sprint') {
    const timed = rows.filter(r => r.figures.sprint), best = timed.reduce((a, b) => +b.figures.sprint.lo < +a.figures.sprint.lo ? b : a, row);
    const body = timed.length < 2 ? (f.torque ? 'The engine delivers ' + show(f.torque) + ' Nm of torque, the pull you feel as you set off.' : 'The official time from a standing start.')
      : best === row ? 'No other engine in the ' + model + ' range is quicker.'
      : 'The quickest is the ' + best.label + ', at ' + show(best.figures.sprint) + ' seconds.';
    return { note: 'From 0 to 100 km/h in ' + value + ' seconds', body };
  }
  if (key === 'co2') return { note: value + ' g of CO₂ per km', body: plugin ? 'This weighted WLTP figure assumes you charge regularly. Emissions rise when the battery is empty.' : 'The combined WLTP figure for ' + the + '. The less fuel you use, the less CO₂ you emit.' };
  if (key === 'torque') return { note: value + ' Nm of torque', body: 'Torque is the pull you feel when you set off, overtake or climb a hill.' };
  return { note: value + ' PS', body: 'More power helps most at higher speeds, such as joining a motorway or overtaking.' };
}

// A car with one engine is shown beside up to four models of the same brand: same body style first, then nearest in price.
export function neighbours(car, current, models) {
  const keys = metricsFor(current.figures), plugin = current.version.powertrain === 'plug_in_hybrid', body = text => String(text || '').toLowerCase();
  return models.filter(m => m.brand === car.brand && m.model !== car.model && m.id !== car.id).map(m => {
    const version = m.versions.filter(v => v.powertrain !== 'electric' && (v.powertrain === 'plug_in_hybrid') === plugin).sort((a, b) => a.price - b.price).find(v => { const f = figures(v); return keys.every(key => f[key]); });
    return version && { label: m.model, link: '#range-' + m.id, version, price: version.price, figures: figures(version), far: body(m.bodyStyle) !== body(car.bodyStyle || car.body) };
  }).filter(Boolean).sort((a, b) => a.far - b.far || Math.abs(a.price - current.price) - Math.abs(b.price - current.price)).slice(0, 4);
}

const PATHS = {
  fuel: 'M4 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M3 20h12M7 8h4v3H7zM14 11h2a2 2 0 0 1 2 2v3.5a1.5 1.5 0 0 0 3 0V9l-3-3',
  range: 'M4 8h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM22 11v2M11 9.5 9 12h3l-2 2.5',
  sprint: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 13l3-3M10 2h4M18.5 6.5 20 5',
  co2: 'M6 18h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.1 4.5 4.5 0 0 0 6 18Z',
  torque: 'M20 12a8 8 0 1 1-3-6.2M20 3v4h-4M12 9v3l2 2',
  power: 'M13 3 5 14h6l-1 7 8-11h-6l1-7Z'
};

export function createDriveCompare(React, Button) {
  const h = React.createElement;
  const icon = key => h('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: PATHS[key] }));
  return function DriveCompare({ car, version, choose }) {
    const [picked, setPicked] = React.useState('fuel');
    const rows = React.useMemo(() => engines(car.versions, version), [car, version]);
    const current = rows.find(row => row.selected), alone = rows.length === 1;
    const [models, setModels] = React.useState([]);
    React.useEffect(() => {
      let live = true;
      if (alone) import('./car-data.mjs').then(data => data.range()).then(list => live && setModels(list)).catch(() => {});
      return () => { live = false; };
    }, [alone]);
    const others = React.useMemo(() => alone && current ? neighbours(car, current, models) : [], [alone, car, current, models]);
    const keys = current ? metricsFor(current.figures) : [];
    if (!keys.length) return null;
    const key = keys.includes(picked) ? picked : keys[0], metric = METRICS[key];
    const own = others.length ? { ...current, label: car.model } : current;
    const shown = (others.length ? [own, ...others].sort((a, b) => a.price - b.price) : rows).filter(row => row.figures[key] || (key !== 'range' && rows.length > 1));
    const max = scaleFor(key, shown), several = rows.length > 1;
    const text = explain(key, current, rows, car.model), hatched = key === 'fuel' && shown.some(row => row.figures.empty);
    const width = n => Math.min(100, n / max * 100) + '%';
    return h('div', { className: 'drive-compare' },
      h('h3', { className: 'text-2xl font-bold' }, several ? 'Compare the engines' : others.length ? 'How the ' + car.model + ' compares' : 'Fuel use and performance'),
      h('p', { className: 'mt-2 max-w-2xl text-sm text-muted-foreground' }, several ? 'Official figures for the ' + car.model + '. Select an engine to see its numbers.' : others.length ? 'Official figures beside the entry versions of other ' + car.brand + ' models. Select one to open its page.' : 'Official figures for the ' + current.label + '.'),
      h('div', { role: 'tablist', 'aria-label': 'Official figures', className: 'dc-tabs', 'data-count': keys.length }, keys.map(k => h('button', {
        key: k, type: 'button', role: 'tab', id: 'drive-tab-' + k, 'aria-selected': k === key, 'aria-controls': 'drive-panel', tabIndex: k === key ? 0 : -1, onClick: () => setPicked(k)
      }, icon(k), h('strong', null, METRICS[k].title), h('span', null, show(current.figures[k]) + ' ' + METRICS[k].unit)))),
      h('div', { role: 'tabpanel', id: 'drive-panel', 'aria-labelledby': 'drive-tab-' + key, className: 'dc-panel' },
        h('div', { className: 'dc-copy' },
          (several || others.length > 0) && h('p', { className: 'dc-engine' }, current.label),
          h('p', { className: 'dc-note' }, text.note),
          h('p', { className: 'dc-body' }, text.body + (current.figures.provisional && ['fuel', 'sprint'].includes(key) ? ' This figure is provisional.' : '')),
          key === 'fuel' && h(Button, { variant: 'cta-outline', size: 'xl', onClick: () => window.uniID3Scroll?.('ownership') }, 'Estimate your fuel costs')),
        h('div', { className: 'dc-chart' },
          h('div', { className: 'dc-caption' }, h('p', null, metric.chart), shown.length > 1 && h('p', null, metric.hint)),
          h('ul', { className: 'dc-rows', 'data-rows': shown.length }, shown.map(row => {
            const f = row.figures[key], empty = key === 'fuel' && row.figures.empty;
            const content = [
              h('span', { key: 'l', className: 'dc-label' }, row.label),
              h('span', { key: 'b', className: 'dc-track', 'aria-hidden': true }, empty && h('i', { className: 'dc-empty', style: { width: width(empty.hi) } }), h('i', { className: 'dc-bar', style: { width: f ? width(f.hi) : 0 } })),
              h('span', { key: 'v', className: 'dc-value' }, f ? h('b', null, show(f)) : h('small', null, 'Not listed'), empty && h('small', null, h('span', { className: 'vl-sr-only' }, 'with the battery empty '), show(empty)))
            ];
            return h('li', { key: row.label }, several ? h('button', { type: 'button', 'aria-pressed': row.selected, onClick: () => row.selected || choose(row.version) }, content) : row.link ? h('a', { href: row.link }, content) : h('div', { 'data-selected': true }, content));
          })),
          h('div', { className: 'dc-axis', 'aria-hidden': true }, [0, max / 2, max].map(n => h('span', { key: n }, n))),
          hatched && h('p', { className: 'dc-legend' }, h('i', { 'aria-hidden': true }), 'Petrol use once the battery is empty'))));
  };
}

// The equipment and specification tables on car pages: grouped rows, icons for standard equipment,
// the selected version highlighted, and a switch that hides rows where every version is the same.
// Content comes from the CMS (Car Pages → Equipment comparison). Rows are grouped by their wording,
// never by car; anything the rules don't recognise goes under "Interior and comfort".

const RULES = [
  ['warranty', /warranty|roadside|anti-corrosion/i],
  ['options', /\bpack(?:age)?s?\b|price including|requires|lppf|lppl|paint protection|extended|\b(?:cupra|iv) charger|iv (?:connect|pro)\b|^optional |\bEDGE\b/i],
  ['options', /\((?!DCC|ESC|ABS|LED|DSG|VAT|WLTP)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{3,4}(?:\)|,| or )|^(?!LED |DAB |DSG |DCC |ABS |ESC |USB |MMI |XDS |RS )(?=\d*[A-Z])[A-Z0-9]{3} /],
  ['size', /^(?:length|width|height$|wheelbase|boot$|boot (?:capacity|volume)|weight|braked trailer|towing)|payload|load (?:area|volume|height)|rear hatch/i],
  ['tech', /phone|usb|(?:SEAT|CUPRA) CONNECT|wireless charg|digital instruments|driver display|digital cockpit|virtual cockpit/i],
  ['safety', /child|isofix|i-size/i],
  ['comfort', /steering wheel|floor mats|\bseats?\b|lumbar|footwell|ambient|interior (?:mirror|light)|sunblind|window blind|^(?:auto-dimming )?rear-view mirror|auto-dimming rear|climat|air condition|keyless|headlining/i],
  ['safety', /child|airbag|e-?call|emergency call|occupant|passenger protection|pedestrian/i],
  ['ride', /suspension|chassis|\bsteering\b(?!.*(?:emergency|assist))|brakes|driv(?:e|ing) (?:mode|profile|select)|drive select|^hill|differential|dynamic steering/i],
  ['exterior', /headlight|light assist|high-beam|indicators?\b|sun protection glass|tailgate|boot (?:release|opening)|boot with|side steps|styling bar|wind deflector|exhaust/i],
  ['safety', /assist|cruise|lane|collision|emergency|parking|park |camera|blind.spot|traffic|isofix|i-size|alarm|anti-theft|stability|tyre pressure|sign display|speed limit|night vision|tiredness|drowsiness|fatigue|monitoring|surround view|warning|top view|pre-crash|car2x/i],
  ['drive', /\bpower\b(?![- ]?(?:latch|fold|adjust|socket|tailgate|child))|\d+ PS\b|torque|0.100 km|maximum (?:speed|output)|top speed|consumption|fuel|co₂|co2|emission|range\b|battery|charg|capacity|^engines?\b|engine\b|electric motor|gearbox|transmission|^drive$|powertrain|(?:all|front|rear|four)-wheel drive|\b(?:tsi|tfsi|tdi|etsi|ecotsi|e-hybrid|ehybrid)\b|cylinder|displacement|wltp|heat pump|start-stop|^dc\b|\bmode \d|vehicle to load|combined output|launch control|electricity/i],
  ['tech', /infotainment|touchscreen|display|cockpit|navigation|audio|sound|speaker|radio|app-connect|smartlink|carplay|full link|connect|bluetooth|voice|digital key|remote access|smartphone/i],
  ['exterior', /light|led\b|matrix|wheel|alloys?|tyre|roof|paint|mirror|spoiler|bumper|exterior|rails|grille|badge|glass|window|windscreen|tow|hitch|trailer|chrome|styling|body|wiper|boot with|door(?!.*(?:umbrella|bin|sill))|sensors/i]
];
const TITLES = { drive: 'Performance and efficiency', size: 'Dimensions and capacity', ride: 'Ride and handling', exterior: 'Exterior', comfort: 'Interior and comfort', tech: 'Infotainment and connectivity', safety: 'Safety and driver assistance', prices: 'Prices', options: 'Options and packages', warranty: 'Warranty' };
TITLES.rest = 'Equipment';
const ORDER = ['drive', 'rest', ...Object.keys(TITLES).filter(key => key !== 'drive' && key !== 'rest')];
const money = text => /^(?:from )?€\s?\d/i.test(text);

export function groupOf(label, values = []) {
  const real = values.filter(value => stateOf(value) !== 'no');
  if (real.length && real.every(money)) return /^\d\.\d \w|·.*\d+ PS\b|\(\d+ PS\)|\bprice\b/i.test(label) ? 'prices' : 'options';
  return RULES.find(([, test]) => test.test(label))?.[0] || 'comfort';
}

export function stateOf(value) {
  const text = String(value || '').trim();
  if (/^(?:standard|yes|included)$/i.test(text)) return 'yes';
  if (!text || /^(?:—|–|-|no|not available|n\/a)$/i.test(text)) return 'no';
  if (/^optional$/i.test(text)) return 'optional';
  return 'text';
}

export function groupRows(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (row.length < 2) continue;
    const key = groupOf(row[0], row.slice(1));
    groups.set(key, [...(groups.get(key) || []), row]);
  }
  // A short table reads better in two parts than in many groups of one or two rows.
  if (rows.length <= 16) {
    const parts = new Map(), of = key => ['drive', 'size', 'ride'].includes(key) ? 'drive' : ['prices', 'options', 'warranty'].includes(key) ? key : 'rest';
    for (const row of rows) if (row.length > 1) { const key = of(groupOf(row[0], row.slice(1))); parts.set(key, [...(parts.get(key) || []), row]); }
    groups.clear();
    for (const [key, list] of parts) groups.set(key, list);
  }
  const charging = (groups.get('drive') || []).some(([label]) => /charg|battery/i.test(label));
  return ORDER.filter(key => groups.has(key)).map(key => ({ key, title: key === 'drive' && charging ? 'Performance and charging' : TITLES[key], rows: groups.get(key) }));
}
const plain = value => { const state = stateOf(value); return state === 'text' ? String(value).trim().toLowerCase() : state; };
export const differs = values => new Set(values.map(plain)).size > 1;

const READ = { yes: 'Standard', no: 'Not available', optional: 'Optional' };

export function createSpecTable(React) {
  const h = React.createElement;
  const svg = d => h('svg', { viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d }));
  const mark = state => h('i', { className: 'st-mark', 'data-state': state, 'aria-hidden': true }, state === 'yes' && svg('m5 12.5 4.5 4.5L19 7.5'));
  function cell(value) {
    const state = stateOf(value);
    if (state === 'text') return value;
    if (state === 'optional') return h('span', { className: 'st-optional' }, 'Optional');
    return h(React.Fragment, null, mark(state), h('span', { className: 'st-read' }, READ[state]));
  }
  // columns: [{ name, note, selected, onSelect }], rows: [[label, value per column]]
  return function SpecTable({ label, columns, rows, grouped = true }) {
    const [filter, setFilter] = React.useState('all');
    const [onlyDifferent, setOnlyDifferent] = React.useState(false);
    const many = columns.length > 1;
    const complete = React.useMemo(() => rows.filter(row => row[0]).map(row => [row[0], ...columns.map((_, i) => row[i + 1] ?? '')]), [rows, columns.length]);
    const groups = React.useMemo(() => grouped ? groupRows(complete) : [{ key: 'all', title: '', rows: complete }], [complete, grouped]);
    const canFilter = grouped && complete.length > 24 && groups.length > 2;
    const different = many ? complete.filter(([, ...values]) => differs(values)).length : 0;
    const canCompare = grouped && different > 0 && different < complete.length;
    const visible = groups.filter(group => filter === 'all' || group.key === filter)
      .map(group => onlyDifferent ? { ...group, rows: group.rows.filter(([, ...values]) => differs(values)) } : group).filter(group => group.rows.length);
    const states = new Set(visible.flatMap(group => group.rows.flatMap(([, ...values]) => values.map(stateOf))));
    const legend = ['yes', 'no'].filter(state => states.has(state));
    return h('div', { className: 'spec-table', 'data-columns': columns.length },
      canFilter && h('div', { className: 'st-filters', role: 'group', 'aria-label': 'Show' }, [{ key: 'all', title: 'Everything' }, ...groups].map(group => h('button', {
        key: group.key, type: 'button', 'aria-pressed': filter === group.key, onClick: () => setFilter(group.key)
      }, group.title))),
      (legend.length > 0 || canCompare) && h('div', { className: 'st-tools' },
        h('p', { className: 'st-legend' }, legend.map(state => h('span', { key: state }, mark(state), READ[state]))),
        canCompare && h('button', { type: 'button', role: 'switch', className: 'st-switch', 'aria-checked': onlyDifferent, onClick: () => setOnlyDifferent(!onlyDifferent) }, 'Show only differences', h('i', { 'aria-hidden': true }))),
      h('div', { className: 'st-scroll' },
        h('table', { role: 'table', 'aria-label': label, style: { '--st-columns': columns.length } },
          h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' },
            h('td', { role: 'cell', className: 'st-corner' }),
            columns.map((column, i) => h('th', { key: i, role: 'columnheader', scope: 'col', 'data-selected': column.selected || undefined },
              column.onSelect
                ? h('button', { type: 'button', 'aria-pressed': !!column.selected, onClick: column.onSelect }, h('i', { className: 'st-radio', 'aria-hidden': true }), h('span', null, h('strong', null, column.name), column.note && h('small', null, column.note)))
                : h('span', { className: 'st-head' }, h('strong', null, column.name), column.note && h('small', null, column.note)))))),
          visible.map(group => h('tbody', { key: group.key, role: 'rowgroup' },
            group.title && groups.length > 1 && h('tr', { role: 'row', className: 'st-group' }, h('th', { role: 'rowheader', scope: 'rowgroup', colSpan: columns.length + 1 }, h('span', null, group.title))),
            group.rows.map(([name, ...values], index) => h('tr', { key: index + name, role: 'row' },
              h('th', { role: 'rowheader', scope: 'row' }, h('span', null, name)),
              values.map((value, i) => h('td', { key: i, role: 'cell', 'data-selected': columns[i].selected || undefined }, cell(value))))))))));
  };
}

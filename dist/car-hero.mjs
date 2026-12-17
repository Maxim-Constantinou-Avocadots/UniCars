// Product Page A hero: copy on the left, photo card on the right, four key figures below.
// Everything shown comes from the car's CMS record; there are no per-car settings.

const svg = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7Z',
  car: 'm4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2',
  light: 'M13 5c5 0 8 3 8 7s-3 7-8 7c-2-4-2-10 0-14ZM3 7h6M3 12h5M3 17h6',
  wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0-7v7m1.900 2.600 6.700 2.200M13.200 13.600l4.100 5.700M10.800 13.600l-4.100 5.700M10.100 12.600l-6.700 2.200',
  plug: 'M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0Zm6 9v4',
  climate: 'M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0Z',
  screen: 'M4 5h16v11H4ZM9 20h6m-3-4v4',
  gauge: 'M4 17a8 8 0 1 1 16 0M12 13l4-4',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4ZM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  gear: 'M6 5v14M12 5v14M18 5v7M6 12h12',
  check: 'm5 12 5 5L20 7',
  battery: 'M5 7h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm16 4v2M7 10v4m4-4v4',
  shield: 'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Zm-3 9 2 2 4-4',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v5.500M12 7.600v.1'
};

const kitIcons = [
  [/charg\w* cable|cable|charger|charging port/i, 'plug'],
  [/light/i, 'light'],
  [/alloy|wheel(?!.*(?:heated|steering))|spare/i, 'wheel'],
  [/camera|view|parking|park /i, 'camera'],
  [/cruise|speed|travel assist/i, 'gauge'],
  [/climat|air condition|heated|heat pump/i, 'climate'],
  [/cockpit|navigation|display|touchscreen|infotainment|smart|carplay|app-connect|full link/i, 'screen'],
  [/dsg|gearbox|automatic/i, 'gear'],
  [/tailgate|door|roof|suspension/i, 'car']
];
const kitIcon = text => (kitIcons.find(([test]) => test.test(text)) || [0, 'check'])[1];

// Up to three items from "Included" that fit a pill: the shortest ones first choice, charging cables last.
// Anything longer stays in the full list in the Warranty section.
export function heroKit(included) {
  const items = (included || '').split(/\r?\n|\\n/).map(x => x.replace(/\s*\([^)]*\)/g, '').replace(/\.$/, '').trim()).filter(Boolean);
  const cable = x => /cable/i.test(x), fits = (min, max) => items.filter(x => x.length > min && x.length <= max);
  const ranked = [...fits(0, 32).filter(x => !cable(x)), ...fits(32, 44).filter(x => !cable(x)), ...fits(0, 44).filter(cable)];
  return [...new Set(ranked)].slice(0, 3);
}

// "8 years | High-voltage battery or 160,000 km, whichever comes first" → 8 years or 160,000 km battery warranty
export function heroWarranty(warranty, electric) {
  const rows = (warranty || '').split(/\r?\n/).map(x => x.split('|').map(v => v.trim())).filter(x => x[0] && x[1]);
  const battery = electric && rows.find(x => /battery/i.test(x[1]));
  const row = battery || rows.find(x => /vehicle warranty/i.test(x[1]));
  if (!row) return null;
  const km = /([\d.,]+)\s*km/i.exec(row[1]);
  return { icon: battery ? 'battery' : 'shield', term: row[0] + (km ? ' or ' + km[1] + ' km' : ''), kind: battery ? 'battery warranty' : 'vehicle warranty' };
}

const fuels = { electric: 'Fully electric', plug_in_hybrid: 'Plug-in hybrid', full_hybrid: 'Full hybrid', mild_hybrid: 'Mild hybrid', petrol: 'Petrol', diesel: 'Diesel' };
export function heroFuel(powertrains) {
  const names = (powertrains || []).filter(x => fuels[x]).map(x => fuels[x]);
  if (!names.length) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return names[0] + ' or ' + names[1].toLowerCase();
  return 'Choice of ' + names.length + ' powertrains';
}

const labels = { 'Indicative price from': 'Indicative starting price', 'WLTP range': 'Maximum WLTP range', 'DC rapid charging 10–80%': 'DC rapid charging, 10–80%' };
export function heroFigure({ k, v, n }) {
  const match = /^(?:up to )?([\d.,–]+) (km|min|PS)$/.exec(String(v));
  return { label: labels[k] || k, value: match ? match[1] : String(v), unit: match ? match[2] : '', note: n, text: !match && !/^€?[\d.,–]+$/.test(String(v)) };
}

// Small print that stands on its own: whose price it is, and which versions a gearbox or powertrain belongs to.
export function heroNote(fact, car, name) {
  const { k, n } = fact, gearboxes = (car.versions || []).map(v => v.transmission);
  if (k === 'Indicative price from') return !n || n === car.brand || name.includes(n) ? name : n.includes(name) ? n : name + ' · ' + n;
  if (k === 'Powertrain' && car.powertrains?.length > 1) return 'On the starting version';
  if (k === 'Transmission') return gearboxes.some(x => !x) ? '' : new Set(gearboxes).size > 1 ? 'Depends on the version' : gearboxes.length > 1 ? 'On every version' : '';
  return n === '1 battery sizes' ? 'One battery size' : n || '';
}

// Wide photos made for the previous hero keep the car on the right; every other photo is close to centred.
export function photoFit(width, height, contain) {
  const ratio = width / height;
  return { contain: Boolean(contain && (ratio < .9 || ratio > 1.2)), position: (ratio > 2.2 && ratio < 2.45 ? 80 : 62) + '% 50%' };
}

// Same photo from Wix Media at display size instead of the multi-megabyte original.
export const displayPhoto = src => /^https:\/\/static\.wixstatic\.com\/media\/[^/?#]+\.(?:jpe?g|png|webp)$/i.test(src) ? src + '/v1/fit/w_1800,h_1800,q_90/car.webp' : src;

const brandLogos = { Volkswagen: 'volkswagen', Audi: 'audi', Škoda: 'skoda', SEAT: 'seat', CUPRA: 'cupra' };
const sentence = x => { const t = (x || '').trim(); return t && !/[.!?]$/.test(t) ? t + '.' : t; };

export function createCarHero(React, Button) {
  const h = React.createElement;
  const Icon = ({ name }) => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { d: svg[name] }));

  function Photo({ src, original, alt, contain }) {
    const [fit, setFit] = React.useState(null);
    const ref = React.useRef(null);
    const measure = img => { if (img?.naturalWidth) setFit(photoFit(img.naturalWidth, img.naturalHeight, contain)); };
    React.useEffect(() => { if (ref.current?.complete) measure(ref.current); }, []);
    return h('div', { className: 'ch-frame' + (fit?.contain ? ' is-cutout' : '') },
      h('img', { ref, src, alt, fetchPriority: 'high', style: fit ? { '--ch-focus': fit.position } : undefined,
        onLoad: event => measure(event.currentTarget),
        onError: event => { if (event.currentTarget.src !== original) event.currentTarget.src = original; } }));
  }

  return function CarHero({ car, name, electric, facts, brandRoute, enquire }) {
    const kit = heroKit(car.included), warranty = heroWarranty(car.warranty, electric), fuel = heroFuel(car.powertrains), logo = brandLogos[car.brand];
    const price = sentence(car.priceNote || 'Indicative prices. Confirm the final offer with Unicars.');
    const note = /optional equipment/i.test(price) ? price : price + ' Photo may show optional equipment.';
    const crumbs = [['Home', '#home'], ['Explore vehicles', '#cars'], [car.brand, brandRoute]];
    return h('section', { id: 'overview', 'aria-labelledby': 'page-title', className: 'car-hero' },
      h('div', { className: 'ch-wrap' },
        h('nav', { 'aria-label': 'Breadcrumb', className: 'ch-crumbs' }, h('ol', null,
          crumbs.map(([label, href]) => h('li', { key: label }, h('a', { href }, label), h('span', { 'aria-hidden': true }, '/'))),
          h('li', { 'aria-current': 'page' }, name))),
        h('div', { className: 'ch-main' },
          h('div', { className: 'ch-copy' },
            h('p', { className: 'ch-label' }, h('span', { className: 'ch-icon' }, h(Icon, { name: electric ? 'bolt' : 'car' })), h('span', null, car.eyebrow || car.brand)),
            h('h1', { id: 'page-title', className: name.length > 12 ? 'is-long' : '' }, name),
            h('p', { className: 'ch-description' }, [sentence(car.intro), sentence(car.description)].filter(Boolean).join(' ')),
            kit.length > 0 && h('ul', { className: 'ch-kit', 'aria-label': 'Included equipment' }, kit.map(item => h('li', { key: item }, h('span', { className: 'ch-icon' }, h(Icon, { name: kitIcon(item) })), item))),
            h('div', { className: 'ch-actions' },
              h(Button, { variant: 'cta', size: 'xl', onClick: () => enquire('quote') }, 'Request a Quote'),
              h(Button, { variant: 'cta-outline', size: 'xl', onClick: () => enquire('testdrive') }, 'Book a Test Drive')),
            warranty && h('div', { className: 'ch-warranty' },
              logo && h('span', { className: 'ch-logo' }, h('img', { src: 'assets/brands/' + logo + '.svg', alt: '' })),
              h('p', null, h(Icon, { name: warranty.icon }), h('span', null, h('strong', null, warranty.term), ' ' + warranty.kind)))),
          h('div', { className: 'ch-card' },
            h(Photo, { key: car.heroImage, src: displayPhoto(car.heroImage), original: car.heroImage, alt: car.heroAlt || car.brand + ' ' + name, contain: car.imageFit === 'contain' }),
            fuel && h('p', { className: 'ch-fuel' + (electric ? ' is-electric' : '') }, h('i', { 'aria-hidden': true }), fuel))),
        h('dl', { className: 'ch-figures' }, facts.map(fact => heroFigure({ ...fact, n: heroNote(fact, car, name) })).map((fact, index) => h('div', { key: fact.label },
          h('dt', null, fact.label.slice(0, fact.label.lastIndexOf(' ') + 1), h('span', { className: 'ch-keep' }, fact.label.slice(fact.label.lastIndexOf(' ') + 1), index === 0 && h('span', { className: 'info-tip' },
            h('button', { type: 'button', className: 'info-tip-btn', 'aria-label': 'About prices', 'aria-expanded': 'false', 'aria-controls': 'carHeroPriceNote' }, h('span', { className: 'info-tip-i', 'aria-hidden': true }, h(Icon, { name: 'info' }))),
            h('span', { className: 'info-tip-pop', id: 'carHeroPriceNote', role: 'note', hidden: true }, note)))),
          h('dd', { className: 'ch-value' + (fact.text ? ' is-text' : '') }, fact.value, fact.unit && h('span', null, fact.unit)),
          fact.note ? h('dd', { className: 'ch-note' }, fact.note) : null)))));
  };
}

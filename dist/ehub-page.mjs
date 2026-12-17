// Product Page B: one individual eHub car. Short on purpose, because an eHub record holds far less than a brochure.
// Everything shown comes from that car's CMS record; anything the record does not state is left out.
import { heroKit, displayPhoto } from './car-hero.mjs';
import { stock } from './stock.mjs';

const svg = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  pump: 'M3 21h12M5 21V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v17M5 10h8m0 3h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V8l-4-4m4 6h-3V6',
  paint: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14a3.5 3.5 0 0 0 3.5 3.5',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7Z',
  car: 'm4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.500 14h2m7 0h2',
  check: 'm5 12 5 5L20 7',
  file: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6m-6 4h6',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v5.500M12 7.600v.1',
  plus: 'M12 5v14M5 12h14'
};
const euro = n => '€' + Math.round(n).toLocaleString('en-IE');
const fuels = { electric: 'Electric', plug_in_hybrid: 'Plug-in hybrid', full_hybrid: 'Full hybrid', mild_hybrid: 'Mild hybrid', petrol: 'Petrol', diesel: 'Diesel' };
const bodies = { suv: 'SUV', mpv: 'MPV' };
const bodyName = body => bodies[body] || (body ? body[0].toUpperCase() + body.slice(1) : '');
const brandLogos = { Volkswagen: 'volkswagen', Audi: 'audi', Škoda: 'skoda', SEAT: 'seat', CUPRA: 'cupra' };

// "542 –642km" and "19.3 -16.3" are both written low to high: ['542', '642'], ['16.3', '19.3']
export const figures = text => [...new Set(((text || '').match(/\d+(?:[.,]\d+)?/g) || []).map(x => Number(x.replace(',', '.'))))].sort((a, b) => a - b);
const span = (text, unit, decimals) => { const list = figures(text).map(x => decimals ? x.toFixed(decimals) : x); return list.length && list.length < 3 ? list.join('–') + ' ' + unit : ''; };

// Reads the "Label: value" lines the owner keeps in the car's description.
export function ehubFacts(car) {
  const line = test => { const hit = (car.technical || []).find(x => test.test(x.split(':')[0])); return hit ? hit.split(':').slice(1).join(':').trim() : ''; };
  const output = /([\d.,]+)\s*kw\s*\/\s*([\d.,]+)\s*bhp/i.exec(line(/^output/i)) || [];
  const use = line(/consumption/i), powered = /kwh/i.test(use), electric = car.powertrain === 'electric';
  const gearbox = line(/^trans/i), name = [car.model, car.trim].join(' ');
  const started = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(car.warrantyStart || '');
  const date = started && new Date(Date.UTC(+started[3], started[2] - 1, +started[1]));
  return {
    electric,
    fuel: fuels[car.powertrain] || '',
    body: bodyName(car.body),
    colour: (car.color || '').replace(/\s*\/\s*/g, ' / '),
    reference: car.reference && car.reference !== 'Not stated' ? car.reference : '',
    year: car.year ? String(car.year) : '',
    warranty: date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : car.warrantyStart || '',
    kw: output[1] || '', bhp: output[2] || '',
    system: span(line(/^system/i), 'kW'),
    engine: figures(line(/^engine/i)).length === 1 ? figures(line(/^engine/i))[0].toLocaleString('en-IE') + ' cc' : '',
    gearbox: /s\s*-?tronic/i.test(gearbox) ? 'S tronic automatic' : /dsg/i.test(gearbox) ? 'DSG automatic' : /automatic|manual/i.test(car.transmission) ? car.transmission : '',
    drive: /quattro|4motion|4drive|4x4/i.test(name) ? 'All-wheel drive' : '',
    range: figures(line(/range/i)).slice(0, 2),
    battery: span(line(/battery/i), 'kWh'),
    // A plug-in hybrid lists electricity first and then fuel ("… plus …"); only the first, complete figure is shown.
    use: powered ? span(use.split(/\/?\s*kwh/i)[0], 'kWh/100 km', 1) : span(use.split(/l?\s*\/\s*100/i)[0], 'L/100 km', 1),
    useLabel: powered ? 'Electricity use' : 'Fuel use',
    co2: span(line(/co2/i), 'g/km')
  };
}

// Four headline figures: price, power, how far or how much it uses, and battery or gearbox.
export function ehubFigures(car, f) {
  const [low, high = low] = f.range, use = f.use.split(/ (.*)/);
  const list = [{ label: 'Offer price', value: euro(car.price), note: car.saving ? 'Save ' + euro(car.saving) + ' on the reference price' : '' }];
  if (f.bhp) list.push({ label: 'Power', value: f.bhp, unit: 'bhp', note: f.kw + ' kW' });
  if (high) list.push({ label: 'Electric range', value: String(high), unit: 'km', note: (low === high ? 'Maximum' : low + '–' + high + ' km') + (f.electric ? ', WLTP' : '') });
  else if (f.use) list.push({ label: f.useLabel, value: use[0], unit: use[1], note: 'Combined' });
  if (f.battery) list.push({ label: 'Battery', value: f.battery.split(' ')[0], unit: 'kWh', note: 'Net capacity' });
  else if (f.gearbox) list.push({ label: 'Gearbox', value: f.gearbox.replace(/ automatic$/, ''), note: / automatic$/.test(f.gearbox) ? 'Automatic' : '', text: true });
  for (const [label, value] of [['Powertrain', f.fuel], ['Body', f.body]]) if (list.length < 4 && value) list.push({ label, value, note: '', text: true });
  return list.slice(0, 4);
}

export function ehubIntro(car, f) {
  const kind = [f.fuel && (f.fuel === 'Electric' ? 'electric' : f.fuel.toLowerCase()), f.body === 'SUV' || f.body === 'MPV' ? f.body : f.body.toLowerCase() || 'car'].filter(Boolean).join(' ');
  const lead = car.condition === 'New car' ? 'A new ' : car.condition === 'Audi Approved' ? 'An Audi Approved ' : 'A test-drive ';
  return (lead + kind + (f.colour ? ' in ' + f.colour : '')).replace(/\.$/, '') + '.';
}

// The supplier's price adjustment is listed among the options of some cars, but it is not equipment.
export const ehubExtras = car => (car.equipment || []).filter(item => !/price reduction/i.test(item));
// Up to three extras that read well as a short label: no codes, sizes or colour combinations.
export const ehubKit = extras => heroKit(extras.map(item => item.replace(/\s*\([^)]*\)/g, '').trim()).filter(item => item.length > 9 && !/\/|\d\s*x\s*\d|\dJ/.test(item)).join('\n'));

// Closest alternatives: similar price first, then the same brand and body style.
export function similarCars(models, car, count = 4) {
  const distance = m => Math.abs(m.price - car.price) / car.price + (m.brand === car.brand ? 0 : .35) + (m.body === car.body ? 0 : .25);
  return models.filter(m => m.id !== car.id).sort((a, b) => distance(a) - distance(b)).slice(0, count);
}

// Square studio photos leave a lot of sky above the car, so those are cropped from the top.
export const photoPosition = (width, height) => width / height < 1.3 ? '50% 82%' : '50% 50%';

export function createEhubPage(React, Button, car, notify) {
  const h = React.createElement, { useState, useEffect, useRef } = React;
  const f = ehubFacts(car), list = ehubFigures(car, f), extras = ehubExtras(car), kit = ehubKit(extras);
  const logo = brandLogos[car.brand], ask = kind => notify(car.selected, kind);
  const Icon = ({ name }) => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { d: svg[name] }));

  const details = [
    ['Powertrain', f.fuel, f.electric ? 'bolt' : 'pump'],
    ['Body style', f.body, 'car'],
    ['Exterior colour', f.colour, 'paint']
  ].filter(([, value]) => value && !/^(not stated|n\/a|unknown|see details)$/i.test(value));

  function Photo({ src, alt, eager }) {
    const [fit, setFit] = useState(null), ref = useRef(null);
    const measure = img => {
      if (!img?.naturalWidth) return;
      setFit({ position: photoPosition(img.naturalWidth, img.naturalHeight) });
      window.photoIsCutout?.(src).then(cutout => cutout && setFit({ cutout }));
    };
    useEffect(() => { if (ref.current?.complete) measure(ref.current); }, []);
    return h('div', { className: 'ch-frame eo-frame' + (fit?.cutout ? ' is-cutout' : '') },
      h('img', { ref, src: displayPhoto(src), alt, loading: eager ? 'eager' : 'lazy', fetchPriority: eager ? 'high' : 'auto', style: fit?.position ? { '--ch-focus': fit.position } : undefined,
        onLoad: event => measure(event.currentTarget),
        onError: event => { if (event.currentTarget.src !== src) event.currentTarget.src = src; } }));
  }

  function Hero() {
    const [shown, show] = useState(0), photo = car.images[shown];
    return h('section', { id: 'overview', 'aria-labelledby': 'page-title', className: 'car-hero is-ehub' },
      h('div', { className: 'ch-wrap' },
        h('nav', { 'aria-label': 'Breadcrumb', className: 'ch-crumbs' }, h('ol', null,
          [['Home', '#home'], ['eHub', '#available']].map(([label, href]) => h('li', { key: label }, h('a', { href }, label), h('span', { 'aria-hidden': true }, '/'))),
          h('li', { 'aria-current': 'page' }, car.model))),
        h('div', { className: 'ch-main' },
          h('div', { className: 'ch-copy' },
            h('p', { className: 'ch-label' }, h('span', { className: 'ch-icon' }, h(Icon, { name: f.electric ? 'bolt' : 'car' })), h('span', null, car.brand + ' on eHub')),
            h('h1', { id: 'page-title', className: car.model.length > 12 ? 'is-long' : '' }, car.model),
            h('p', { className: 'eo-trim' }, car.trim),
            details.length > 0 && h('ul', { className: 'eo-details' },
              details.map(([label, value, icon]) => h('li', { key: label },
                h('span', null, h(Icon, { name: icon }), label),
                h('strong', null, value)))),
            kit.length > 0 && h('ul', { className: 'ch-kit', 'aria-label': 'Some of the included extras' }, kit.map(item => h('li', { key: item }, h('span', { className: 'ch-icon' }, h(Icon, { name: 'check' })), item))),
            extras.length > kit.length && h('button', {
              type: 'button', className: 'eo-see-extras',
              onClick: () => document.getElementById('eo-extras-title')?.focus()
            }, 'View included extras', h(Icon, { name: 'arrow' })),
            h('div', { className: 'ch-actions' },
              h(Button, { variant: 'cta', size: 'xl', onClick: () => ask('quote') }, 'Request a Quote'),
              h(Button, { variant: 'cta-outline', size: 'xl', onClick: () => ask('testdrive') }, 'Book a Test Drive')),
            f.reference && h('div', { className: 'ch-warranty' },
              logo && h('span', { className: 'ch-logo' }, h('img', { src: 'assets/brands/' + logo + '.svg', alt: '' })),
              h('p', null, h('span', null, 'Reference ', h('strong', null, f.reference))))),
          h('div', { className: 'ch-card' },
            h(Photo, { key: photo.src, src: photo.src, alt: photo.alt, eager: true }),
            h('p', { className: 'ch-fuel' + (car.condition === 'New car' ? ' is-electric' : '') }, h('i', { 'aria-hidden': true }), car.condition),
            car.images.length > 1 && h('div', { className: 'eo-thumbs', role: 'group', 'aria-label': 'Photos of this car' }, car.images.map((image, index) =>
              h('button', { key: image.src, type: 'button', 'aria-pressed': index === shown, 'aria-label': 'Photo ' + (index + 1) + ' of ' + car.images.length, onClick: () => show(index) }, h('img', { src: displayPhoto(image.src), alt: '' })))))),
        h('dl', { className: 'ch-figures' }, list.map((fact, index) => h('div', { key: fact.label },
          h('dt', null, h('span', { className: 'ch-keep' }, fact.label, index === 0 && h('span', { className: 'info-tip' },
            h('button', { type: 'button', className: 'info-tip-btn', 'aria-label': 'About this price', 'aria-expanded': 'false', 'aria-controls': 'ehubPriceNote' }, h('span', { className: 'info-tip-i', 'aria-hidden': true }, h(Icon, { name: 'info' }))),
            h('span', { className: 'info-tip-pop', id: 'ehubPriceNote', role: 'note', hidden: true }, 'Savings compare the offer price with the eHub reference price. Confirm the price, equipment and availability of this car with Unicars. Photos are indicative.')))),
          h('dd', { className: 'ch-value' + (fact.text ? ' is-text' : '') }, fact.value, fact.unit && h('span', null, fact.unit)),
          fact.note ? h('dd', { className: 'ch-note' }, fact.note) : null)))));
  }

  const Sheet = ({ title, rows }) => { const known = rows.filter(row => row[1]); return known.length > 0 && h('div', { className: 'eo-sheet' }, h('h3', null, title), h('dl', null, known.map(([label, value]) => h('div', { key: label }, h('dt', null, label), h('dd', null, value))))); };

  function Extras() {
    const LIMIT = 8, [open, setOpen] = useState(false), long = extras.length > LIMIT + 2, shown = long && !open ? extras.slice(0, LIMIT) : extras;
    if (!extras.length && !car.document) return null;
    return h('section', { className: 'eo-extras', 'aria-labelledby': 'eo-extras-title' },
      h('h2', { id: 'eo-extras-title', tabIndex: -1 }, extras.length ? 'Extras included in the price' : 'Equipment'),
      extras.length > 0 && h('ul', { id: 'eo-extras-list' }, shown.map((item, index) => h('li', { key: index }, h('span', null, h(Icon, { name: 'check' })), item))),
      h('div', { className: 'eo-more' },
        long && h('button', { type: 'button', className: 'eo-link', 'aria-expanded': open, 'aria-controls': 'eo-extras-list', onClick: () => setOpen(!open) }, open ? 'Show fewer extras' : 'Show all ' + extras.length + ' extras', h('span', { className: open ? 'is-open' : '' }, h(Icon, { name: 'plus' }))),
        car.document && h('a', { className: 'eo-link', href: car.document, target: '_blank', rel: 'noopener' }, 'See standard equipment (PDF)', h('span', null, h(Icon, { name: 'file' })))));
  }

  const Offer = () => h('aside', { className: 'eo-offer', 'aria-label': 'Offer for this car' },
    h('p', { className: 'eo-offer-name' }, car.brand + ' ' + car.model),
    h('p', { className: 'eo-offer-trim' }, car.trim),
    h('p', { className: 'eo-price' }, h('span', null, 'Offer price'), h('strong', null, euro(car.price))),
    car.saving > 0 && h('dl', null,
      h('div', null, h('dt', null, 'eHub reference price'), h('dd', null, h('s', null, euro(car.comparePrice)))),
      h('div', { className: 'is-saving' }, h('dt', null, 'You save'), h('dd', null, euro(car.saving)))),
    h('div', { className: 'eo-offer-actions' },
      h(Button, { variant: 'cta', size: 'xl', onClick: () => ask('quote') }, 'Request a Quote'),
      h(Button, { variant: 'cta-outline', size: 'xl', onClick: () => ask('testdrive') }, 'Book a Test Drive')),
    h('p', { className: 'eo-small' }, 'Confirm this car’s availability, price and equipment with Unicars. ', h('a', { href: '#finance' }, 'Ask about car finance')));

  function Similar() {
    const [cars, setCars] = useState([]);
    useEffect(() => { let live = true; stock().then(({ models }) => live && setCars(similarCars(models, car))).catch(() => {}); return () => { live = false; }; }, []);
    return cars.length > 0 && h('section', { className: 'eo-similar', 'aria-labelledby': 'eo-similar-title' },
      h('div', { className: 'eo-wrap' },
        h('div', { className: 'eo-similar-head' }, h('h2', { id: 'eo-similar-title' }, 'Similar cars on eHub'), h('a', { className: 'eo-link', href: '#available' }, 'See all eHub cars', h('span', null, h(Icon, { name: 'arrow' })))),
        h('ul', null, cars.map(m => h('li', { key: m.id }, h('a', { href: '#ehub-car-' + m.id },
          h(Photo, { src: m.images[0].src, alt: '' }),
          h('span', { className: 'eo-card-name' }, m.brand + ' ' + m.displayModel), h('span', { className: 'eo-card-trim' }, m.trim),
          h('span', { className: 'eo-card-price' }, h('strong', null, euro(m.price)), m.saving > 0 && h('span', null, 'Save ' + euro(m.saving)))))))));
  }

  // On phones the price and quote button stay within reach once both sets of buttons have scrolled away.
  function Bar() {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
      const root = document.getElementById('id3ProductRoot'), targets = [...root.querySelectorAll('.ch-actions,.eo-offer')], seen = new Set();
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target));
        setVisible(!seen.size && root.querySelector('.ch-actions').getBoundingClientRect().top < 0);
      });
      targets.forEach(target => observer.observe(target));
      return () => observer.disconnect();
    }, []);
    return h('div', { className: 'eo-bar' + (visible ? ' is-visible' : ''), inert: visible ? undefined : '' }, h('p', null, h('span', null, car.model), h('strong', null, euro(car.price))), h(Button, { variant: 'cta', onClick: () => ask('quote') }, 'Request a Quote'));
  }

  return function EhubPage() {
    return h(React.Fragment, null,
      h(Hero),
      h('div', { className: 'eo-body' }, h('div', { className: 'eo-wrap eo-layout' },
        h('div', null,
          h('section', { 'aria-labelledby': 'eo-about' },
            h('h2', { id: 'eo-about' }, 'About this car'),
            h('div', { className: 'eo-sheets' },
              h(Sheet, { title: 'The car', rows: [['Condition', car.condition], ['Version', car.trim], ['Colour', f.colour], ['Body', f.body], ['Model year', f.year], ['Warranty started', f.warranty], ['Reference', f.reference]] }),
              h(Sheet, { title: f.electric ? 'Battery and driving' : 'Engine and driving', rows: [['Powertrain', f.fuel], ['Engine size', f.engine], ['Power', f.bhp && f.bhp + ' bhp (' + f.kw + ' kW)'], ['System output', f.system], ['Battery, net', f.battery], ['Electric range', f.range.length ? f.range.join('–') + ' km' : ''], ['Gearbox', f.gearbox], ['Drive', f.drive], [f.useLabel + ', combined', f.use], ['CO₂, combined', f.co2]] }))),
          h(Extras)),
        h(Offer))),
      h(Similar), h(Bar));
  };
}

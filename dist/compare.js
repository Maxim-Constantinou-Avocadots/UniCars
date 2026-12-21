/* Compare models from the range: a control on every model card, a bar that keeps the shortlist while you browse,
   and the comparison page (#compare?cars=model~version,…). The facts come from compare-core.mjs, which reads the CMS.
   eHub cars are single vehicles and keep their own comparison in ehub.js. */
(() => {
  const svg = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons = {
    arrow: svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'), check: svg('<path d="m5 12 4 4L19 6"/>'), close: svg('<path d="m6 6 12 12M6 18 18 6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'), chevron: svg('<path d="m7 10 5 5 5-5"/>'), search: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'),
    compare: svg('<rect x="3" y="5" width="7" height="14" rx="2"/><rect x="14" y="5" width="7" height="14" rx="2"/>'),
    link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.1-1.1"/>'),
    car: svg('<path d="m4 10 2-6h12l2 6M3 10h18v8H3Zm2 8v3m14-3v3M6 14h2m8 0h2"/>'), phone: svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>')
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('en-IE', {style:'currency', currency:'EUR', maximumFractionDigits:0}).format(value);
  const MAX = 3, STORE = 'unicars-compare', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const action = (label, href, kind, icon, extra = '') => `<a class="button ${kind} cmp-button" href="${esc(href)}" ${extra}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const photo = (model, size = '') => { const image = model.images[0]; return `<span class="cmp-photo ${size}" data-fit="${image.fit === 'cover' ? 'cover' : 'contain'}"><img src="${esc(image.src)}" alt="" loading="lazy" decoding="async"></span>`; };

  /* ---- Shortlist ---- */
  let cars = [];
  try { cars = JSON.parse(sessionStorage.getItem(STORE) || '[]').filter(car => /^[\w-]+$/.test(car?.id)).slice(0, MAX); } catch { cars = []; }
  function save(next) {
    cars = next.slice(0, MAX);
    try { sessionStorage.setItem(STORE, JSON.stringify(cars)); } catch { /* The shortlist still works until the page is reloaded. */ }
    syncCards(); drawTray();
  }
  let loading;
  const load = () => loading ||= Promise.all([import('./car-data.mjs').then(data => data.range()), import('./compare-core.mjs')])
    .then(([models, core]) => ({models, core})).catch(error => { loading = null; throw error; });

  /* ---- Model cards ---- */
  const has = id => cars.some(car => car.id === id);
  window.uniCompare = {
    control: model => `<label class="cmp-check"><input type="checkbox" data-cmp-id="${esc(model.id)}" data-cmp-version="${esc(model.matchingVersion?.id || '')}" ${has(model.id) ? 'checked' : ''} aria-label="Compare ${esc(model.brand + ' ' + model.model)}"><span class="vl-check-box">${icons.check}</span><span class="cmp-check-text" aria-hidden="true"></span></label>`
  };
  const syncCards = () => document.querySelectorAll('[data-cmp-id]').forEach(input => { input.checked = has(input.dataset.cmpId); });
  document.addEventListener('change', event => {
    const input = event.target;
    if (!input.matches?.('[data-cmp-id]')) return;
    const {cmpId: id, cmpVersion: version} = input.dataset;
    if (!input.checked) return save(cars.filter(car => car.id !== id));
    if (cars.length >= MAX) { input.checked = false; return full(); }
    save([...cars, {id, version}]);
  });

  /* ---- Bar: stays with you across the listing pages ---- */
  let tray, message = '', messageTimer;
  const browsing = () => !!document.getElementById('vehicleLibrary');
  function full() {
    message = `You can compare ${MAX} cars. Remove one to add another.`;
    drawTray(); clearTimeout(messageTimer);
    if (!calm()) tray?.animate([{translate: '0'}, {translate: '-7px'}, {translate: '6px'}, {translate: '-3px'}, {translate: '0'}], {duration: 320, easing: 'ease-out'});
    messageTimer = setTimeout(() => { message = ''; drawTray(); }, 5000);
  }
  let drawn = [];
  async function drawTray() {
    const show = browsing() && cars.length > 0;
    document.body.classList.toggle('has-compare-tray', show);
    if (!show) { if (tray) tray.dataset.open = 'false'; drawn = []; return; }
    let models, core;
    try { ({models, core} = await load()); } catch { return; }
    const shown = core.resolveCars(cars, models);
    if (shown.length !== cars.length) { cars = shown.map(({model, version}) => ({id: model.id, version: version.id})); if (!cars.length) return drawTray(); }
    if (!browsing() || !cars.length) return;
    if (!tray) {
      tray = document.createElement('aside'); tray.className = 'cmp-tray'; tray.setAttribute('aria-label', 'Cars to compare'); tray.dataset.open = 'false';
      document.body.append(tray);
      tray.addEventListener('click', event => {
        const button = event.target.closest('button'); if (!button) return;
        message = '';
        if (button.hasAttribute('data-cmp-clear')) save([]);
        else if (button.dataset.cmpRemove) { const index = Number(button.dataset.cmpRemove); save(cars.filter((_, i) => i !== index)); }
      });
    }
    const ready = shown.length > 1;
    tray.innerHTML = `<ul class="cmp-tray-cars">${shown.map(({model, version}, i) => `<li class="${drawn.includes(model.id) ? '' : 'is-new'}">${photo(model, 'is-thumb')}<span class="cmp-tray-name"><strong>${esc(model.model)}</strong><small>${money(version.price)}</small></span><button type="button" class="cmp-x" data-cmp-remove="${i}" aria-label="Remove ${esc(model.brand + ' ' + model.model)}">${icons.close}</button></li>`).join('')}${Array.from({length: MAX - shown.length}, () => `<li class="is-empty" aria-hidden="true">${icons.plus}<span>Add a car</span></li>`).join('')}</ul>
      <div class="cmp-tray-side"><button type="button" class="cmp-text" data-cmp-clear>Clear</button>${ready ? action(`Compare ${shown.length} cars`, '#' + core.carsRoute(cars), 'primary', 'compare') : `<button type="button" class="button primary cmp-button" disabled><span>Choose one more</span><span class="action-icon">${icons.compare}</span></button>`}</div>
      <p class="cmp-tray-message" role="status" ${message ? '' : 'data-quiet'}>${message || `${shown.length} ${shown.length === 1 ? 'car' : 'cars'} selected.`}</p>`;
    drawn = shown.map(({model}) => model.id);
    requestAnimationFrame(() => { tray.dataset.open = 'true'; });
  }

  /* ---- Comparison page ---- */
  let onlyDifferent = false, sizes = {}, stop = () => {};
  window.renderUniCompare = route => {
    queueMicrotask(() => mount(route));
    return `<section class="cmp-page" id="comparePage" data-ui><div class="cmp-wrap"><nav class="cmp-breadcrumb" aria-label="Breadcrumb"><a href="#cars">Explore vehicles</a><span aria-hidden="true">/</span><span aria-current="page">Compare</span></nav>
      <header class="cmp-hero"><div><h1>Side by side.</h1><p>Choose a version of each car and see what changes: price, performance, equipment and cover.</p></div><div class="cmp-hero-actions">${action('Browse all models', '#cars', 'secondary', 'car')}<button type="button" class="button secondary cmp-button" data-cmp-share hidden><span>Copy link</span><span class="action-icon">${icons.link}</span></button></div></header>
      <div id="cmpContent"><p class="cmp-loading" role="status">Loading your cars…</p></div></div><dialog class="cmp-picker" id="cmpPicker" aria-labelledby="cmpPickerTitle"></dialog></section>`;
  };
  const versionLabel = (model, version) => { const text = version.title.replace(new RegExp('^' + model.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+(?=\\S)', 'i'), ''); return `${text} · ${money(version.price)}`; };

  function carColumn({model, version}, i) {
    const name = model.brand + ' ' + model.model, versions = [...model.versions].sort((a, b) => a.price - b.price);
    return `<article class="cmp-car" aria-label="${esc(name)}"><a class="cmp-car-photo" href="#range-${esc(model.id)}?version=${esc(version.id)}" tabindex="-1" aria-hidden="true">${photo(model)}</a><button type="button" class="cmp-x" data-cmp-drop="${i}" aria-label="Remove ${esc(name)}">${icons.close}</button>
      <p class="cmp-brand">${esc(model.brand)}</p><h2>${esc(model.model)}</h2>
      ${versions.length > 1 ? `<label class="cmp-version"><span>Version</span><select data-cmp-select="${i}" aria-label="Version of the ${esc(name)}">${versions.map(item => `<option value="${esc(item.id)}" ${item.id === version.id ? 'selected' : ''}>${esc(versionLabel(model, item))}</option>`).join('')}</select><strong aria-hidden="true">${esc(version.title)}</strong>${icons.chevron}</label>` : `<div class="cmp-version is-single"><span>Version</span><strong>${esc(version.title)}</strong></div>`}
      <div class="cmp-car-actions">${action('View vehicle', `#range-${model.id}?version=${version.id}`, 'primary', 'arrow', `aria-label="View the ${esc(name)}"`)}</div></article>`;
  }
  const addTile = () => `<button type="button" class="cmp-add" data-cmp-add><span>${icons.plus}</span><strong>Add a car</strong><small>Or another version of the same model</small></button>`;
  function glanceCell(metric, item, i) {
    if (!item.value) return `<div role="cell" class="cmp-cell is-quiet">${item.text || 'Not listed'}</div>`;
    const id = metric.id + i, before = sizes[id] ?? 0;
    sizes[id] = item.size;
    return `<div role="cell" class="cmp-cell" ${item.best ? 'data-best' : ''}><p class="cmp-figure"><strong>${item.price ? money(item.price) : esc(item.text)}</strong>${item.unit ? ` <span>${item.unit}</span>` : ''}</p><span class="cmp-track" aria-hidden="true"><i style="width:${before * 100}%" data-size="${item.size * 100}"></i></span><p class="cmp-note">${item.best ? `<em>${metric.best}</em>` : item.over ? `+${money(item.over)}` : ''}${item.note ? `<span>${esc(item.note)}</span>` : ''}</p></div>`;
  }
  function factCell(item) {
    if (item.state === 'none') return `<div role="cell" class="cmp-cell is-quiet">${item.text || '<span aria-hidden="true">–</span><span class="cmp-sr">Not applicable</span>'}</div>`;
    if (item.state === 'unknown') return '<div role="cell" class="cmp-cell is-quiet">Not listed</div>';
    if (item.state === 'yes' || /^standard$/i.test(item.text)) return `<div role="cell" class="cmp-cell"><span class="cmp-yes">${icons.check}</span><span class="cmp-yes-text">Standard</span></div>`;
    if (item.state === 'no') return '<div role="cell" class="cmp-cell is-quiet">Not available</div>';
    return `<div role="cell" class="cmp-cell">${esc(item.text)}</div>`;
  }
  const line = (label, hint, cells, same, kind = '') => `<div role="row" class="cmp-row ${kind}" ${same ? 'data-same' : ''} ${same && onlyDifferent ? 'hidden' : ''}><div role="rowheader" class="cmp-label">${label}${hint ? `<small>${hint}</small>` : ''}</div>${cells}</div>`;

  function comparison(shown, core) {
    const {metrics, groups} = core.compare(shown), many = shown.length > 1;
    const same = many ? groups.reduce((sum, group) => sum + group.rows.filter(row => !row.differs).length, metrics.filter(metric => !metric.differs).length) : 0;
    return `<div class="cmp-board" style="--cars:${shown.length}" data-cars="${shown.length}">
      <div class="cmp-cars"><div class="cmp-cars-side">${same ? `<button type="button" role="switch" class="cmp-switch" aria-checked="${onlyDifferent}" data-cmp-differences><i aria-hidden="true"></i><span>Show only differences<small>${same} ${same === 1 ? 'row is' : 'rows are'} the same</small></span></button>` : ''}</div>${shown.map(carColumn).join('')}${shown.length < MAX ? addTile() : ''}</div>
      <div class="cmp-bar" aria-hidden="true"><div><span></span>${shown.map(({model, version}) => `<p>${photo(model, 'is-thumb')}<span><strong>${esc(model.model)}</strong><small>${esc(version.trimName || '')}${version.trimName ? ' · ' : ''}${money(version.price)}</small></span></p>`).join('')}</div></div>
      <section class="cmp-group" role="table" aria-label="At a glance"><h2>At a glance</h2>${metrics.map(metric => line(metric.label, metric.hint, metric.cells.map((item, i) => glanceCell(metric, item, i)).join(''), many && !metric.differs, 'is-glance')).join('')}</section>
      ${groups.map(group => `<section class="cmp-group" role="table" aria-label="${group.title}" ${onlyDifferent && many && group.rows.every(row => !row.differs) ? 'hidden' : ''}><h2>${group.title}</h2>${group.rows.map(row => line(row.label, '', row.cells.map(factCell).join(''), many && !row.differs)).join('')}</section>`).join('')}
      <div class="cmp-next"><p class="cmp-label">See it in person</p>${shown.map(({model, version}) => action('Book a test drive', '#test-drive?model=smart-vehicle-' + version.id, 'secondary', 'car', `aria-label="Book a test drive in the ${esc(model.brand + ' ' + model.model)}"`)).join('')}</div>
      </div><div class="cmp-foot"><div><p>Prices include VAT, registration and road tax. Images illustrate the model.</p><p>“Not listed” doesn’t mean a car goes without. Ask our team to confirm equipment, final price and availability.</p></div>${action('Speak to our team', '#contact', 'secondary', 'phone')}</div>`;
  }
  const empty = () => `<div class="cmp-empty"><div class="cmp-empty-tiles" aria-hidden="true"><span></span><span></span><span></span></div><h2>Start with a car you like.</h2><p>Add up to three models, or three versions of the same one.</p><button type="button" class="button primary cmp-button" data-cmp-add><span>Add a car</span><span class="action-icon">${icons.plus}</span></button></div>`;

  async function mount(route) {
    stop();
    const root = document.getElementById('comparePage'); if (!root) return;
    const content = root.querySelector('#cmpContent'), picker = root.querySelector('#cmpPicker');
    let models, core;
    try { ({models, core} = await load()); } catch {
      if (root.isConnected) content.innerHTML = `<div class="cmp-empty"><h2>The comparison couldn’t load.</h2><p>Please refresh this page, or explore the range.</p>${action('Browse all models', '#cars', 'primary', 'car')}</div>`;
      return;
    }
    if (!root.isConnected) return;
    const asked = core.parseCars(route);
    let shown = core.resolveCars(asked.length ? asked : cars, models);
    sizes = {};
    const share = root.querySelector('[data-cmp-share]');
    let watch;
    function draw() {
      const list = shown.map(({model, version}) => ({id: model.id, version: version.id}));
      save(list);
      history.replaceState(history.state, '', '#' + core.carsRoute(list));
      share.hidden = shown.length < 2;
      content.innerHTML = shown.length ? comparison(shown, core) : empty();
      const grow = () => content.querySelectorAll('[data-size]').forEach(bar => { bar.style.width = bar.dataset.size + '%'; });
      calm() ? grow() : requestAnimationFrame(() => requestAnimationFrame(grow));
      // The names stay in view once the photos have scrolled away.
      watch?.disconnect();
      const row = content.querySelector('.cmp-cars'), bar = content.querySelector('.cmp-bar');
      if (row) { watch = new IntersectionObserver(([entry]) => bar.toggleAttribute('data-on', !entry.isIntersecting && entry.boundingClientRect.top < 0), {rootMargin: '-120px 0px 0px'}); watch.observe(row); }
    }
    const header = document.querySelector('.header');
    const top = () => root.style.setProperty('--cmp-top', (header?.matches('.is-hidden') ? 0 : parseFloat(getComputedStyle(header).getPropertyValue('--nav-h')) || 76) + 'px');
    const headerWatch = new MutationObserver(top); if (header) headerWatch.observe(header, {attributes: true, attributeFilter: ['class']}); top();
    stop = () => { watch?.disconnect(); headerWatch.disconnect(); stop = () => {}; document.body.classList.remove('dialog-open'); };

    const change = next => { shown = next; draw(); };
    root.addEventListener('change', event => {
      const select = event.target; if (!select.matches('[data-cmp-select]')) return;
      const i = Number(select.dataset.cmpSelect);
      change(shown.map((car, index) => index === i ? {...car, version: car.model.versions.find(item => item.id === select.value)} : car));
      content.querySelector(`[data-cmp-select="${i}"]`)?.focus({preventScroll: true});
    });
    root.addEventListener('click', async event => {
      const button = event.target.closest('button');
      if (event.target === picker) { picker.close(); return; }
      if (!button) return;
      if (button.dataset.cmpDrop) { sizes = {}; change(shown.filter((_, i) => i !== Number(button.dataset.cmpDrop))); content.querySelector('[data-cmp-add]')?.focus({preventScroll: true}); }
      else if (button.hasAttribute('data-cmp-add')) openPicker();
      else if (button.hasAttribute('data-cmp-differences')) { onlyDifferent = !onlyDifferent; draw(); content.querySelector('[data-cmp-differences]')?.focus({preventScroll: true}); }
      else if (button.hasAttribute('data-cmp-close')) picker.close();
      else if (button.dataset.cmpBrand) { brand = button.dataset.cmpBrand; list(); }
      else if (button.dataset.cmpPick) {
        const model = models.find(item => item.id === button.dataset.cmpPick), id = core.versionToAdd(model, shown.map(car => ({id: car.model.id, version: car.version.id})));
        if (id && shown.length < MAX) { shown = [...shown, {model, version: model.versions.find(item => item.id === id)}]; picker.close(); draw(); content.querySelector(`[data-cmp-select="${shown.length - 1}"],[data-cmp-drop="${shown.length - 1}"]`)?.focus({preventScroll: true}); }
      }
      else if (button.hasAttribute('data-cmp-share')) {
        const label = button.firstElementChild;
        try { await navigator.clipboard.writeText(location.href); label.textContent = 'Link copied'; } catch { label.textContent = 'Copy it from the address bar'; }
        setTimeout(() => { label.textContent = 'Copy link'; }, 2500);
      }
    });

    /* Choose a model */
    let brand = 'all', query = '';
    const plain = text => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    function list() {
      const found = models.filter(model => (brand === 'all' || model.brand === brand) && plain(model.brand + model.model).includes(plain(query)));
      picker.querySelectorAll('[data-cmp-brand]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cmpBrand === brand)));
      const now = shown.map(car => ({id: car.model.id, version: car.version.id}));
      picker.querySelector('.cmp-picker-list').innerHTML = found.length ? found.map(model => {
        const added = now.some(car => car.id === model.id), left = core.versionToAdd(model, now);
        return `<li><button type="button" data-cmp-pick="${esc(model.id)}" ${left ? '' : 'disabled'}>${photo(model, 'is-thumb')}<span><small>${esc(model.brand)}</small><strong>${esc(model.model)}</strong></span><span class="cmp-picker-price">${added ? (left ? 'Add another version' : 'Added') : `<small>From</small>${money(model.price)}`}</span></button></li>`;
      }).join('') : '<li class="cmp-picker-none">No models match. Try another name or brand.</li>';
      picker.querySelector('[role=status]').textContent = `${found.length} ${found.length === 1 ? 'model' : 'models'}`;
    }
    function openPicker() {
      brand = 'all'; query = '';
      const brands = [...new Set(models.map(model => model.brand))];
      picker.innerHTML = `<div class="cmp-picker-body"><header><h2 id="cmpPickerTitle">Add a car</h2><button type="button" class="cmp-x" data-cmp-close aria-label="Close">${icons.close}</button></header><label class="cmp-search">${icons.search}<span class="cmp-sr">Search models</span><input type="search" placeholder="Search a brand or model" autocomplete="off"></label><div class="cmp-picker-brands" role="group" aria-label="Brand">${['all', ...brands].map(name => `<button type="button" data-cmp-brand="${esc(name)}">${name === 'all' ? 'All brands' : esc(name)}</button>`).join('')}</div><p class="cmp-sr" role="status"></p><ul class="cmp-picker-list"></ul></div>`;
      list(); picker.showModal(); document.body.classList.add('dialog-open');
      picker.querySelector('input').addEventListener('input', event => { query = event.target.value; list(); });
    }
    picker.addEventListener('close', () => document.body.classList.remove('dialog-open'));
    draw();
  }

  /* The bar follows the visitor between listing pages and steps aside everywhere else. */
  const main = document.getElementById('main');
  if (main) new MutationObserver(() => { if (!document.getElementById('comparePage')) stop(); drawTray(); }).observe(main, {childList: true});
})();

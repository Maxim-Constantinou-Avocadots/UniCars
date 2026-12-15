(() => {
  const svg = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons = {
    document:svg('<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h6"/>'),
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    search:svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'),
    close:svg('<path d="m6 6 12 12M6 18 18 6"/>'),
    car:svg('<path d="m4 10 2-6h12l2 6M3 10h18v8H3Zm2 8v3m14-3v3M6 14h2m8 0h2"/>')
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('en-IE', {style:'currency', currency:'EUR', maximumFractionDigits:0}).format(value);
  const action = (label, href, icon = 'arrow', kind = 'secondary', attributes = '') => `<a class="button ${kind} pl-button" href="${esc(href)}" ${attributes}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  let promise, data, core, state = {brand:'all',query:'',category:'all',budget:0,sort:'range'};
  function load() {
    return promise || (promise = Promise.all([
      fetch('data/pricelists.json', {cache:'no-store'}).then(response => {if (!response.ok) throw Error('Price lists unavailable'); return response.json();}),
      import('./pricelists-core.mjs'),
      import('./car-data.mjs').then(m => m.range()).catch(() => null)
    ]).then(([catalogue, module, cars]) => {core = module; data = cars?.length ? {...catalogue, models: module.livePriceLists(catalogue.models, cars)} : catalogue; return data;}).catch(error => {promise = null; throw error;}));
  }
  window.renderUniPriceLists = () => {
    queueMicrotask(mount);
    return `<section class="pricelist-page" id="priceLists"><div class="pl-wrap"><nav class="pl-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Price lists</span></nav><header class="pl-heading"><div><h1>Price lists.</h1><p>Find your model. Compare the prices.<br>Keep the details that matter.</p></div><div class="pl-intro-action"><p>Every brand. One clear place.</p>${action('Explore models','#cars','car')}</div></header><div id="plContent"><p class="pl-loading" role="status">Loading the published price lists…</p></div></div></section>`;
  };
  const select = (name, label, options) => `<label class="pl-select"><span>${label}</span><select name="${name}" aria-label="${label}">${options.map(([value,text]) => `<option value="${value}" ${String(state[name]) === String(value) ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
  function layout() {
    return `<div class="pl-brand-filters" role="group" aria-label="Choose a brand"><button type="button" class="pl-brand" data-pl-brand="all" aria-pressed="${state.brand==='all'}"><strong>All brands</strong><span>${data.models.length} models</span></button>${core.priceListBrands.map(([brand,logo]) => `<button type="button" class="pl-brand" data-pl-brand="${brand}" aria-pressed="${state.brand===brand}"><img src="assets/brands/${logo}.svg" alt="${brand}" width="90" height="42"><span>${data.models.filter(m => m.brand===brand).length} models</span></button>`).join('')}</div><div class="pl-controls" data-ui><label class="pl-search">${icons.search}<span class="pl-sr">Search by brand or model</span><input id="plSearch" type="search" value="${esc(state.query)}" placeholder="Search a brand or model" autocomplete="off"></label>${select('category','Vehicle type',[['all','All models'],['cars','Passenger cars'],['vans','Vans, MPVs & pick-ups']])}${select('budget','Starting price',[[0,'Any price'],[25000,'Up to €25,000'],[35000,'Up to €35,000'],[50000,'Up to €50,000'],[75000,'Up to €75,000']])}${select('sort','Sort by',[['range','Model range'],['name','Brand & model: A–Z'],['price-low','Price: low to high'],['price-high','Price: high to low']])}</div><div class="pl-results-top"><p id="plCount" role="status" aria-live="polite" aria-atomic="true"></p><button type="button" class="pl-reset" data-pl-reset hidden><span>Clear filters</span><span class="action-icon">${icons.close}</span></button></div><div id="plResults" class="pl-results"></div><aside class="pl-source-note"><p>Starting prices include VAT, registration and road tax as stated in the linked PDFs. Images illustrate the model; equipment may vary.</p><p>Price lists checked on 4 December 2026. Prices and equipment can change. Please confirm the final price and availability with UniCars.</p></aside><section class="pl-help"><div><h2>A little help choosing?</h2><p>Talk to our team about versions, equipment and your next step.</p></div>${action('Speak to our team','#contact','arrow','primary')}</section>`;
  }
  function row(model) {
    return `<article class="pl-row" aria-labelledby="pl-name-${esc(model.id)}"><div class="pl-model-photo"><img src="${esc(model.image)}" alt="${esc(model.brand+' '+model.model)}" width="240" height="150" loading="lazy" decoding="async"></div><div class="pl-model-name"><p>${esc(model.brand)}</p><h2 id="pl-name-${esc(model.id)}">${esc(model.model)}</h2><span>${esc(model.body || (model.category==='vans'?'Commercial range':'Model range'))}</span></div><div class="pl-price"><span>Starting from</span><strong>${model.price===null?'See price list':money(model.price)}</strong><small>Published model price</small></div><div class="pl-document"><p>${icons.document}<span>${esc(model.issued||'Price list')}<small>PDF${model.documentBytes?` · ${(model.documentBytes / 1024 / 1024).toFixed(1)} MB`:''}</small></span></p>${model.dateNeedsConfirmation?'<span class="pl-date-note">Source date needs confirmation</span>':''}</div><div class="pl-row-action">${action('Open price list',model.document||'#contact','document','secondary',`target="_blank" rel="noopener" aria-label="Open ${esc(model.brand+' '+model.model)} price list PDF in a new tab"`)}<span>Opens in a new tab</span></div></article>`;
  }
  function update(root) {
    const models = core.filterPriceLists(data.models,state), active = state.brand!=='all' || state.query.trim() || state.category!=='all' || state.budget;
    root.querySelector('#plCount').innerHTML = `<strong>${models.length}</strong> ${models.length===1?'model':'models'}${models.length!==data.models.length?' of '+data.models.length:''} <span>· Original price list PDFs</span>`;
    root.querySelector('#plResults').innerHTML = models.length ? models.map(row).join('') : `<div class="pl-empty"><h2>No price lists match your search.</h2><p>Try another model, choose a different brand or clear your filters.</p><button type="button" class="button secondary pl-button" data-pl-reset><span>Clear filters</span><span class="action-icon">${icons.close}</span></button></div>`;
    root.querySelectorAll('[data-pl-brand]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.plBrand===state.brand)));
    root.querySelector('.pl-results-top [data-pl-reset]').hidden = !active;
    const input = root.querySelector('#plSearch'); if (input.value!==state.query) input.value=state.query;
    root.querySelectorAll('.pl-select select').forEach(select => select.value=String(state[select.name]));
  }
  async function mount() {
    const root=document.getElementById('priceLists'); if (!root) return;
    try {await load(); if(!root.isConnected)return; root.querySelector('#plContent').innerHTML=layout(); update(root);
      root.addEventListener('input',event => {if(event.target.id==='plSearch'){state.query=event.target.value;update(root);}});
      root.addEventListener('change',event => {if(event.target.matches('.pl-select select')){state[event.target.name]=event.target.name==='budget'?Number(event.target.value):event.target.value;update(root);}});
      root.addEventListener('click',event => {const button=event.target.closest('button');if(!button)return;if(button.hasAttribute('data-pl-brand')){state.brand=button.dataset.plBrand;update(root);}else if(button.hasAttribute('data-pl-reset')){state={...core.defaultPriceListFilters};update(root);root.querySelector('#plSearch').focus();}});
    } catch {if(root.isConnected)root.querySelector('#plContent').innerHTML=`<div class="pl-empty"><h2>The price lists couldn’t load.</h2><p>You can still open the published UniCars page.</p>${action('Open UniCars price lists','https://www.unicars.com/en/pricelists.php','document','primary','target="_blank" rel="noopener"')}</div>`;}
  }
})();

(() => {
  // Electric mobility hub (#electric-hub). Built on the support-page design system.
  // Model list and prices come from data/vehicle-library.json (published price lists).
  // Charging and after-sales facts: Unicars EV charging FAQ, workshop and After-Sales Hub pages.
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    home:svg('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'),
    plug:svg('<path d="M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0Zm6 9v4"/>'),
    bolt:svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    shield:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
    battery:svg('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4m4-4v4"/>'),
    road:svg('<path d="M8 3 4 21m12-18 4 18M12 4v3m0 4v3m0 4v3"/>'),
    wheel:svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7m-7.8 6.5 6-3.5m11.6 3.5-6-3.5"/>'),
    chevronL:svg('<path d="m15 6-6 6 6 6"/>'),
    chevronR:svg('<path d="m9 6 6 6-6 6"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=p=>(window.uniAsset||(x=>x))(p);
  const euro=n=>'€'+Number(n).toLocaleString('en-GB');
  const link=(label,href,kind='secondary',icon='arrow')=>`<a class="button ${kind} sp-button" href="${esc(href)}"><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const BRAND_ORDER=['Volkswagen','Škoda','CUPRA','Audi'];

  let models=null,brand='all',loading=null;

  // Each electric model with the lowest published price among its electric versions.
  function electricModels(data){
    return (data.models||[]).filter(m=>(m.powertrains||[]).includes('electric')).map(m=>{
      const prices=(m.versions||[]).filter(v=>v.powertrain==='electric'&&Number(v.price)).map(v=>Number(v.price));
      return {id:m.id,brand:m.brand,model:m.model,body:m.body,image:m.images?.[0]?.src||'',price:prices.length?Math.min(...prices):null,versions:(m.versions||[]).filter(v=>v.powertrain==='electric').length};
    }).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
  }

  function stats(){
    const list=models||[];
    const prices=list.map(m=>m.price).filter(Boolean);
    const brands=new Set(list.map(m=>m.brand));
    const item=(value,label)=>`<div><strong>${value}</strong><span>${label}</span></div>`;
    return item(list.length?list.length:'—','electric models')+item(brands.size?brands.size:'—','brands')+item(prices.length?euro(Math.min(...prices)):'—','starting price')+item('2','DC fast-charging hubs');
  }

  function rail(){
    if(!models)return `<div class="evh-rail-loading" role="status">Loading the electric range…</div>`;
    const list=models.filter(m=>brand==='all'||m.brand===brand);
    return list.map(m=>`<a class="evh-card" href="#range-${esc(m.id)}"><div class="evh-card-image"><img src="${esc(asset(m.image))}" alt="" loading="lazy"></div><div class="evh-card-body"><small>${esc(m.brand)} · ${esc(m.body)}</small><h3>${esc(m.model)}</h3><p>${m.price?`From <strong>${euro(m.price)}</strong>`:'Price on request'}</p></div><span class="evh-card-go">${icons.arrow}</span></a>`).join('')+`<a class="evh-card evh-card-all" href="#electric"><span>${icons.car}</span><h3>Compare all ${models.length} electric models</h3><p>Filter, compare and download price lists.</p><span class="evh-card-go">${icons.arrow}</span></a>`;
  }

  function filters(){
    const brands=models?BRAND_ORDER.filter(b=>models.some(m=>m.brand===b)):BRAND_ORDER;
    const count=b=>models?(b==='all'?models.length:models.filter(m=>m.brand===b).length):'';
    return ['all',...brands].map(b=>`<button type="button" class="evh-filter" data-evh-brand="${esc(b)}" aria-pressed="${brand===b}">${b==='all'?'All brands':esc(b)}${models?`<small>${count(b)}</small>`:''}</button>`).join('');
  }

  function refresh(){
    const root=document.getElementById('electricHub');if(!root)return;
    root.querySelector('#evhStats').innerHTML=stats();
    root.querySelector('#evhFilters').innerHTML=filters();
    const track=root.querySelector('#evhRail');track.innerHTML=rail();track.scrollLeft=0;
    updateArrows();
  }
  function updateArrows(){
    const track=document.getElementById('evhRail');if(!track)return;
    const max=track.scrollWidth-track.clientWidth-2;
    document.querySelector('[data-evh-scroll="-1"]')?.toggleAttribute('disabled',track.scrollLeft<=2);
    document.querySelector('[data-evh-scroll="1"]')?.toggleAttribute('disabled',track.scrollLeft>=max);
  }

  function load(){
    if(models)return Promise.resolve(models);
    loading=loading||fetch('data/vehicle-library.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(d=>(models=electricModels(d))).catch(()=>{loading=null;const t=document.getElementById('evhRail');if(t)t.innerHTML='<div class="evh-rail-loading">The electric range couldn’t load. <a href="#electric">Open the model library</a>.</div>';});
    return loading;
  }

  function render(){
    const path=[
      ['car','01','Choose your electric car','Compare 23 electric models across Volkswagen, Škoda, CUPRA and Audi, with published prices and price lists.','#electric','Explore electric cars'],
      ['home','02','Plan your charging','How home, public AC and DC fast charging work, and how fast your car can charge.','#charging','Read the charging guide'],
      ['pin','03','Charge on the go','Find chargers at hotels, malls and marinas across Cyprus, plus our DC hubs in Nicosia.','#chargers','Find a charger']
    ];
    return `<div class="support-page electric-hub" id="electricHub" data-support="electric-hub"><div class="sp-wrap">
      <nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Electric mobility hub</span></nav>
      <section class="evh-hero" data-nav-tone="dark" aria-labelledby="evhTitle"><img class="evh-hero-image" src="${esc(asset('assets/ev.jpg'))}" alt="" fetchpriority="high"><div class="evh-hero-shade" aria-hidden="true"></div>
        <div class="evh-hero-copy"><p class="sp-eyebrow sp-eyebrow-light">Electric mobility hub</p><h1 id="evhTitle">Electric,<br>made clearer.</h1><p>Everything you need to go electric with confidence: the cars, the charging and the people who look after them.</p><div class="sp-actions">${link('Explore electric cars','#electric','primary','car')}${link('Book a test drive','#test-drive','secondary','wheel')}</div></div>
        <div class="evh-stats" id="evhStats" aria-label="The electric range at a glance">${stats()}</div></section>
        <section class="evh-path" aria-labelledby="evhPathTitle"><div class="sp-section-heading"><h2 id="evhPathTitle">Start here</h2><p>Three steps from curious to charged.</p></div><ol class="evh-path-list">${path.map(([i,n,t,d,href,cta])=>`<li><a href="${href}"><span class="evh-path-icon">${icons[i]}</span><small>${n}</small><h3>${t}</h3><p>${d}</p><span class="evh-path-cta">${cta}${icons.arrow}</span></a></li>`).join('')}</ol></section>

        <section class="evh-range" aria-labelledby="evhRangeTitle"><div class="evh-range-head"><div class="sp-section-heading"><h2 id="evhRangeTitle">The electric range</h2><p>Starting prices for each model’s electric versions, from the published price lists.</p></div><div class="evh-arrows"><button type="button" class="evh-arrow" data-evh-scroll="-1" aria-label="Scroll back" disabled>${icons.chevronL}</button><button type="button" class="evh-arrow" data-evh-scroll="1" aria-label="Scroll forward">${icons.chevronR}</button></div></div>
          <div class="evh-filters" id="evhFilters" role="group" aria-label="Filter by brand">${filters()}</div>
          <div class="evh-rail" id="evhRail">${rail()}</div></section>

        <section class="sp-dark evh-charge" data-nav-tone="dark" aria-labelledby="evhCharge"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">Charging, at a glance</p><h2 id="evhCharge">Charge where life happens.</h2><p>Overnight at home, while you shop or stay, or fast when you’re on the move.</p><div class="evh-charge-actions">${link('Read the charging guide','#charging','primary','plug')}<a class="evh-text-link" href="#chargers">Find a charger${icons.arrow}</a></div></div>
          <ul class="evh-speeds">${[['home','At home','Up to 11 kW','on most of our electric models'],['plug','Public AC','100–130 km','of range in about an hour, for many cars'],['bolt','DC fast','150–200 km','in about 30 minutes, for many cars']].map(([i,t,big,small])=>`<li><span>${icons[i]}</span><div><small>${t}</small><strong>${big}</strong><p>${small}</p></div></li>`).join('')}</ul></section>

        <section class="evh-care" aria-labelledby="evhCareTitle"><div class="sp-section-heading"><h2 id="evhCareTitle">Looked after by specialists</h2><p>Owning an electric car with Unicars means support built around it.</p></div>
          <div class="sp-card-grid">${[['battery','EV servicing & battery repair','A dedicated EV servicing area and Battery Repair Centre at our After-Sales Hub in Latsia.','#service','Service information'],['shield','Five-year factory warranty','All Volkswagen, Audi, SEAT and Škoda models: five years or 100,000 km, whichever comes first.','#warranty','Warranty information'],['road','24-hour roadside assistance','Free throughout your car’s warranty, on 77 771 111.','#service','What’s covered']].map(([i,t,d,href,cta])=>`<article class="sp-card evh-care-card"><span class="sp-card-icon">${icons[i]}</span><h3>${t}</h3><p>${d}</p><a href="${href}">${cta}${icons.arrow}</a></article>`).join('')}</div></section>

        <section class="evh-drive" aria-labelledby="evhDriveTitle"><div><p class="sp-eyebrow">Test drive</p><h2 id="evhDriveTitle">Feel the difference on the road.</h2><p>Quiet, instant and smooth. Request a test drive and the team will contact you to arrange it.</p></div><div class="sp-actions">${link('Book a test drive','#test-drive','primary','wheel')}${link('Find a showroom','#showrooms','secondary','pin')}</div></section>

        <p class="sp-source">Models and starting prices from Unicars’ published price lists (snapshot); confirm prices and availability with our sales team. Charging, warranty and after-sales information as published by Unicars, checked 9 December 2026.</p>
      </div></div>`;
  }

  window.renderUniElectricHub=()=>{
    brand='all';
    queueMicrotask(()=>{load().then(()=>refresh());updateArrows();document.getElementById('evhRail')?.addEventListener('scroll',updateArrows,{passive:true});});
    return render();
  };
  window.uniElectricHubModels=electricModels;

  document.addEventListener('click',e=>{
    if(!document.getElementById('electricHub'))return;
    const f=e.target.closest('[data-evh-brand]');
    if(f){brand=f.dataset.evhBrand;refresh();return;}
    const a=e.target.closest('[data-evh-scroll]');
    if(a){const track=document.getElementById('evhRail');const card=track?.querySelector('.evh-card');const step=card?(card.offsetWidth+16)*2:400;track?.scrollBy({left:step*Number(a.dataset.evhScroll),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  });
})();

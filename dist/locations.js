(() => {
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    phone:svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    route:svg('<path d="m3 11 18-8-8 18-2-8Z"/>'),
    wrench:svg('<path d="M14 6a5 5 0 0 0-6 6l-5 5 4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4Z"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    clock:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    chat:svg('<path d="M4 5h16v11H9l-5 4Z"/>'),
    map:svg('<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z"/><path d="M9 4v14m6-12v14"/>')
  };
  const CITIES=['Nicosia','Limassol','Larnaca','Paphos','Paralimni'];
  // Paralimni has no published workshop; Larnaca (Aradippou) is the closest one in the directory.
  const NEAREST={Paralimni:'Larnaca'};
  const BRANDS=[['Volkswagen','volkswagen'],['Audi','audi'],['Škoda','skoda'],['SEAT','seat'],['CUPRA','cupra']];
  const HEAD_OFFICE={phone:'+35722204222',display:'+357 22 204 222',email:'info@unicars.com'};
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=path=>(window.uniAsset||(p=>p))(path);
  const phone=n=>`+357 ${n.slice(0,2)} ${n.slice(2,5)} ${n.slice(5)}`;
  const button=(label,attributes,kind='secondary',icon='arrow')=>`<a class="button ${kind} loc-button" ${attributes}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const query=l=>`Unicars ${l.address}, Cyprus`;
  const directions=l=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query(l))}`;
  const embed=l=>`https://maps.google.com/maps?q=${encodeURIComponent(query(l))}&z=15&output=embed`;

  const all=()=>(window.uniCarsContactLocations||[]).map((l,index)=>({...l,index}));
  const kind=l=>l.type==='service'?(/body/i.test(l.name)?'Body & paint':'Workshop & parts'):(/showroom/i.test(l.name)?'Showroom':'Sales office');
  const brandsOf=l=>BRANDS.filter(([name])=>l.brands.includes(name));
  const plural=(n,one,many)=>`${n} ${n===1?one:many}`;

  let state={city:'all',type:'all',active:null};

  function routeState(id,city){
    const type=id==='showrooms'?'sales':id==='centres'?'service':'all';
    return {city:CITIES.includes(city)?city:'all',type,active:null};
  }

  function summary(city){
    const list=all().filter(l=>city==='all'||l.city===city);
    const sales=list.filter(l=>l.type==='sales').length,service=list.filter(l=>l.type==='service').length;
    const parts=[];
    if(sales)parts.push(plural(sales,'sales location','sales locations'));
    if(service)parts.push(plural(service,'service location','service locations'));
    return parts.join(' · ');
  }

  function hero(id){
    const city=state.city;
    const title=city!=='all'?`Unicars<br>${esc(city)}.`:id==='showrooms'?'Showrooms<br>across Cyprus.':id==='centres'?'Service centres<br>across Cyprus.':'Find your<br>nearest Unicars.';
    const description=city!=='all'
      ?`Everything you need in ${esc(city)}: ${summary(city)}. Call the team directly or get directions.`
      :'Showrooms, sales offices and workshops in five cities. Choose a city to find the team you need.';
    const crumb=city!=='all'?`<a href="#locations">Visit us</a><span aria-hidden="true">/</span><span aria-current="page">${esc(city)}</span>`:'<span aria-current="page">Visit us</span>';
    return `<nav class="loc-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span>${crumb}</nav>
    <section class="loc-hero" aria-labelledby="locationsTitle"><div class="loc-hero-copy"><p class="loc-eyebrow">Visit us</p><h1 id="locationsTitle">${title}</h1><p class="loc-description">${description}</p><div class="loc-actions"><button type="button" class="button primary loc-button" data-scroll="locatorTitle"><span>Find a location</span><span class="action-icon">${icons.pin}</span></button>${button('Call '+HEAD_OFFICE.display,`href="tel:${HEAD_OFFICE.phone}"`,'secondary','phone')}</div>${hoursPanel()}</div>
    <figure class="loc-hero-photo"><div><img src="${esc(asset('assets/bodywork/unicars-facility.jpg'))}" alt="Unicars facilities" width="1600" height="460" fetchpriority="high"></div><figcaption><span>${city!=='all'?esc(city):'Nicosia · Limassol · Larnaca · Paphos · Paralimni'}</span><strong>${city!=='all'?esc(summary(city)):'Five cities. One team.'}</strong></figcaption></figure></section>`;
  }

  function hoursRows(key){const h=(window.uniOpeningHours||{})[key];return h?`<dl>${h.rows.map(([d,t])=>`<div><dt>${esc(d)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>`:'';}
  function hoursPanel(){return `<div class="loc-hours" aria-label="Opening hours"><div class="loc-hours-block">${icons.car}<div><h2>Showrooms</h2>${hoursRows('sales')}</div></div><div class="loc-hours-block">${icons.wrench}<div><h2>Workshops, parts &amp; body shop</h2>${hoursRows('service')}</div></div><p class="loc-hero-note">${icons.clock}<span>Hours may vary by location and on public holidays. Please call ahead before visiting.</span></p></div>`;}

  function cityNav(){
    const counts=CITIES.map(c=>[c,all().filter(l=>l.city===c).length]);
    const chip=(label,href,current,count)=>`<a class="loc-city" href="${href}"${current?' aria-current="page"':''}><span>${label}</span><small>${count}</small></a>`;
    return `<nav class="loc-cities" aria-label="Choose a city">${chip('All cities','#locations',state.city==='all',all().length)}${counts.map(([c,n])=>chip(c,'#location-'+c,state.city===c,n)).join('')}</nav>`;
  }

  function typeFilter(){
    const option=(value,label)=>`<button type="button" class="loc-type" data-location-type="${value}" aria-pressed="${state.type===value}">${label}</button>`;
    return `<div class="loc-types" role="group" aria-label="Show">${option('all','All')}${option('sales','Showrooms & sales')}${option('service','Service & parts')}</div>`;
  }

  function card(l){
    const logos=brandsOf(l);
    const brands=l.type==='sales'||logos.length>=2
      ?`<ul class="loc-brands" aria-label="Brands">${logos.map(([name,slug])=>`<li><img src="${esc(asset(`assets/brands/${slug}.svg`))}" alt="" width="40" height="40" loading="lazy"><span>${esc(name)}</span></li>`).join('')}</ul>`
      :`<p class="loc-services">${esc(l.brands)}</p>`;
    const hours=(window.uniOpeningHours||{})[l.type==='sales'?'sales':'service'];
    const follow=hours?`<p class="loc-card-hours">${icons.clock}<span>${hours.rows.map(([d,t])=>`<span><b>${esc(d)}</b> ${esc(t)}</span>`).join('')}</span></p>`:'';
    return `<article class="loc-card" data-location-index="${l.index}"${state.active===l.index?' data-active':''}>
      <div class="loc-card-head"><span class="loc-tag loc-tag-${l.type}">${l.type==='sales'?icons.car:icons.wrench}${esc(kind(l))}</span><span class="loc-card-city">${esc(l.city)}</span></div>
      <h3>${esc(l.name)}</h3>${brands}
      <address>${icons.pin}<span>${esc(l.address)}</span></address>
      <div class="loc-card-actions">${button(phone(l.phone),`href="tel:+357${esc(l.phone)}"`,'primary','phone')}${button('Directions',`href="${esc(directions(l))}" target="_blank" rel="noopener"`,'secondary','route')}</div>
      ${follow}<div class="loc-card-foot"><button type="button" class="loc-map-toggle" data-location-show="${l.index}" aria-pressed="${state.active===l.index}">${icons.map}<span>${state.active===l.index?'Shown on map':'Show on map'}</span></button></div>
    </article>`;
  }

  function groups(){
    const list=all().filter(l=>(state.city==='all'||l.city===state.city)&&(state.type==='all'||l.type===state.type));
    const out=[];
    if(state.city==='all'){
      for(const c of CITIES){const items=list.filter(l=>l.city===c);if(items.length)out.push({title:c,href:'#location-'+c,items});}
    }else{
      for(const [type,title] of [['sales','Showrooms & sales'],['service','Service & parts']]){
        if(state.type!=='all'&&state.type!==type)continue;
        const items=list.filter(l=>l.type===type);
        if(items.length){out.push({title,items});continue;}
        const nearest=NEAREST[state.city];
        const fallback=nearest?all().filter(l=>l.city===nearest&&l.type===type):[];
        out.push({title,empty:true,nearest,items:fallback});
      }
    }
    return out;
  }

  function results(){
    const list=groups();
    const shown=list.flatMap(g=>g.items);
    if(state.active===null||!shown.some(l=>l.index===state.active))state.active=shown[0]?.index??null;
    const html=list.map(g=>`<section class="loc-group" aria-label="${esc(g.title)}"><div class="loc-group-head"><h2>${esc(g.title)}</h2>${g.href?`<a href="${g.href}">View ${esc(g.title)}${icons.arrow}</a>`:`<span>${g.empty?'':plural(g.items.length,'location','locations')}</span>`}</div>${g.empty?`<div class="loc-empty"><p><strong>No ${g.title==='Service & parts'?'workshop':'showroom'} in ${esc(state.city)}.</strong> ${g.nearest?`The nearest team is in ${esc(g.nearest)}.`:'Contact head office and we’ll point you to the right team.'}</p></div>`:''}<div class="loc-grid">${g.items.map(card).join('')}</div></section>`).join('');
    return {html:html||`<div class="loc-empty"><p><strong>No locations match.</strong> Choose another city or show all location types.</p></div>`,count:shown.length};
  }

  function mapPanel(){
    const l=all().find(x=>x.index===state.active);
    if(!l)return `<div class="loc-map-empty">${icons.map}<p>Select a location to see it on the map.</p></div>`;
    return `<div class="loc-map-frame"><div class="loc-map-fallback" aria-hidden="true">${icons.pin}<span>${esc(l.address)}</span></div><iframe title="Map of ${esc(l.name)}, ${esc(l.city)}" src="${esc(embed(l))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
    <div class="loc-map-card"><div><p>${esc(kind(l))} · ${esc(l.city)}</p><h3>${esc(l.name)}</h3><address>${esc(l.address)}</address></div>${button('Open in Google Maps',`href="${esc(directions(l))}" target="_blank" rel="noopener"`,'secondary','route')}</div>`;
  }

  function locator(){
    const {html,count}=results();
    return `<section class="loc-locator" aria-labelledby="locatorTitle"><div class="loc-locator-head"><div><h2 id="locatorTitle">${state.city==='all'?'All locations':esc(state.city)+' locations'}</h2><p id="locationCount" role="status">${plural(count,'location','locations')}</p></div>${typeFilter()}</div>${cityNav()}<div class="loc-layout"><div class="loc-results" id="locationResults">${html}</div><aside class="loc-map" id="locationMap" aria-label="Map">${mapPanel()}</aside></div></section>`;
  }

  function visit(){
    return `<section class="loc-visit" aria-labelledby="visitTitle"><div class="loc-visit-intro"><p class="loc-eyebrow">Plan your visit</p><h2 id="visitTitle">Not sure where to go?</h2><p>Our head office can point you to the right showroom, workshop or parts team.</p></div>
    <div class="loc-visit-item">${icons.clock}<div><h3>Head office hours</h3><dl><div><dt>Monday–Thursday</dt><dd>08:30–13:30 · 14:00–17:15</dd></div><div><dt>Friday</dt><dd>08:30–13:30</dd></div></dl><p>144 Yiannou Kranidioti Ave., 2235 Latsia, Nicosia</p></div></div>
    <div class="loc-visit-item">${icons.chat}<div><h3>Talk to us</h3><p>Call or email and we’ll connect you with the right team.</p><div class="loc-visit-actions">${button(HEAD_OFFICE.display,`href="tel:${HEAD_OFFICE.phone}"`,'secondary','phone')}${button('Contact us','href="#contact"','secondary','arrow')}</div></div></div></section>`;
  }

  function centreCity(){
    const nav=document.querySelector('.loc-cities'),chip=nav?.querySelector('[aria-current]');
    if(nav&&chip&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=chip.offsetLeft-(nav.clientWidth-chip.offsetWidth)/2;
  }
  function refresh(){
    const root=document.getElementById('locationsPage');if(!root)return;
    const locatorEl=root.querySelector('.loc-locator');
    if(locatorEl)locatorEl.outerHTML=locator();
    centreCity();
  }
  function selectLocation(index){
    state.active=index;
    const root=document.getElementById('locationsPage');if(!root)return;
    root.querySelectorAll('.loc-card').forEach(c=>{const on=Number(c.dataset.locationIndex)===index;c.toggleAttribute('data-active',on);const t=c.querySelector('.loc-map-toggle');if(t){t.setAttribute('aria-pressed',on);t.querySelector('span').textContent=on?'Shown on map':'Show on map';}});
    const map=root.querySelector('#locationMap');if(map)map.innerHTML=mapPanel();
  }

  window.renderUniLocations=(id,city)=>{
    state=routeState(id,city);
    queueMicrotask(centreCity);
    return `<div class="locations-page" id="locationsPage"><div class="loc-wrap">${hero(id)}${locator()}${visit()}</div></div>`;
  };
  window.uniLocationsTest={routeState,groups:()=>groups(),setState:s=>{state={...state,...s};},kind};

  document.addEventListener('click',e=>{
    if(!document.getElementById('locationsPage'))return;
    const type=e.target.closest('[data-location-type]');
    if(type){state.type=type.dataset.locationType;state.active=null;refresh();document.querySelector(`[data-location-type="${state.type}"]`)?.focus();return;}
    const show=e.target.closest('[data-location-show]');
    if(show){selectLocation(Number(show.dataset.locationShow));if(matchMedia('(max-width:900px)').matches)document.getElementById('locationMap')?.scrollIntoView({behavior:'smooth',block:'center'});return;}
    const cardEl=e.target.closest('.loc-card');
    if(cardEl&&!e.target.closest('a,button'))selectLocation(Number(cardEl.dataset.locationIndex));
  });
})();

(() => {
  // Charging guide (#charging, also #charging-faq). Built on the support-page design system.
  // Public charging facts: Unicars EV Charging Network FAQ and charger map pages.
  // Model figures: each model's official Unicars price list (checked 20 November 2026).
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    home:svg('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'),
    plug:svg('<path d="M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0Zm6 9v4"/>'),
    bolt:svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    phone:svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>'),
    check:svg('<path d="m5 12 4 4L19 6"/>'),
    chevron:svg('<path d="m7 10 5 5 5-5"/>'),
    card:svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    app:svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
    clock:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    receipt:svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9 8h6m-6 4h6"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    battery:svg('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4m4-4v4"/>'),
    chat:svg('<path d="M4 5h16v11H9l-5 4Z"/>'),
    document:svg('<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h6"/>'),
    shield:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=p=>(window.uniAsset||(x=>x))(p);
  const link=(label,href,kind='secondary',icon='arrow',extra='')=>`<a class="button ${kind} sp-button" href="${esc(href)}" ${extra}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const scrollButton=(label,target,kind='secondary',icon='arrow')=>`<button type="button" class="button ${kind} sp-button" data-sp-scroll="${target}"><span>${label}</span><span class="action-icon">${icons[icon]}</span></button>`;

  // battery = net capacity range (kWh), ac/dc = maximum charging power (kW) from each price list.
  const MODELS=[
    {id:'volkswagen-id-polo',brand:'Volkswagen',model:'ID. Polo',image:'assets/range/volkswagen-id-polo.webp',battery:[37,52],ac:11,dc:[88,105],source:'https://www.unicars.com/gr/docs/pl/id-polo.pdf'},
    {id:'volkswagen-id-3-neo',brand:'Volkswagen',model:'ID.3 Neo',image:'assets/range/volkswagen-id-3-neo.webp',battery:[50,79],ac:11,dc:[100,183],source:'https://www.unicars.com/gr/docs/pl/id3neo.pdf'},
    {id:'volkswagen-id-4',brand:'Volkswagen',model:'ID.4',image:'assets/range/volkswagen-id-4.webp',battery:[58,77],ac:11,dc:[105,185],source:'https://www.unicars.com/gr/docs/pl/id4.pdf'},
    {id:'volkswagen-id-5',brand:'Volkswagen',model:'ID.5',image:'assets/range/volkswagen-id-5.webp',battery:[52,79],ac:11,dc:[135,185],source:'https://www.unicars.com/gr/docs/pl/id5.pdf'},
    {id:'volkswagen-id-7',brand:'Volkswagen',model:'ID.7',image:'assets/range/volkswagen-id-7.webp',battery:[77,86],ac:11,dc:[175,175],source:'https://www.unicars.com/gr/docs/pl/id7.pdf'},
    {id:'cupra-raval',brand:'CUPRA',model:'Raval',image:'assets/range/cupra-raval.webp',battery:[37,52],ac:11,dc:[90,105],source:'https://www.unicars.com/gr/docs/pl/raval.pdf'},
    {id:'cupra-born',brand:'CUPRA',model:'Born',image:'assets/range/cupra-born.webp',battery:[59,79],ac:11,dc:[165,185],source:'https://www.unicars.com/gr/docs/pl/cupra_born.pdf'},
    {id:'cupra-tavascan',brand:'CUPRA',model:'Tavascan',image:'assets/range/cupra-tavascan.webp',battery:[77,77],ac:11,dc:[135,135],source:'https://www.unicars.com/gr/docs/pl/tavascan.pdf'},
    {id:'audi-e-tron-gt',brand:'Audi',model:'e-tron GT',image:'assets/range/audi-e-tron-gt.webp',battery:[97,97],ac:22,dc:[320,320],source:'https://www.unicars.com/gr/docs/pl/etrongt.pdf'}
  ];
  const span=([a,b],unit)=>a===b?`${a} ${unit}`:`${a}–${b} ${unit}`;
  const half=n=>Math.round(n*2)/2;
  // Theoretical 0–100% time at the car's maximum AC power: battery ÷ power, rounded to the half hour.
  const fullAc=m=>{const lo=half(m.battery[0]/m.ac),hi=half(m.battery[1]/m.ac);return lo===hi?`${lo} h`:`${lo}–${hi} h`;};
  let selected=MODELS[1].id;

  const SOURCES=['https://www.unicars.com/en/unicars-ev-charging-faq.php','https://www.unicars.com/en/chargermap.php'];

  function picker(){
    const m=MODELS.find(x=>x.id===selected)||MODELS[0];
    return `<div class="cg-picker-models" role="radiogroup" aria-label="Choose a model">${MODELS.map(x=>`<button type="button" role="radio" class="cg-model" data-cg-model="${x.id}" aria-checked="${x.id===m.id}"><small>${esc(x.brand)}</small><span>${esc(x.model)}</span></button>`).join('')}</div>
    <div class="cg-picker-result" aria-live="polite"><div class="cg-picker-car"><img src="${esc(asset(m.image))}" alt="${esc(m.brand+' '+m.model)}" loading="lazy"><p><small>${esc(m.brand)}</small><strong>${esc(m.model)}</strong></p></div>
      <dl class="cg-specs"><div><dt>${icons.battery}Battery (net)</dt><dd>${span(m.battery,'kWh')}</dd></div><div><dt>${icons.home}Max AC charging</dt><dd>${m.ac} kW</dd></div><div><dt>${icons.bolt}Max DC fast charging</dt><dd>${m.dc[0]===m.dc[1]?'':'up to '}${m.dc[1]} kW</dd></div><div class="cg-spec-wide"><dt>${icons.clock}Full charge at max AC power</dt><dd>≈ ${fullAc(m)}</dd></div></dl>
      <p class="cg-picker-note">Figures vary by battery and version. Charge time is an estimate (battery ÷ AC power) from empty to full; real times depend on the charger, the battery’s charge level and temperature. <a href="${m.source}" target="_blank" rel="noopener">Open the ${esc(m.model)} price list</a> · <a href="#range-${m.id}">View the model</a></p></div>`;
  }

  function render(){
    const ways=[
      ['home','At home','Overnight, on your own supply','Plug into a wallbox at home and start each day with a full battery. Your car’s onboard charger sets the top AC speed: 11 kW on most of our electric models.','Up to 11 kW','on most models'],
      ['plug','Public AC','While you shop, stay or dine','AC chargers up to 22 kW at shopping centres, hotels and marinas. Many cars add around 100–130 km of range in about an hour.','100–130 km','in about an hour'],
      ['bolt','DC fast charging','When you’re on the move','DC fast chargers from 25 kW. Many cars add around 150–200 km of range in about 30 minutes.','150–200 km','in about 30 minutes']
    ];
    const steps=[
      ['Park & plug in','Park in the marked EV space and apply the parking brake. Use the attached cable, or your own Type 2 cable if the charger only has a socket.'],
      ['Start charging','Tap “Start Charging” in the pcharge app, scan the QR code on the charger, or tap an RFID access card where the site issues one.'],
      ['Charge unattended','Lock the car once charging has started. The app shows progress and tells you when it’s done.'],
      ['Stop & move on','Stop in the app or with the same RFID card. Confirm the session has ended before unplugging, then free the space for the next driver.']
    ];
    const faqs=[
      ['Do I need an account?','At many locations you use the pcharge app: register with your email and add a card or mobile payment method. Some sites also let you charge by scanning a QR code or with an RFID card issued by the site, such as hotel reception.'],
      ['How much does charging cost?','Each site owner sets its own prices, usually per kWh with different AC and DC rates, plus any parking fees. You see the price before you start, on the charger screen, in the app or after scanning the QR code. Some locations offer free charging, clearly shown beforehand.'],
      ['How can I pay?','Depending on the location: a credit or debit card linked in the app or used after scanning the QR code, and Apple Pay or Google Pay where supported. The app keeps receipts you can view, download or email.'],
      ['Which connectors do I need?','Type 2 for AC charging and CCS for DC fast charging. DC fast chargers always have a cable attached; some AC chargers need your own Type 2 cable.'],
      ['Can I reserve a charger, and is there a time limit?','Chargers can’t be reserved; they’re first come, first served. There’s no time limit while your car is actively charging, but please move it once charging ends. Some malls and hotels have their own parking rules or overstay fees.'],
      ['Why is my car charging slower than expected?','A high battery charge level, your car’s own limits, the charger type (AC is slower) or a very hot or cold battery can all reduce the charging speed.'],
      ['What if a charger isn’t working?','Check the car is parked and fully plugged in, follow the on-screen messages and try restarting through the app or the charger. If that doesn’t help, call pcharge Technical Support on 70 071 071, use the support details on the charger, or ask reception at hotel and venue sites.']
    ];
    return `<div class="support-page charging-guide" id="supportPage" data-support="charging"><div class="sp-wrap">
      <nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#electric-hub">Electric</a><span aria-hidden="true">/</span><span aria-current="page">Charging guide</span></nav>
      <section class="sp-hero" aria-labelledby="spTitle"><div class="sp-hero-copy"><p class="sp-eyebrow">Charging guide</p><h1 id="spTitle">Charging,<br>made simple.</h1><p class="sp-description">At home overnight, at a hotel or mall while you’re out, or fast at our DC hubs. Here’s how each works, how fast your car can charge and how to use the Unicars network.</p><div class="sp-actions">${link('Find a charger','#chargers','primary','pin')}${scrollButton('How fast can my car charge?','cgModels','secondary','bolt')}</div><p class="sp-hero-note">Public chargers are first come, first served, and most are open 24/7.</p></div>
        <figure class="sp-hero-photo"><div><img src="${esc(asset('assets/ev.jpg'))}" alt="Volkswagen ID.3 Neo charging outside a family home" style="object-position:center 62%" fetchpriority="high"></div><figcaption><span>Charging at home</span><strong>Plug in overnight. Wake up ready.</strong></figcaption></figure></section>

      <section class="cg-ways" aria-label="Ways to charge">${ways.map(([i,t,sub,d,big,small])=>`<article class="cg-way"><span class="cg-way-icon">${icons[i]}</span><p class="cg-way-sub">${sub}</p><h2>${t}</h2><p>${d}</p><div class="cg-way-figure"><strong>${big}</strong><span>${small}</span></div></article>`).join('')}</section>
      <p class="cg-caveat">Actual charging times and range depend on the vehicle, battery size, current charge level and conditions.</p>

      <section class="sp-block cg-models" aria-labelledby="cgModels"><div class="sp-section-heading"><h2 id="cgModels">How fast can your car charge?</h2><p>Choose a model to see its battery and maximum charging power, as published in its price list.</p></div><div class="cg-picker" id="cgPicker">${picker()}</div></section>

      <section class="sp-dark" data-nav-tone="dark" aria-labelledby="cgNetwork"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">The Unicars charging network</p><h2 id="cgNetwork">Charge across Cyprus.</h2><p>The largest privately owned, publicly accessible EV charging network in Cyprus, at hotels, malls and marinas from Paphos to Ayia Napa, with more charging points planned.</p><div class="cg-dark-actions">${link('Find a charger','#chargers','primary','pin')}</div></div>
        <div class="cg-hubs"><p class="cg-hubs-title">${icons.bolt}DC fast-charging hubs in Nicosia</p>
          <article><h3>Unicars Sales Hub</h3><address>9 Megaron Street, 2032 Strovolos</address><p class="cg-open"><span class="cg-dot"></span>Open 24/7</p></article>
          <article><h3>Unicars After-Sales Hub</h3><address>144 Yiannou Kranidioti Ave., 2235 Latsia</address><p class="cg-open"><span class="cg-dot"></span>Mon–Fri 06:00–22:00 · Sun 16:00–21:00</p></article>
          <p class="cg-hubs-note">Both hubs are public and open to any compatible vehicle.</p></div></section>

      <section class="sp-block" aria-labelledby="cgHow"><div class="sp-section-heading"><h2 id="cgHow">Using a public charger</h2><p>Four steps, whichever way you start the session.</p></div><ol class="cg-steps">${steps.map(([t,d],i)=>`<li><span>${String(i+1).padStart(2,'0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
        <div class="cg-access">${[['app','pcharge app','Find chargers, start and stop sessions, and see your history.'],['card','QR code or RFID card','At some sites, charge without an account.'],['receipt','Clear pricing','The price appears before you start, with receipts in the app.']].map(([i,t,d])=>`<div>${icons[i]}<div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></section>

      <section class="sp-panel" aria-labelledby="cgHome"><div class="sp-panel-copy"><p class="sp-eyebrow">Charging at home</p><h2 id="cgHome">Make your driveway the fastest stop.</h2><p>Most charging happens where your car sleeps. A home wallbox charges with AC, so the speed is set by whichever is lower: the wallbox, your home’s electricity supply or your car’s onboard charger.</p><ul class="sp-facilities"><li>${icons.check}<span>Most of our electric models accept up to 11 kW AC</span></li><li>${icons.check}<span>Home charging uses the same Type 2 connector as public AC chargers</span></li><li>${icons.check}<span>Have a qualified electrician check your supply before installing a wallbox</span></li><li>${icons.check}<span>Top up on the public network when you’re away from home</span></li></ul><div class="sp-panel-actions"><button type="button" class="button primary sp-button" data-action="general"><span>Ask about home charging</span><span class="action-icon">${icons.chat}</span></button>${link('Explore electric cars','#electric','secondary','car')}</div></div>
        <div class="sp-panel-side"><div class="cg-compare"><h3>Where your charge comes from</h3>${[['At home','AC wallbox','Up to your car’s AC limit, 11 kW on most models'],['Public AC','Up to 22 kW','Many cars add 100–130 km in about an hour'],['DC fast','25 kW and above','Many cars add 150–200 km in about 30 minutes']].map(([t,p,r])=>`<div class="cg-bar"><div><strong>${t}</strong><span>${p}</span></div><small>${r}</small></div>`).join('')}<p>Your car and the charger set the real speed.</p></div></div></section>

      <section class="sp-faqs" id="cgFaq" aria-labelledby="spFaqTitle"><div class="sp-faq-intro"><h2 id="spFaqTitle">Charging network FAQs</h2><p>Everything you need for the Unicars network.</p><div class="cg-support">${icons.phone}<div><span>pcharge Technical Support</span><a href="tel:+35770071071">70 071 071</a></div></div></div><div class="sp-faq-list">${faqs.map(([q,a],i)=>`<details${i===0?' open':''}><summary>${q}<span>${icons.chevron}</span></summary><p>${a}</p></details>`).join('')}</div></section>

      <section class="sp-related" aria-labelledby="spRelatedTitle"><h2 id="spRelatedTitle">Keep exploring electric</h2><div class="sp-related-grid cg-related">${[['chargers','Find a charger','Search stations across Cyprus','pin'],['electric','Electric cars','Every electric model we sell','bolt'],['test-drive','Book a test drive','Try electric for yourself','car'],['service','Service information','EV servicing at the After-Sales Hub','shield']].map(([r,t,d,i])=>`<a href="#${r}" class="sp-related-card">${icons[i]}<span><strong>${t}</strong><small>${d}</small></span>${icons.arrow}</a>`).join('')}</div></section>
      <p class="sp-source">Public charging information as published by Unicars, checked 9 December 2026; model figures from each model’s Unicars price list. Prices and fees are set by each charging site. Sources: ${SOURCES.map(u=>`<a href="${u}" target="_blank" rel="noopener">${u.replace('https://www.','')}</a>`).join(', ')}.</p>
    </div></div>`;
  }

  window.renderUniCharging=(route='charging')=>{
    selected=MODELS[1].id;
    if(route==='charging-faq')queueMicrotask(()=>document.getElementById('cgFaq')?.scrollIntoView({block:'start'}));
    return render();
  };
  window.uniChargingModels=MODELS;
  window.uniChargingFullAc=fullAc;

  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-cg-model]');
    if(!b)return;
    selected=b.dataset.cgModel;
    const root=document.getElementById('cgPicker');
    if(root){root.innerHTML=picker();root.querySelector(`[data-cg-model="${selected}"]`)?.focus();}
  });
  document.addEventListener('keydown',e=>{
    const b=e.target.closest?.('[data-cg-model]');
    if(!b||!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const i=MODELS.findIndex(m=>m.id===b.dataset.cgModel),step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
    selected=MODELS[(i+step+MODELS.length)%MODELS.length].id;
    const root=document.getElementById('cgPicker');
    if(root){root.innerHTML=picker();root.querySelector(`[data-cg-model="${selected}"]`)?.focus();}
  });
})();

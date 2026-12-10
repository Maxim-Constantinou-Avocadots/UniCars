(() => {
  // Electric vehicle guides (#electric-guides). A reading hub built on the support-page design system.
  // Every guide card links to a page on this site; facts repeat what those pages publish from Unicars sources.
  // Drive-type model counts come live from data/vehicle-library.json (the same catalogue as the model pages).
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    bolt:svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    plug:svg('<path d="M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0Zm6 9v4"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    chat:svg('<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9h8m-8 3h5"/>'),
    calendar:svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    leaf:svg('<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15Z"/><path d="M5 19 13 11"/>'),
    shield:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
    wrench:svg('<path d="M14 6a5 5 0 0 0-6 6l-5 5 4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4Z"/>'),
    help:svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'),
    check:svg('<path d="m5 12 5 5L20 7"/>'),
    dash:svg('<path d="M7 12h10"/>'),
    book:svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5m4 1h7"/>'),
    wheel:svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7m-7.8 6.5 6-3.5m11.6 3.5-6-3.5"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=p=>(window.uniAsset||(x=>x))(p);
  const link=(label,href,kind='secondary',icon='arrow')=>`<a class="button ${kind} sp-button" href="${esc(href)}"><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;

  const TOPICS=[['all','All guides'],['charging','Charging'],['ownership','Ownership'],['choosing','Choosing a car']];

  // [topic, icon, title, summary, inside (3 points), format label, route]
  const GUIDES=[
    ['ownership','calendar','Living with an electric car','Plan a typical week with your car and see how often you’d charge, using each model’s official range.',['A week planner for 16 electric models','WLTP range across the line-up','Battery warranty and servicing'],'Interactive planner','ev-ownership'],
    ['charging','plug','Charging guide','How charging works at home, on public AC chargers and at DC fast chargers, and how fast your car can charge.',['Home, public AC and DC fast charging','Charging speed by model','Setting up charging at home'],'Model picker','charging'],
    ['charging','help','Charging network FAQs','Straight answers on using the Unicars charging network, from paying to plugging in.',['Accounts, prices and payment','Connectors you’ll need','Reservations and time limits'],'7 answers','charging-faq'],
    ['charging','pin','Find a charger','Locate Unicars chargers across Cyprus, including the two DC fast-charging hubs in Nicosia.',['Every Unicars charging location','DC fast-charging hubs','Directions to each charger'],'Charger map','chargers'],
    ['choosing','bolt','Choosing an electric car','Compare every electric model we sell, with starting prices and the original price lists.',['<span data-evg-count="electric">All</span> electric models','Filter by body style and price','Original price lists to download'],'Model library','electric'],
    ['choosing','leaf','Hybrid and plug-in hybrid cars','Mild, full and plug-in hybrid models across our brands, if you’re not ready to go fully electric.',['<span data-evg-count="hybrid">All</span> hybrid models','Narrow down by hybrid type','Original price lists to download'],'Model library','hybrid'],
    ['ownership','shield','Battery and warranty','What’s covered, and for how long, on your car and its high-voltage battery.',['8 years or 160,000 km on the high-voltage battery*','5-year factory warranty','Warranty booklets'],'Warranty','warranty'],
    ['ownership','wrench','Servicing an electric car','Where your electric car is looked after, and who to call if you need help on the road.',['Dedicated EV servicing area','Battery Repair Centre in Latsia','24-hour roadside assistance'],'Service','service']
  ];

  // Drive types: general definitions; counts are filled from the catalogue.
  const DRIVES=[
    {key:'electric',name:'Electric',line:'Runs on its battery alone.',plug:true,ev:'Always',engine:'None',example:'volkswagen-id-7',exampleName:'Volkswagen ID.7',route:'electric',cta:'Explore electric cars'},
    {key:'plug_in_hybrid',name:'Plug-in hybrid',line:'A battery you plug in, with a petrol engine for longer trips.',plug:true,ev:'Short trips',engine:'Petrol',example:'cupra-formentor',exampleName:'CUPRA Formentor',route:'hybrid',cta:'Explore hybrid cars'},
    {key:'full_hybrid',name:'Full hybrid',line:'Charges itself as you drive and brake.',plug:false,ev:'Short distances',engine:'Petrol',example:'volkswagen-golf',exampleName:'Volkswagen Golf',route:'hybrid',cta:'Explore hybrid cars'},
    {key:'mild_hybrid',name:'Mild hybrid',line:'A small electric system that helps the engine.',plug:false,ev:'No',engine:'Petrol or diesel',example:'volkswagen-t-roc',exampleName:'Volkswagen T-Roc',route:'hybrid',cta:'Explore hybrid cars'}
  ];

  const TERMS=[
    ['kWh','Kilowatt-hour','How much energy a battery holds, like the size of a fuel tank.'],
    ['kW','Kilowatt','How fast energy flows when charging. Battery size ÷ charging power gives a rough charging time.'],
    ['AC','Alternating current','Charging at home and at public AC chargers. Your car’s onboard charger sets the top speed: 11 kW on most of our electric models.'],
    ['DC','Direct current','Fast charging that goes straight to the battery, at the DC hubs and fast chargers on the network.'],
    ['WLTP','Official test cycle','The standardised test behind published range and consumption. Real-world figures vary with speed, temperature and load.'],
    ['kWh/100 km','Energy consumption','The electric equivalent of litres per 100 km: lower means more efficient.'],
    ['Type 2','AC connector','The plug for AC charging. Some public AC chargers need your own Type 2 cable.'],
    ['CCS','DC connector','The plug for DC fast charging. DC chargers always have a cable attached.']
  ];

  const counts={};let loading=null;
  function load(){
    loading=loading||fetch('data/vehicle-library.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(d=>{
      const models=Array.isArray(d)?d:(d.models||[]);
      const has=(m,k)=>(m.powertrains||[m.powertrain]).includes(k);
      DRIVES.forEach(x=>counts[x.key]=models.filter(m=>has(m,x.key)).length);
      counts.electric=models.filter(m=>has(m,'electric')).length;
      counts.hybrid=models.filter(m=>['mild_hybrid','full_hybrid','plug_in_hybrid'].some(k=>has(m,k))).length;
      paint();
    }).catch(()=>{loading=null;});
    return loading;
  }
  function paint(){
    document.querySelectorAll('[data-evg-count]').forEach(el=>{const n=counts[el.dataset.evgCount];if(n)el.textContent=n;});
    document.querySelectorAll('[data-evg-models]').forEach(el=>{const n=counts[el.dataset.evgModels];if(n)el.textContent=`${n} model${n===1?'':'s'}`;});
  }

  let topic='all';
  const visible=g=>topic==='all'||g[0]===topic;

  function card(g,i){
    const [t,icon,title,summary,inside,format,route]=g;
    return `<li class="evg-card" data-evg-topic="${t}"${visible(g)?'':' hidden'}><a href="#${route}"><div class="evg-card-top"><span class="evg-card-icon">${icons[icon]}</span><span class="evg-format">${format}</span></div>
      <p class="evg-tag">${esc(TOPICS.find(x=>x[0]===t)[1])}</p><h3>${title}</h3><p class="evg-summary">${summary}</p>
      <ul class="evg-inside">${inside.map(x=>`<li>${icons.check}<span>${x}</span></li>`).join('')}</ul>
      <span class="evg-read">Open the guide${icons.arrow}</span></a></li>`;
  }

  function chips(){
    return `<div class="evg-chips" role="group" aria-label="Filter guides by topic">${TOPICS.map(([k,l])=>{const n=k==='all'?GUIDES.length:GUIDES.filter(g=>g[0]===k).length;return `<button type="button" data-evg-topic-btn="${k}" aria-pressed="${k===topic}">${l}<span>${n}</span></button>`;}).join('')}</div>`;
  }

  function drives(){
    const yes=`<span class="evg-yes">${icons.check}Yes</span>`,no=`<span class="evg-no">${icons.dash}No</span>`;
    return `<div class="evg-drives">${DRIVES.map(x=>`<article class="evg-drive evg-drive-${x.key}">
        <div class="evg-drive-image"><img src="${esc(asset(`assets/range/${x.example}.webp`))}" alt="" loading="lazy"><small>Shown: ${esc(x.exampleName)}</small><span class="evg-drive-count" data-evg-models="${x.key}">Models</span></div>
        <h3>${x.name}</h3><p>${x.line}</p>
        <dl><div><dt>Plug in to charge</dt><dd>${x.plug?yes:no}</dd></div><div><dt>Electric-only driving</dt><dd>${x.ev==='No'?no:x.ev==='Always'?`<span class="evg-yes">${icons.check}Always</span>`:`<span class="evg-some">${x.ev}</span>`}</dd></div><div><dt>Engine</dt><dd>${x.engine}</dd></div></dl>
        <a href="#${x.route}">${x.cta}${icons.arrow}</a></article>`).join('')}</div>`;
  }

  function render(){
    return `<div class="support-page electric-guides" id="evGuides" data-support="electric-guides"><div class="sp-wrap">
      <nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#electric-hub">Electric</a><span aria-hidden="true">/</span><span aria-current="page">Guides</span></nav>
      <section class="sp-hero" aria-labelledby="spTitle"><div class="sp-hero-copy"><p class="sp-eyebrow">Electric vehicle guides</p><h1 id="spTitle">Electric,<br>explained.</h1><p class="sp-description">Clear answers on range, charging and ownership, and help choosing the right electric drive. Every guide draws on our price lists and the Unicars charging network.</p><div class="sp-actions"><button type="button" class="button primary sp-button" data-sp-scroll="evgLibraryTitle"><span>Browse the guides</span><span class="action-icon">${icons.book}</span></button>${link('Find a charger','#chargers','secondary','pin')}</div><p class="sp-hero-note">${GUIDES.length} guides, ${DRIVES.length} drive types and the terms you’ll see on charger screens and price lists.</p></div>
        <a class="evg-feature" href="#ev-ownership" aria-labelledby="evgFeatureTitle"><p class="evg-feature-label">${icons.bolt}Featured guide</p><h2 id="evgFeatureTitle">Will an electric car fit your week?</h2><p>Choose a car, tell us how far you drive and see how often you’d charge.</p><div class="evg-feature-stage" aria-hidden="true"><img src="${esc(asset('assets/range/volkswagen-id-3-neo.webp'))}" alt="" fetchpriority="high"><small>Volkswagen ID.3 Neo</small></div><span class="evg-feature-cta">Open the planner<span>${icons.arrow}</span></span></a></section>

      <section class="sp-block evg-library" aria-labelledby="evgLibraryTitle"><div class="evg-library-head"><div class="sp-section-heading"><h2 id="evgLibraryTitle">Find your guide</h2><p>Start with a topic, or browse everything.</p></div>${chips()}</div>
        <ul class="evg-grid" id="evgGrid">${GUIDES.map(card).join('')}</ul>
        <p class="evg-footnote">*As listed for Volkswagen, Škoda and CUPRA electric models.</p></section>

      <section class="sp-block evg-types" aria-labelledby="evgTypesTitle"><div class="sp-section-heading"><h2 id="evgTypesTitle">Electric, hybrid or plug-in?</h2><p>Four ways a car can use electricity, and how they differ day to day.</p></div>${drives()}</section>

      <section class="sp-block evg-terms" aria-labelledby="evgTermsTitle"><div class="sp-section-heading"><h2 id="evgTermsTitle">Words you’ll see</h2><p>The terms on charger screens, in apps and in our price lists.</p></div>
        <dl class="evg-term-grid">${TERMS.map(([t,full,d])=>`<div><dt><strong>${t}</strong><small>${full}</small></dt><dd>${d}</dd></div>`).join('')}</dl></section>

      <section class="sp-dark evg-help" data-nav-tone="dark" aria-labelledby="evgHelpTitle"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">Still deciding?</p><h2 id="evgHelpTitle">Ask us, or try one for yourself.</h2><p>Our team can help with charging at home, choosing between electric and hybrid, or anything these guides don’t cover.</p></div>
        <div class="evg-help-actions"><button type="button" class="evg-help-card" data-action="general"><span>${icons.chat}</span><div><h3>Ask a question</h3><p>Send our team a message through the contact form.</p></div>${icons.arrow}</button><a class="evg-help-card" href="#test-drive"><span>${icons.wheel}</span><div><h3>Request a test drive</h3><p>Request a drive in an electric or hybrid model.</p></div>${icons.arrow}</a></div></section>

      <p class="sp-source">Guide summaries repeat what each linked page publishes from Unicars price lists, the Unicars EV Charging Network FAQ, the charger map and the Unicars warranty and service pages. Model counts come from the published model range. Drive-type descriptions are general; equipment and electric range vary by model and version.</p>
    </div></div>`;
  }

  function filter(k){
    topic=k;
    document.querySelectorAll('[data-evg-topic-btn]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.evgTopicBtn===k));
    document.querySelectorAll('#evgGrid>[data-evg-topic]').forEach(c=>{c.hidden=!(k==='all'||c.dataset.evgTopic===k);});
  }

  window.renderUniElectricGuides=()=>{queueMicrotask(()=>{if(Object.keys(counts).length)paint();else load();});return render();};
  window.uniElectricGuides={GUIDES,DRIVES,TERMS,counts};

  document.addEventListener('click',e=>{
    if(!document.getElementById('evGuides'))return;
    const b=e.target.closest('[data-evg-topic-btn]');if(b)filter(b.dataset.evgTopicBtn);
  });
})();

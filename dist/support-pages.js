(() => {
  // Service information, Genuine parts, Warranty information and Recall campaigns.
  // Facts come from Unicars' published after-sales pages (see SOURCES); checked 9 December 2026.
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    external:svg('<path d="M14 4h6v6m0-6-9 9M18 14v6H4V6h6"/>'),
    download:svg('<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>'),
    phone:svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>'),
    wrench:svg('<path d="M14 6a5 5 0 0 0-6 6l-5 5 4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4Z"/>'),
    shield:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
    badge:svg('<circle cx="12" cy="9" r="6"/><path d="m9 14-2 7 5-3 5 3-2-7"/>'),
    chip:svg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>'),
    people:svg('<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3 2.8 3 6"/>'),
    clock:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    tyre:svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5m0 7V21M3 12h5.5m7 0H21"/>'),
    align:svg('<path d="M4 12h16M7 8l-3 4 3 4m10-8 3 4-3 4"/>'),
    air:svg('<path d="M3 9h12a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>'),
    sparkle:svg('<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>'),
    gauge:svg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 13 4-4"/>'),
    road:svg('<path d="M8 3 4 21m12-18 4 18M12 4v3m0 4v3m0 4v3"/>'),
    key:svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-4 4 3 3"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    book:svg('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
    box:svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
    search:svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'),
    document:svg('<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h6"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    check:svg('<path d="m5 12 4 4L19 6"/>'),
    chevron:svg('<path d="m7 10 5 5 5-5"/>'),
    battery:svg('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4m4-4v4"/>'),
    alert:svg('<path d="M12 3 2 20h20Z"/><path d="M12 10v4m0 3v.5"/>'),
    chat:svg('<path d="M4 5h16v11H9l-5 4Z"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=p=>(window.uniAsset||(x=>x))(p);
  const link=(label,href,kind='secondary',icon='arrow',extra='')=>`<a class="button ${kind} sp-button" href="${esc(href)}" ${extra}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const external=(label,href,kind='secondary',icon='external')=>link(label,href,kind,icon,'target="_blank" rel="noopener"');
  const request=(label,type,kind='primary',icon='arrow')=>`<button type="button" class="button ${kind} sp-button" data-action="${type}"><span>${label}</span><span class="action-icon">${icons[icon]}</span></button>`;

  const HUB={name:'Unicars After-Sales Hub',address:'144 Yiannou Kranidioti Ave.',locality:'2235 Latsia, Nicosia',phone:'+35722204222',display:'+357 22 204 222'};
  const WORKSHOP_HOURS=[['Monday–Thursday',['07:30–13:00','13:30–16:15']],['Friday',['07:30–13:45']]];
  const SOURCES={
    service:['https://www.unicars.com/en/sinergeia.php','https://www.unicars.com/en/onehub.php'],
    parts:['https://www.unicars.com/en/spareparts.php','https://www.unicars.com/en/onehub.php'],
    warranty:['https://www.unicars.com/en/5yw.php','https://www.unicars.com/en/warranty-booklets.php','https://www.unicars.com/en/sinergeia.php'],
    recalls:['https://www.unicars.com/en/recallcampaigns.php','https://www.unicars.com/en/sinergeia.php']
  };
  const RELATED=[
    ['service','Service information','Maintenance, inspections & care','wrench'],
    ['bodywork','Body & paint repairs','Specialist care for your bodywork','sparkle'],
    ['parts','Genuine parts','Parts for your vehicle','box'],
    ['warranty','Warranty information','Five-year factory warranty','shield'],
    ['recalls','Recall campaigns','Check your car by VIN','search'],
    ['care','Care plans','Plan your ongoing maintenance','book']
  ];

  /* ---------- shared building blocks ---------- */
  const crumb=title=>`<nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#owners">Support</a><span aria-hidden="true">/</span><span aria-current="page">${title}</span></nav>`;
  const hero=({crumbTitle,eyebrow,title,description,actions,note,visual})=>`${crumb(crumbTitle)}<section class="sp-hero" aria-labelledby="spTitle"><div class="sp-hero-copy"><p class="sp-eyebrow">${eyebrow}</p><h1 id="spTitle">${title}</h1><p class="sp-description">${description}</p><div class="sp-actions">${actions}</div>${note?`<p class="sp-hero-note">${note}</p>`:''}</div>${visual}</section>`;
  const photo=(src,alt,label,strong,position='center')=>`<figure class="sp-hero-photo"><div><img src="${esc(asset(src))}" alt="${esc(alt)}" style="object-position:${position}" fetchpriority="high"></div><figcaption><span>${label}</span><strong>${strong}</strong></figcaption></figure>`;
  const assurances=items=>`<section class="sp-assurances" aria-label="At a glance">${items.map(([icon,title,text])=>`<div>${icons[icon]}<div><h2>${title}</h2><p>${text}</p></div></div>`).join('')}</section>`;
  const heading=(title,text,id='')=>`<div class="sp-section-heading"${id?` id="${id}"`:''}><h2>${title}</h2>${text?`<p>${text}</p>`:''}</div>`;
  const hours=(title,rows,note='')=>`<div class="sp-hours"><h3>${title}</h3><dl>${rows.map(([d,t])=>`<div><dt>${d}</dt><dd>${t.map(x=>`<span>${x}</span>`).join('')}</dd></div>`).join('')}</dl>${note?`<p>${note}</p>`:''}</div>`;
  const faqs=(title,text,items,action)=>`<section class="sp-faqs" aria-labelledby="spFaqTitle"><div class="sp-faq-intro"><h2 id="spFaqTitle">${title}</h2><p>${text}</p>${action||''}</div><div class="sp-faq-list">${items.map(([q,a],i)=>`<details${i===0?' open':''}><summary>${q}<span>${icons.chevron}</span></summary><p>${a}</p></details>`).join('')}</div></section>`;
  const related=current=>`<section class="sp-related" aria-labelledby="spRelatedTitle"><h2 id="spRelatedTitle">More support for your car</h2><div class="sp-related-grid">${RELATED.filter(([r])=>r!==current).map(([r,t,d,i])=>`<a href="#${r}" class="sp-related-card">${icons[i]}<span><strong>${t}</strong><small>${d}</small></span>${icons.arrow}</a>`).join('')}</div></section>`;
  const source=(key,text)=>`<p class="sp-source">${text} Sources: ${SOURCES[key].map(u=>`<a href="${u}" target="_blank" rel="noopener">${u.replace('https://www.','')}</a>`).join(', ')}.</p>`;
  const page=(key,body)=>`<div class="support-page" id="supportPage" data-support="${key}"><div class="sp-wrap">${body}</div></div>`;

  /* ---------- Service information ---------- */
  function service(){
    const services=[
      ['wrench','Scheduled maintenance','Servicing to the manufacturer’s standards, with lubricants to the manufacturer’s specifications and genuine parts.'],
      ['clock','Express Service','No appointment needed for work that takes up to 60 minutes: oil change, battery, exhaust and brake checks, lights, wipers, visual checks and tyre service.'],
      ['tyre','Tyres','Pressure, tread depth, manufacture date and sidewall checks. Replacement tyres are available in several brands and types; ask for a quote.'],
      ['align','Alignment & balancing','Four-wheel alignment of wheels and suspension, finished with a road test. Wheel balancing with counterweights on the rim.'],
      ['air','Air conditioning','An annual inspection with ultrasonic cleaning, a new pollen filter, a coolant gas top-up and a full system check.'],
      ['sparkle','Cleaning & valeting','Interior and exterior cleaning, plus Teflon and Nano-Lack protection that comes with a written warranty.']
    ];
    const roadside=['Roadside help','Wheel change','Unlocking if keys are lost','Fuel supply','Battery jump-start','Towing to a Unicars workshop, with €150,000 towing insurance','Recovery from mud or sand'];
    const facilities=['Reception for customers of every brand','Modern workshop','EV servicing area and Battery Repair Centre','Electric car charging points','Express Service bays','Wheel alignment','Body & Paint shop','Central parts warehouse and sales point','Security-guarded pick-up and drop-off'];
    return page('service',`${hero({crumbTitle:'Service information',eyebrow:'Service information',title:'Serviced the way<br>it was built.',
      description:'Maintenance to manufacturer standards for Volkswagen, Audi, SEAT, CUPRA and Škoda, with genuine parts and a two-year guarantee on all work.',
      actions:request('Request a service appointment','service','primary','wrench')+link('Find a service centre','#centres','secondary','pin'),
      note:'Your request goes to the service team, who will contact you to confirm a time.',
      visual:photo('assets/support.webp','Škoda Fabia parked beside a modern building','Every service includes','A check for open manufacturer recalls.','center 60%')})}
    ${assurances([['badge','ISO 9001:2015 certified','A certified quality management system across our workshops.'],['shield','Two-year guarantee','On all workshop work and on the genuine parts we fit.'],['chip','Connected diagnostics','Advanced diagnostic software connected to the manufacturer.'],['people','Trained specialists','Qualified, certified technicians using the manufacturers’ special tools.']])}
    <section class="sp-block" aria-labelledby="spServices">${heading('<span id="spServices">Workshop services</span>','Everything your car needs, from its scheduled service to the finishing touches.')}<div class="sp-card-grid">${services.map(([i,t,d])=>`<article class="sp-card"><span class="sp-card-icon">${icons[i]}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div><p class="sp-inline-note">${icons.check}<span>MOT testing is arranged through our partner associates.</span></p></section>
    <section class="sp-dark" data-nav-tone="dark" aria-labelledby="spRoadside"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">24-hour roadside assistance</p><h2 id="spRoadside">Help, day and night.</h2><p>Free throughout your car’s warranty, then renewable with an annual subscription.</p><a class="sp-dark-phone" href="tel:+35777771111">${icons.phone}<span><small>Call roadside assistance</small><strong>77 771 111</strong></span></a></div><ul class="sp-check-list">${roadside.map(r=>`<li>${icons.check}<span>${r}</span></li>`).join('')}</ul></section>
    <section class="sp-block" aria-labelledby="spConvenience">${heading('<span id="spConvenience">Around your service</span>','')}<div class="sp-trio">
      <div><span class="sp-card-icon">${icons.key}</span><h3>24-hour drop-off</h3><p>Park in the yard, put your keys and instructions in the envelope provided and leave it in the 24-hour reception box.</p></div>
      <div><span class="sp-card-icon">${icons.car}</span><h3>Pick-up, delivery & rental</h3><p>Paid pick-up and delivery, priced by area and booked with your appointment. Rental cars are available at preferential rates while your car is with us.</p></div>
      <div><span class="sp-card-icon">${icons.book}</span><h3>Your service book</h3><p>Every job is recorded in your service book, a complete history that supports your car’s resale value.</p></div>
    </div></section>
    <section class="sp-panel" aria-labelledby="spHub"><div class="sp-panel-copy"><p class="sp-eyebrow">After-Sales Hub · Latsia</p><h2 id="spHub">The largest After-Sales Hub in Cyprus.</h2><p>Fully operational since 19 October 2020 and serving Volkswagen, Audi, SEAT, CUPRA, Škoda and Lamborghini customers.</p><ul class="sp-facilities">${facilities.map(f=>`<li>${icons.check}<span>${f}</span></li>`).join('')}</ul><div class="sp-contact">${icons.pin}<div><h3>${HUB.name}</h3><address>${HUB.address}<br>${HUB.locality}</address></div></div><div class="sp-panel-actions">${link(HUB.display,'tel:'+HUB.phone,'primary','phone')}${link('All service centres','#centres','secondary','pin')}</div></div>
      <div class="sp-panel-side">${hours('Service & Body & Paint hours',WORKSHOP_HOURS,'Winter opening hours as published by Unicars.')}${hours('Pick-up & drop-off with security',[['Nicosia · Mon–Thu',['06:00–09:00','16:00–22:00']],['Nicosia · Friday',['06:00–09:00','13:00–22:00']],['Limassol · Mon–Thu',['16:00–20:00']],['Limassol · Friday',['13:00–20:00']],['Sunday · both hubs',['16:00–20:00']]])}</div></section>
    ${faqs('Service questions','Quick answers before you book.',[
      ['Do I need an appointment?','Not for Express Service work that takes up to 60 minutes. For everything else, send a service request and the team will contact you to arrange a time.'],
      ['Will my car be checked for recalls?','Yes. Every service includes a check for open manufacturer recalls.'],
      ['How long is the work guaranteed?','All workshop work and the genuine parts fitted come with a two-year guarantee.'],
      ['Can you collect and return my car?','Yes, as a paid service. The fee depends on your area, so book it together with your service appointment.'],
      ['What if I break down?','Call 24-hour roadside assistance on 77 771 111. It’s free during your car’s warranty and renewable by annual subscription afterwards.']
    ],request('Request a service appointment','service','secondary','wrench'))}
    ${related('service')}
    ${source('service','Service details, guarantees and hours as published by Unicars, checked 9 December 2026. Confirm your appointment, prices and availability with the service team.')}`);
  }

  /* ---------- Genuine parts ---------- */
  function parts(){
    return page('parts',`${hero({crumbTitle:'Genuine parts',eyebrow:'Genuine parts',title:'The right part.<br>Made for your car.',
      description:'Genuine parts are made specifically for each vehicle, to keep it exactly as the manufacturer designed it. Ask our parts team, or have the part fitted in our workshop.',
      actions:request('Ask about a part','parts','primary','box')+request('Book fitting','service','secondary','wrench'),
      note:'Your enquiry goes to the parts team, who will reply to confirm availability and price.',
      visual:photo('assets/bodywork/unicars-facility.jpg','Unicars After-Sales Hub building','Central parts warehouse · After-Sales Hub, Latsia','Two-year warranty on genuine parts and their fitting.','62% center')})}
    ${assurances([['car','Made for your vehicle','Designed for your exact model, so it fits and performs as intended.'],['shield','Two-year warranty','On every genuine spare part and the work associated with it.'],['box','Stocked in Cyprus','Large, certified storage areas and a central warehouse at the After-Sales Hub.']])}
    <section class="sp-block" aria-labelledby="spHow">${heading('<span id="spHow">Ask about a part in three steps</span>','The more we know about your car, the faster the team can find the right part.')}<ol class="sp-steps">
      <li><span>1</span><h3>Tell us about your car</h3><p>Model and registration, or better still the 17-digit VIN. You’ll find it at the bottom of the windscreen and in Part I of your registration certificate.</p></li>
      <li><span>2</span><h3>Describe the part</h3><p>What you need and what it’s for. A part number or a photo helps if you have one.</p></li>
      <li><span>3</span><h3>Collect or have it fitted</h3><p>The parts team replies to confirm availability and price, then you choose to collect it or book fitting.</p></li>
    </ol><div class="sp-step-action">${request('Ask about a part','parts','primary','box')}</div></section>
    <section class="sp-split" aria-label="Collect or fit">
      <article class="sp-split-card"><span class="sp-card-icon">${icons.pin}</span><p class="sp-eyebrow">Collect</p><h2>Parts sales point</h2><p>Collect your part from the spare parts sales point at the After-Sales Hub.</p><address>${HUB.address}<br>${HUB.locality}</address>${hours('Hub working hours',WORKSHOP_HOURS)}<div class="sp-panel-actions">${link(HUB.display,'tel:'+HUB.phone,'secondary','phone')}</div></article>
      <article class="sp-split-card sp-split-accent"><span class="sp-card-icon">${icons.wrench}</span><p class="sp-eyebrow">Fit</p><h2>Fitted by our workshop</h2><p>Trained technicians fit genuine parts with the manufacturers’ special tools, and the work is guaranteed for two years.</p><ul class="sp-check-list sp-check-dark"><li>${icons.check}<span>Two-year guarantee on parts and fitting</span></li><li>${icons.check}<span>Recorded in your service book</span></li><li>${icons.check}<span>Recall check included with every service</span></li></ul><div class="sp-panel-actions">${request('Book fitting','service','primary','wrench')}</div></article>
    </section>
    ${faqs('Parts questions','What to know before you ask.',[
      ['Which brands do you supply parts for?','Volkswagen, Audi, SEAT, CUPRA and Škoda.'],
      ['Can I buy a part without having it fitted?','Yes. The After-Sales Hub has a spare parts sales point. Ask about the part first so the team can confirm it’s available.'],
      ['Are genuine parts guaranteed?','Yes, for two years, including the work associated with fitting them.'],
      ['What details should I include?','Your model and registration, or the VIN, and a description of the part you need.']
    ],request('Ask about a part','parts','secondary','box'))}
    ${related('parts')}
    ${source('parts','Parts information as published by Unicars, checked 9 December 2026. Availability and prices are confirmed by the parts team.')}`);
  }

  /* ---------- Warranty information ---------- */
  function warranty(){
    const booklets=[['Volkswagen','volkswagen','vw'],['Audi','audi','audi'],['SEAT','seat','seat'],['CUPRA','cupra','cupra'],['Škoda','skoda','skoda'],['Volkswagen Commercial Vehicles','volkswagen','vwc']];
    const coverage=`<aside class="sp-coverage" aria-label="Warranty cover"><p class="sp-coverage-label">Factory warranty</p><div class="sp-coverage-figures"><div><strong>5</strong><span>years</span></div><em>or</em><div><strong>100,000</strong><span>kilometres</span></div></div><p class="sp-coverage-note">Whichever comes first.</p><ul class="sp-coverage-brands" aria-label="Brands">${[['Volkswagen','volkswagen'],['Audi','audi'],['SEAT','seat'],['Škoda','skoda']].map(([n,s])=>`<li><img src="${esc(asset(`assets/brands/${s}.svg`))}" alt="" width="32" height="32"><span>${n}</span></li>`).join('')}</ul></aside>`;
    return page('warranty',`${hero({crumbTitle:'Warranty information',eyebrow:'Warranty information',title:'Five years.<br>Covered.',
      description:'Unicars offers a five-year factory warranty on all Volkswagen, Audi, SEAT and Škoda models: five years or 100,000 km, whichever comes first.',
      actions:`<button type="button" class="button primary sp-button" data-sp-scroll="spBooklets"><span>Download your booklet</span><span class="action-icon">${icons.download}</span></button>`+request('Ask about your warranty','warranty','secondary','chat'),
      note:'Your brand’s warranty booklet sets out the full terms, conditions and exclusions.',
      visual:coverage})}
    ${assurances([['shield','Factory warranty','All models from Volkswagen, Audi, SEAT and Škoda, for five years or 100,000 km.'],['road','Roadside assistance included','24-hour assistance on 77 771 111, free for as long as your warranty runs.'],['wrench','Two years on work and parts','Workshop work and genuine parts carry their own two-year guarantee.']])}
    <section class="sp-block" aria-labelledby="spBooklets">${heading('<span id="spBooklets">Warranty booklets</span>','Download the booklet for your brand. Each one is published in Greek and English.')}<div class="sp-booklets">${booklets.map(([name,logo,file])=>`<a class="sp-booklet" href="https://www.unicars.com/gr/images/war/${file}.pdf" target="_blank" rel="noopener"><img src="${esc(asset(`assets/brands/${logo}.svg`))}" alt="" width="44" height="44"><span><strong>${name}</strong><small>Warranty booklet · Greek & English · PDF</small></span><span class="sp-booklet-icon">${icons.download}</span></a>`).join('')}</div></section>
    <section class="sp-panel" aria-labelledby="spAlongside"><div class="sp-panel-copy"><p class="sp-eyebrow">Alongside your warranty</p><h2 id="spAlongside">Cover that keeps working for you.</h2><p>Your warranty sits alongside the care your car receives at every visit.</p><ul class="sp-facilities"><li>${icons.check}<span>Every service checks for open manufacturer recalls</span></li><li>${icons.check}<span>All work is recorded in your service book, supporting resale value</span></li><li>${icons.check}<span>Genuine parts and workshop work guaranteed for two years</span></li><li>${icons.check}<span>Roadside assistance renewable by annual subscription after your warranty ends</span></li></ul><div class="sp-panel-actions">${request('Request a service appointment','service','primary','wrench')}${link('Explore care plans','#care','secondary','book')}</div></div>
      <div class="sp-panel-side"><div class="sp-callout">${icons.phone}<div><h3>24-hour roadside assistance</h3><p>Free during your warranty.</p><a href="tel:+35777771111">77 771 111</a></div></div><div class="sp-callout">${icons.chat}<div><h3>Questions about your cover?</h3><p>Send us your vehicle details and the team will reply.</p>${request('Ask about your warranty','warranty','secondary','chat')}</div></div></div></section>
    ${faqs('Warranty questions','The essentials, in brief.',[
      ['What does the warranty cover?','All Volkswagen, Audi, SEAT and Škoda models are covered for five years or 100,000 km, whichever comes first. Your brand’s booklet sets out exactly what is included and excluded.'],
      ['Does the warranty apply to CUPRA?','Unicars publishes a CUPRA warranty booklet. Download it above, or ask the team to confirm the cover for your car.'],
      ['Is roadside assistance included?','Yes. 24-hour roadside assistance on 77 771 111 is free throughout your car’s warranty.'],
      ['What happens when the warranty ends?','Roadside assistance can be renewed by annual subscription, and workshop work and genuine parts keep their two-year guarantee.'],
      ['Where do I find my warranty booklet?','Download it for your brand in the warranty booklets section of this page.']
    ],request('Ask about your warranty','warranty','secondary','chat'))}
    ${related('warranty')}
    ${source('warranty','Warranty summary and booklets as published by Unicars, checked 9 December 2026. The booklet for your brand is the definitive statement of cover.')}`);
  }

  /* ---------- Recall campaigns ---------- */
  function recalls(){
    const takata=[['Volkswagen & VW Commercial Vehicles','volkswagen','https://www.vw.com.cy/en/owners-and-users/important-customer-information/takata-airbag-recall-campaign.html'],['Audi','audi','https://www.audi.com.cy/cy/web/en/recall-takata-airbag.html'],['SEAT & CUPRA','seat','https://www.seat.com.cy/owners/takata-airbag-recall-campaign.html'],['Škoda','skoda','https://recallactions.skoda-auto.com/004/en-com']];
    const vin=`<aside class="sp-vin" aria-label="Where to find your VIN"><p class="sp-coverage-label">Before you check</p><h2>Find your VIN</h2><p>Your Vehicle Identification Number has 17 characters.</p><div class="sp-vin-sample" aria-hidden="true">WVW<i>ZZZ</i>1K<i>Z</i>6<i>XXXXXX</i></div><ul><li>${icons.car}<span><strong>Windscreen</strong>Lower area of the windscreen</span></li><li>${icons.document}<span><strong>Registration certificate</strong>Part I of the certificate</span></li></ul></aside>`;
    return page('recalls',`${hero({crumbTitle:'Recall campaigns',eyebrow:'Recall campaigns',title:'Check your car<br>for recalls.',
      description:'See whether a current campaign affects your car using your brand’s checker or your 17-digit VIN. If it does, our recall team will help with the next step.',
      actions:`<button type="button" class="button primary sp-button" data-sp-scroll="spCampaigns"><span>Check current campaigns</span><span class="action-icon">${icons.search}</span></button>`+link('Call 22 880 080','tel:+35722880080','secondary','phone'),
      note:'Every Unicars service also includes a check for open manufacturer recalls.',
      visual:vin})}
    ${assurances([['search','Check online in minutes','Brand checkers and a VIN lookup for each current campaign.'],['wrench','Checked at every service','Every Unicars service includes a check for open manufacturer recalls.'],['phone','A dedicated recall line','Call 22 880 080 or use the online recall contact form.']])}
    <section class="sp-block" aria-labelledby="spCampaigns">${heading('<span id="spCampaigns">Current campaigns</span>','Choose the campaign, then check your vehicle.')}<div class="sp-campaigns">
      <article class="sp-campaign"><div class="sp-campaign-head"><span class="sp-card-icon">${icons.alert}</span><div><p class="sp-eyebrow">Airbags</p><h3>Takata airbag recall</h3></div></div><p>Affects vehicles from Volkswagen, Audi, SEAT, Škoda and other brands. The list of affected vehicles is updated regularly, so check on your brand’s page.</p><ul class="sp-brand-checks">${takata.map(([name,logo,url])=>`<li><a href="${url}" target="_blank" rel="noopener"><img src="${esc(asset(`assets/brands/${logo}.svg`))}" alt="" width="30" height="30"><span>${name}</span>${icons.external}</a></li>`).join('')}</ul></article>
      <article class="sp-campaign"><div class="sp-campaign-head"><span class="sp-card-icon">${icons.wrench}</span><div><p class="sp-eyebrow">Steering</p><h3>APA steering recall</h3></div></div><p>Concerns a screw connection in the steering of certain models. Enter your 17-digit VIN on the manufacturer’s recall checker to see whether your car is affected.</p><div class="sp-vin-check">${icons.search}<div><strong>Check by VIN</strong><span>product-pass.online/recall</span></div>${external('Check my VIN','https://product-pass.online/recall','primary')}</div></article>
    </div></section>
    <section class="sp-dark" data-nav-tone="dark" aria-labelledby="spAffected"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">If your car is affected</p><h2 id="spAffected">Talk to our recall team.</h2><p>Report a recall or ask for help with the online form, or call the recall line.</p><a class="sp-dark-phone" href="tel:+35722880080">${icons.phone}<span><small>Recall line</small><strong>22 880 080</strong></span></a></div><div class="sp-dark-actions">${external('Open the recall contact form','https://www.unicars.com/en/takata.php','primary')}<p>Have your VIN and registration number ready.</p></div></section>
    <section class="sp-panel" aria-labelledby="spCertificate"><div class="sp-panel-copy"><p class="sp-eyebrow">Selling or transferring a car?</p><h2 id="spCertificate">Certificate of no outstanding recalls.</h2><p>Request a certificate confirming that the vehicle has no outstanding recalls, for use when ownership is transferred.</p><div class="sp-panel-actions">${external('Request a certificate','https://www.unicars.com/en/certificaterequestEN.php','primary','document')}</div></div><div class="sp-panel-side"><div class="sp-price"><span>Certificate fee</span><strong>€25</strong><small>Including VAT. Processing may take some time, so request it early.</small></div></div></section>
    ${faqs('Recall questions','What to do, step by step.',[
      ['How do I know if my car is affected?','Use your brand’s Takata checker or enter your VIN on the APA steering recall checker. Both are linked in the campaigns above.'],
      ['Where is my VIN?','On the lower area of the windscreen and in Part I of your registration certificate. It has 17 characters.'],
      ['My car is affected. What now?','Contact the recall team through the online form or call 22 880 080.'],
      ['Is my car checked for recalls at its service?','Yes. Every Unicars service includes a check for open manufacturer recalls.'],
      ['How much is a no-recall certificate?','€25 including VAT. Request it online; processing may take some time.']
    ],link('Call the recall line','tel:+35722880080','secondary','phone'))}
    ${related('recalls')}
    ${source('recalls','Recall campaigns and links as published by Unicars, checked 9 December 2026. The brand and manufacturer checkers are external sites.')}`);
  }

  const RENDER={service,parts,warranty,recalls};
  window.renderUniSupport=id=>RENDER[id]();
  window.uniSupportPages=Object.keys(RENDER);

  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-sp-scroll]');
    if(!target)return;
    const el=document.getElementById(target.dataset.spScroll);
    if(!el)return;
    el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  });
})();

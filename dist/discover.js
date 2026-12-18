// Discover Unicars: company pages, news and shared brand/social data.
// Content is summarised from Unicars' own published company pages and press releases (December 2026).
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset = p => (window.uniAsset || (x => x))(p);
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  const external = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  // Official brand websites, in the order Unicars lists its brands.
  window.uniBrandSites = [
    {name:'Volkswagen', logo:'volkswagen', url:'https://www.vw.com.cy/en.html'},
    {name:'Volkswagen Commercial Vehicles', logo:'volkswagen-commercial', url:'https://www.vw.com.cy/en.html'},
    {name:'Audi', logo:'audi', url:'https://audi.com.cy/'},
    {name:'Škoda', logo:'skoda-wordmark', url:'https://skoda.com.cy/'},
    {name:'CUPRA', logo:'cupra-wordmark', url:'https://www.cupraofficial.com.cy/'},
    {name:'SEAT', logo:'seat', url:'https://www.seat.com.cy/'},
    {name:'Lamborghini', logo:'lamborghini', url:'https://www.lamborghini.com/en-en'}
  ];
  window.uniSocial = [
    {name:'Facebook', handle:'unicarscyprus', url:'https://www.facebook.com/unicarscyprus/', icon:'<path d="M14 8.5V6.8c0-.8.5-1 1-1h2V2.2L14.3 2C11.4 2 10.5 4 10.5 6v2.5H8V12h2.5v10H14V12h2.8l.4-3.5Z"/>'},
    {name:'Instagram', handle:'@unicarscy', url:'https://www.instagram.com/unicarscy/', icon:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2"/>'},
    {name:'LinkedIn', handle:'Unicars Ltd', url:'https://www.linkedin.com/company/10085038', icon:'<path d="M4 9h3.6v11H4Zm1.8-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM9.8 9h3.4v1.6c.5-.9 1.7-1.9 3.6-1.9 3.8 0 4.5 2.4 4.5 5.6V20h-3.6v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V20H9.8Z"/>'},
    {name:'YouTube', handle:'UnicarsTV', url:'https://www.youtube.com/c/UnicarsTV', icon:'<path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8ZM10 15V9l5.2 3Z"/>'}
  ];

  // Opening hours as published for the current (winter) season.
  window.uniOpeningHours = {
    sales: {label:'Showrooms', rows:[['Mon, Tue, Thu, Fri','08:30–13:00 · 15:00–18:00'],['Wednesday','08:30–13:00'],['Saturday','09:00–13:00']]},
    service: {label:'Workshops, parts & body shop', rows:[['Monday–Thursday','07:30–13:00 · 13:30–16:15'],['Friday','07:30–13:45']]},
    office: {label:'Head office', rows:[['Monday–Thursday','08:30–13:30 · 14:00–17:15'],['Friday','08:30–13:30']]}
  };

  const news = [
    {id:'raval', date:'October 2026', tag:'Launch', title:'Beyond rebel. The new, 100% electric CUPRA Raval arrives in Cyprus.', text:'CUPRA’s new compact electric car has arrived.', href:'#range-cupra-raval', image:'assets/vehicles/raval-view-3.jpg', pos:'78% 70%'},
    {id:'troc', date:'September 2026', tag:'Launch', title:'The all-new Volkswagen T-Roc makes its entrance in Cyprus.', text:'A new generation of Volkswagen’s compact SUV.', href:'#range-volkswagen-t-roc', image:'assets/vehicles/troc-view-2.jpg'},
    {id:'audi-kult', date:'September 2026', tag:'Events', title:'Audi and KULT bring PALY HOLLYWOOD to Cyprus.', text:'A one-off collaboration between Audi and KULT.', href:'#brand-audi'},
    {id:'blood', date:'August 2026', tag:'Community', title:'Blood donation has become a lasting value for the Unicars family.', text:'Our people keep giving, year after year.', href:'#csr'},
    {id:'eighty', date:'May 2026', tag:'Company', title:'Unicars celebrates 80 years with a Formula 1 trip.', text:'Eight decades on the road with Cyprus.', href:'#about'},
    {id:'sustainability', date:'May 2026', tag:'Sustainability', title:'Driving progress responsibly: our first sustainability snapshot.', text:'How we measure, improve and build for the future.', href:'#sustainability'},
    {id:'workplace', date:'April 2026', tag:'People', title:'Recognised once again among Cyprus’ Best Workplaces™.', text:'A moment that belongs to our people.', href:'#careers'},
    {id:'mvp', date:'April 2026', tag:'Sport', title:'A star-studded evening at the “MVP of the Week by Unicars” awards.', text:'Celebrating the season’s standout athletes.', href:'#csr'}
  ];
  window.uniNews = news;

  const card = (n, size='') => `<a class="dn-card ${size} ${n.image?'has-image':'no-image'}" href="${n.href}">${n.image?`<span class="dn-card-media"><img src="${esc(asset(n.image))}" alt="" loading="lazy" ${n.pos?`style="object-position:${n.pos}"`:''}></span>`:''}<span class="dn-card-body"><span class="dn-card-meta"><span>${esc(n.tag)}</span><time>${esc(n.date)}</time></span><strong>${esc(n.title)}</strong><span class="dn-card-text">${esc(n.text)}</span><span class="dn-card-more">Read more ${arrow}</span></span></a>`;

  window.renderUniNewsTeaser = () => `<section class="home-news home-frame" aria-labelledby="homeNewsTitle"><div class="home-news-head"><div><p class="home-eyebrow">News &amp; stories</p><h2 id="homeNewsTitle">The latest<br>from Unicars.</h2></div><a class="home-text-link" href="#news">All news &amp; stories ${arrow}</a></div><div class="home-news-grid">${card(news[0],'is-feature')}<div class="home-news-list">${[news[1],news[5],news[6]].map(n=>card(n,'is-compact')).join('')}</div></div></section>`;

  const sections = [
    ['about','About Unicars'],['vision','Vision & values'],['quality','Quality management'],['sustainability','Sustainability'],['csr','Corporate responsibility'],['women-sport','Women & Sport'],['news','News & stories'],['careers','Careers']
  ];
  window.uniDiscoverSections = sections;
  const subnav = id => `<nav class="dn-subnav" aria-label="Discover Unicars"><div class="dn-wrap">${sections.map(([r,l])=>`<a href="#${r}" ${r===id?'aria-current="page"':''}>${esc(l)}</a>`).join('')}</div></nav>`;
  const hero = (id, eyebrow, title, lead, extra='') => `<header class="dn-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a>${id!=='about'?`<span aria-hidden="true">/</span><span aria-current="page">${esc(sections.find(s=>s[0]===id)?.[1]||'')}</span>`:''}</p><p class="dn-eyebrow">${esc(eyebrow)}</p><h1>${title}</h1><p class="dn-lead">${lead}</p>${extra}</div></header>`;
  const close = (title, text, actions) => `<section class="dn-close"><div class="dn-wrap"><div><h2>${title}</h2><p>${text}</p></div><div class="dn-close-actions">${actions}</div></div></section>`;
  const btn = (label, href, kind='light', ext=false) => `<a class="home-btn ${kind}" href="${href}" ${ext?'target="_blank" rel="noopener"':''}>${esc(label)} ${ext?external:arrow}</a>`;
  const numbered = items => `<ol class="dn-numbered">${items.map(([h,p],i)=>`<li><span class="dn-num">${String(i+1).padStart(2,'0')}</span><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol>`;

  const dqIcons = {shield:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/>',cap:'<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5Z"/><path d="M6.5 11v4.6c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2V11M21.5 9v5"/>',gauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/><circle cx="12" cy="17" r="1"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',chat:'<path d="M4 5.5h16v10H9.5L5 19v-3.5H4Z"/><path d="M8 9.5h8M8 12.5h5"/>',chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',phone:'<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>'};
  Object.assign(dqIcons,{car:'<path d="M5 16.5h14M3.5 16.5v-4l2-5h13l2 5v4"/><path d="M3.5 12.5h17M7 19.5v-3M17 19.5v-3"/><circle cx="7.5" cy="14.5" r=".6"/><circle cx="16.5" cy="14.5" r=".6"/>',wrench:'<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5Z"/>',spray:'<path d="M8 10.5h6v10H8z"/><path d="M9.5 10.5v-3h3v3M12.5 7.5h1.5M17 5.5h.01M19 7.5h.01M17 9.5h.01M19 3.5h.01"/>',box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',mail:'<path d="M3.5 6.5h17v11h-17z"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',bolt:'<path d="m13 2.5-8 11h6.5l-1 8 8-11H12Z"/>',building:'<path d="M4 20.5V9l8-5 8 5v11.5"/><path d="M2.5 20.5h19M9 20.5v-6h6v6M8 11h.01M12 11h.01M16 11h.01"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',headset:'<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/><path d="M18.5 19c0 1.4-1.6 2.2-4 2.2h-1.5"/>',users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 14.3A6.5 6.5 0 0 1 21.5 20"/>',leaf:'<path d="M5 19c0-8 5.5-13.5 15-14-.5 9.5-6 15-14 15Z"/><path d="M5 19 13 11"/>',spark:'<path d="M12 3.5 14.2 9.8 20.5 12 14.2 14.2 12 20.5 9.8 14.2 3.5 12 9.8 9.8Z"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4m8-4h3a3 3 0 0 1-3 4M12 13v4m-4 3h8m-6-3h4"/>',medal:'<circle cx="12" cy="15" r="5"/><path d="m9 10.5-3-7.5h4l2 4.5 2-4.5h4l-3 7.5"/><path d="m12 13 .9 1.4 1.6.3-1.1 1.2.2 1.6-1.6-.7-1.6.7.2-1.6-1.1-1.2 1.6-.3Z"/>',drop:'<path d="M12 3.5c3.3 4.2 6 7.4 6 10.5a6 6 0 0 1-12 0c0-3.1 2.7-6.3 6-10.5Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',heart:'<path d="M12 20s-7.5-4.4-7.5-10A4.4 4.4 0 0 1 12 7.3 4.4 4.4 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',equal:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10h7m-7 4h7"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7"/>',school:'<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5Z"/><path d="M6.5 11v4.6c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2V11"/>'});
  const dqIcon = k => `<svg class="dq-icon" viewBox="0 0 24 24" aria-hidden="true">${dqIcons[k]}</svg>`;

  const pages = {
    about: () => `${hero('about','Discover Unicars','Driving your stories<br>for 80 years.','Unicars is the authorised importer of Volkswagen, Audi, SEAT, CUPRA, Škoda and Volkswagen Commercial Vehicles in Cyprus, and the exclusive Service &amp; Parts partner of Lamborghini on the island.')}
      ${subnav('about')}
      <section class="dn-section"><div class="dn-wrap"><figure class="dn-photo"><img src="${esc(asset('assets/bodywork/unicars-facility.jpg'))}" alt="Unicars After-Sales Hub building with Lamborghini Service signage" width="1600" height="460" loading="lazy"></figure>
      <ul class="dn-stats" aria-label="Unicars at a glance"><li><strong>80</strong><span>years in the Cyprus automotive market</span></li><li><strong>6</strong><span>Volkswagen Group brands, plus Lamborghini service &amp; parts</span></li><li><strong>200+</strong><span>professionals across the island</span></li><li><strong>5</strong><span>cities with sales and service locations</span></li></ul></div></section>
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Global brands.<br>Local expertise.</h2></div><div class="dn-prose"><p>Representing some of the world’s best-known automotive brands, Unicars combines manufacturer standards with local knowledge to give every customer a service they can trust.</p><p>We were early to electric mobility in Cyprus: alongside a broad range of electric and plug-in hybrid models, we run our own publicly accessible charging network and the island’s first battery repair centre. Our After-Sales Hub and a nationwide network of showrooms and workshops look after the cars we sell for years to come.</p><p>For our people, Unicars has been recognised again and again as one of Cyprus’ Best Workplaces™, the only automotive company in Cyprus with that recognition.</p></div></div></section>
      <section class="dn-section dn-tiles-section"><div class="dn-wrap"><h2 class="dn-h2">More about us</h2><div class="dn-tiles">${sections.filter(s=>!['about','news'].includes(s[0])).map(([r,l])=>`<a class="dn-tile" href="#${r}"><span>${esc(l)}</span>${arrow}</a>`).join('')}</div></div></section>
      ${close('Visit us in person.','Showrooms, workshops and our After-Sales Hub, in five cities across Cyprus.',btn('Find a location','#locations','light')+btn('Contact us','#contact','ghost'))}`,

    vision: () => `<header class="dn-hero dq-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a><span aria-hidden="true">/</span><span aria-current="page">Vision &amp; values</span></p><div class="dq-hero-grid"><div><p class="dn-eyebrow">Vision &amp; values</p><h1>What<br>drives us.</h1><p class="dn-lead">Our vision, our mission and the five values our people bring to every customer, every day.</p></div><div class="dq-seal dv-seal" role="img" aria-label="Five values"><svg class="dq-seal-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="dvRing" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0"/></defs><text><textPath href="#dvRing">VISION · MISSION · VALUES · DRIVING YOUR STORIES ·</textPath></text></svg><span class="dq-seal-core"><small>Our</small><strong>5</strong><span>Values</span></span></div></div></div></header>
      ${subnav('vision')}
      <section class="dv-statements"><div class="dn-wrap">${[
        ['eye','Our vision','To be recognised as the most respected and reliable automotive company in Cyprus.'],
        ['target','Our mission','To offer high-quality automotive products and services that earn our customers’ trust for the long term.']
      ].map(([i,l,t])=>`<article class="dv-statement"><p class="dv-label">${dqIcon(i)}<span>${l}</span></p><h2>${t}</h2></article>`).join('')}</div></section>
      <section class="dv-values"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">Our values</p><h2>Five commitments.<br>Every day.</h2><p>They shape how we work with customers, partners and each other, from the showroom to the workshop.</p></div><ol class="dv-grid">${[
        ['headset','Excellent customer service','We aim to exceed our customers’ expectations, consistently and every time.'],
        ['users','Teamwork and cooperation','We work together with trust and respect, inside and outside our teams.'],
        ['cap','Continuous learning and development','We keep investing in training so the quality of our service keeps rising.'],
        ['shield','Integrity','We act with professional ethics, transparency and honesty.'],
        ['leaf','Supporting society and the environment','We give back to the communities we serve and take care of the world around us.']
      ].map(([i,h,p],n)=>`<li class="dv-card"><span class="dv-card-top">${dqIcon(i)}<span class="dq-num">${String(n+1).padStart(2,'0')}</span></span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
      ${close('Want to join a team that lives these values?','See current opportunities at Unicars.',btn('Careers at Unicars','#careers','light'))}`,

    quality: () => `<header class="dn-hero dq-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a><span aria-hidden="true">/</span><span aria-current="page">Quality management</span></p><div class="dq-hero-grid"><div><p class="dn-eyebrow">Quality management</p><h1>Quality you<br>can rely on.</h1><p class="dn-lead">Keeping quality high across every service we offer is fundamental to Unicars. It is built into how we train, how we work and how we check ourselves.</p></div><div class="dq-seal" role="img" aria-label="ISO 9001 certified since 2006"><svg class="dq-seal-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="dqRing" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0"/></defs><text><textPath href="#dqRing">QUALITY MANAGEMENT · CERTIFIED SINCE 2006 · UNICARS ·</textPath></text></svg><span class="dq-seal-core"><small>ISO</small><strong>9001</strong><span>Since 2006</span></span></div></div></div></header>
      ${subnav('quality')}
      <section class="dq-facts" aria-label="Quality at a glance"><div class="dn-wrap"><ul><li><strong>2006</strong><span>The year since which we have held ISO 9001</span></li><li><strong>VW AG <em>&amp;</em> TÜV SÜD</strong><span>The standards our processes follow</span></li><li><strong>Every role</strong><span>Certified training, delivered by factory trainers</span></li><li><strong>Two-way review</strong><span>External auditors and our own Audit &amp; Quality team</span></li></ul></div></section>
      <section class="dq-band"><figure><img src="${esc(asset('assets/bodywork/unicars-facility.jpg'))}" alt="The Unicars After-Sales Hub" width="1600" height="460" loading="lazy"><figcaption><span>The Unicars After-Sales Hub</span></figcaption></figure></section>
      <section class="dn-section dq-pillars-section"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">Our approach</p><h2>Standards set by<br>the manufacturers.</h2><p>Our quality standards and processes follow those set by Volkswagen AG and TÜV SÜD. We keep raising them through technology, training and service.</p></div><div class="dq-pillars">${[
        ['shield','01','Commitment to quality','We invest continually in quality, so our products and services meet, and keep meeting, our customers’ expectations.'],
        ['cap','02','Technology and training','Every member of staff completes certified training for their role, delivered by certified factory trainers with manufacturer-approved materials and equipment. Volkswagen AG’s online training keeps our teams current on new technology.'],
        ['gauge','03','Service and monitoring','Our standards are reviewed regularly, both by external auditors and by our internal Audit &amp; Quality department.']
      ].map(([i,n,h,p])=>`<article class="dq-pillar"><span class="dq-pillar-top">${dqIcon(i)}<span class="dq-num">${n}</span></span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div></div></section>
      <section class="dq-monitor"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">How we check ourselves</p><h2>Four ways we listen.</h2><p>Every review feeds straight back into how we train our teams and look after your car.</p></div><ol class="dq-methods">${[
        ['eye','Mystery-shopper tests','Unannounced checks that show us our service the way you experience it.'],
        ['chat','Complaint management','A structured way to handle every concern and learn from it.'],
        ['chart','Customer-satisfaction research','Regular research into what our customers value, and where we can do better.'],
        ['phone','Telephone surveys','Calls that ask our customers directly how we did.']
      ].map(([i,h,p],n)=>`<li><span class="dq-method-top">${dqIcon(i)}<span class="dq-step">${String(n+1).padStart(2,'0')}</span></span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
      ${close('Tell us how we did.','Your feedback goes straight into how we improve.','<button class="home-btn light" data-action="feedback">Give us your feedback '+arrow+'</button>'+btn('Contact us','#contact','ghost'))}`,

    sustainability: () => `<header class="dn-hero dq-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a><span aria-hidden="true">/</span><span aria-current="page">Sustainability</span></p><div class="dq-hero-grid"><div><p class="dn-eyebrow">Sustainability</p><h1>Driving progress<br>responsibly.</h1><p class="dn-lead">Sustainability has long been part of the Unicars journey. Our first Sustainability Performance Snapshot sets out the progress we made through 2025.</p></div><div class="ds-report" aria-label="Sustainability Performance Snapshot">${dqIcon('leaf')}<p class="ds-report-kicker">Our first report</p><p class="ds-report-title">Sustainability Performance Snapshot</p><dl><div><dt>Covers</dt><dd>Progress through 2025</dd></div><div><dt>Standard</dt><dd>VSME, developed by EFRAG</dd></div><div><dt>Type</dt><dd>Voluntary report</dd></div></dl></div></div></div></header>
      ${subnav('sustainability')}
      <section class="ds-intro"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">Measuring what matters</p><h2>An important step<br>for the future.</h2><p>The Snapshot is a voluntary report prepared under the VSME standard developed by EFRAG, the body behind Europe’s sustainability reporting standards. It marks an important step in how we measure, improve and build for the future.</p></div><div class="ds-pillars">${[
        ['bolt','Sustainable mobility','A broad range of electric and plug-in hybrid models, backed by our own charging network across Cyprus and the island’s first battery repair centre.','#electric-hub','Explore electric mobility'],
        ['building','Responsible operations','Running our showrooms, workshops and After-Sales Hub with care for resources and the environment.','',''],
        ['users','People &amp; workplace culture','Training, development and a workplace recognised among Cyprus’ Best Workplaces™.','#careers','Careers at Unicars'],
        ['heart','Community impact','Long-term support for Cypriot sport, gender equality and the communities we serve.','#csr','Corporate responsibility']
      ].map(([i,h,p,href,l],n)=>`<article class="ds-pillar"><span class="dc-card-top">${dqIcon(i)}<span class="dq-num">${String(n+1).padStart(2,'0')}</span></span><h3>${h}</h3><p>${p}</p>${href?`<a class="ds-link" href="${href}">${l} ${arrow}</a>`:''}</article>`).join('')}</div></div></section>
      <section class="ds-network"><div class="dn-wrap"><div class="ds-network-copy"><p class="dn-eyebrow">Our charging network</p><h2>Charging points<br>across Cyprus.</h2><p>Alongside a broad range of electric and plug-in hybrid models, Unicars runs its own publicly accessible charging network, and the island’s first battery repair centre.</p><div class="ds-network-actions">${btn('Find a charger','#chargers','blue')}${btn('Charging network FAQs','#charging-faq','')}</div></div><div class="ds-photos"><figure><img src="${esc(asset('charging-map/assets/mall.jpg'))}" alt="A Unicars charging point in the car park at Nicosia Mall" width="500" height="650" loading="lazy"><figcaption>Nicosia Mall</figcaption></figure><figure><img src="${esc(asset('charging-map/assets/marina.jpg'))}" alt="A Unicars EV-station charging point in a covered car park" width="500" height="650" loading="lazy"><figcaption>Unicars EV-station</figcaption></figure></div></div></section>
      ${close('Responsibility goes beyond the environment.','See how Unicars supports Cypriot sport and the communities we serve.',btn('Corporate responsibility','#csr','light')+btn('News & stories','#news','ghost'))}`,

    csr: () => `<header class="dn-hero dq-hero dc-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a><span aria-hidden="true">/</span><span aria-current="page">Corporate responsibility</span></p><div class="dq-hero-grid dc-hero-grid"><div><p class="dn-eyebrow">Corporate responsibility</p><h1>Giving back is<br>part of our DNA.</h1><p class="dn-lead">Contributing to society, and especially to Cypriot sport, is deeply rooted in how Unicars works. These are some of the initiatives our people are proud of.</p></div><ul class="dc-pillars" aria-label="Where we give back">${[
        ['medal','Sport','Behind Cypriot athletes and the people who celebrate them'],
        ['equal','Equality','Opening doors for women in sport'],
        ['heart','Community','Our people, giving year after year']
      ].map(([i,h,p])=>`<li>${dqIcon(i)}<span><strong>${h}</strong>${p}</span></li>`).join('')}</ul></div></div></header>
      ${subnav('csr')}
      <section class="dc-flagship-section"><div class="dn-wrap"><a class="dc-flagship" href="#women-sport"><div class="dc-flag-copy"><p class="dn-eyebrow">Flagship initiative</p><h2>Women &amp; Sport</h2><p>Empowering women in sport and promoting gender equality in Cyprus, by creating opportunities, highlighting role models and inspiring communities.</p><p class="dc-flag-note">Under the auspices of the Commissioner for Gender Equality of the Republic of Cyprus.</p><span class="dc-flag-cta">Discover the initiative ${arrow}</span></div><ul class="dc-flag-facts">${[
        ['mic','7','podcast episodes with women who have shaped Cypriot sport'],
        ['school','Schools','open discussions with the girls and boys who will shape the future of sport'],
        ['spark','Launch','introduced to partners and the media at a press conference']
      ].map(([i,n,p])=>`<li>${dqIcon(i)}<strong>${n}</strong><span>${p}</span></li>`).join('')}</ul></a></div></section>
      <section class="dc-initiatives"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">More initiatives</p><h2>On the pitch.<br>And beyond it.</h2><p>From the athletes we support to the colleagues who give blood every year, giving back is something the whole Unicars family takes part in.</p></div><div class="dc-cards">${[
        ['trophy','Sport','MVP of the Week by Unicars','Recognising standout performances in Cypriot sport, celebrated at a star-studded awards night.'],
        ['medal','Sport','Unicars Sports Team','We stand behind Cypriot athletes on their way to the top, as part of our long-term support for sport on the island.'],
        ['drop','Community','Blood donation','Regular blood donation has become a lasting value for the Unicars family, with our people giving year after year.']
      ].map(([i,t,h,p])=>`<article class="dc-card"><span class="dc-card-top">${dqIcon(i)}<span class="dc-tag">${t}</span></span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div></div></section>
      ${close('Sustainability at Unicars.','Read how we measure our impact on people, operations and the environment.',btn('Sustainability','#sustainability','light')+btn('News & stories','#news','ghost'))}`,

    'women-sport': () => `${hero('women-sport','Women & Sport','Sport is about more than winning.','The Unicars Women &amp; Sport initiative empowers women in sport and promotes gender equality in Cyprus, by creating opportunities, highlighting role models and inspiring communities. It runs under the auspices of the Commissioner for Gender Equality of the Republic of Cyprus.')}
      ${subnav('women-sport')}
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Seven journeys.<br>One shared passion.</h2><p class="dn-side-note">In our podcast series, seven remarkable women share the experiences and challenges that shaped their journeys in sport.</p>${btn('Watch on YouTube','https://www.youtube.com/c/UnicarsTV','blue',true)}</div><ol class="dn-people">${[
        ['Ioanna Allagiotou','International referee'],
        ['Angela Kyriakou','Referee observer and former international assistant referee'],
        ['Xenia Herodotou','Former international assistant referee and track &amp; field champion'],
        ['Despina Charalambous','Cyprus high jump champion'],
        ['Andri Christoforou','Professional cyclist and Olympian'],
        ['Dr Sophia Papamichalakopoulou','Olympian skier and sailor'],
        ['Kalia Antoniou','Swimming champion and member of the Olympic team']
      ].map(([n,r],i)=>`<li><span class="dn-num">${String(i+1).padStart(2,'0')}</span><div><h3>${n}</h3><p>${r}</p></div></li>`).join('')}</ol></div></section>
      <section class="dn-section"><div class="dn-wrap"><div class="dn-milestones">${[
        ['Launch','A press conference officially introduced the initiative to partners and the media.'],
        ['Podcasts','Seven episodes, each with a woman who has shaped Cypriot sport.'],
        ['In schools','Open discussions with students, the girls and boys who will shape the future of sport and society.'],
        ['More to come','The initiative keeps growing, with more community activities ahead.']
      ].map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')}</div></div></section>
      ${close('Part of something bigger.','Women &amp; Sport is one of the ways Unicars gives back to the community.',btn('Corporate responsibility','#csr','light'))}`,

    news: () => `${hero('news','News & stories','The latest from Unicars.','Launches, events and stories from our people and our community.')}
      ${subnav('news')}
      <section class="dn-section"><div class="dn-wrap"><div class="dn-news-grid">${news.map((n,i)=>card(n,i===0?'is-feature':'')).join('')}</div></div></section>
      ${close('Never miss a launch.','New models and offers, straight to your inbox.','<button class="home-btn light" data-action="newsletter">Subscribe to updates '+arrow+'</button>')}`,

    careers: () => `<header class="dn-hero dq-hero"><div class="dn-wrap"><p class="dn-crumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#about">Discover Unicars</a><span aria-hidden="true">/</span><span aria-current="page">Careers</span></p><div class="dq-hero-grid"><div><p class="dn-eyebrow">Careers</p><h1>Your next<br>opportunity.</h1><p class="dn-lead">At Unicars, your career is backed by decades of automotive excellence in Cyprus. We recruit through fair, merit-based selection and evaluation, matched to the needs of every role.</p><div class="dk-hero-actions">${btn('Send us your CV','mailto:hr@unicars.com','light')}${btn('Our values','#vision','ghost')}</div></div><div class="dk-facts" aria-label="Unicars at a glance"><p class="dk-facts-kicker">Unicars at a glance</p><p class="dk-facts-lead"><strong>200+</strong><span>professionals across Cyprus</span></p><dl><div><dt>Best Workplaces™</dt><dd>The only automotive company in Cyprus with this recognition</dd></div><div><dt>Certified training</dt><dd>For every role, delivered by factory trainers</dd></div><div><dt>Merit-based</dt><dd>Fair selection and evaluation for every position</dd></div></dl></div></div></div></header>
      ${subnav('careers')}
      <section class="dk-why"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">Why Unicars</p><h2>A workplace<br>worth choosing.</h2><p>More than 200 professionals, sharing values of teamwork, development, integrity and responsibility.</p></div><div class="dk-why-grid"><figure class="dk-photo"><img src="${esc(asset('assets/bodywork/unicars-facility.jpg'))}" alt="The Unicars building with its brand and Lamborghini Service Cyprus signage" width="1200" height="800" loading="lazy"><figcaption>${dqIcon('trophy')}<span><strong>Cyprus’ Best Workplaces™</strong>Recognised once again, the only automotive company in Cyprus with this recognition.</span></figcaption></figure><ol class="dk-reasons">${[
        ['school','Certified training','Every member of our team completes certified training for their role, delivered by factory trainers.'],
        ['equal','Fair, merit-based selection','We recruit and evaluate on merit, matched to the needs and requirements of each position.'],
        ['users','A great place to work','Teamwork, development, integrity and responsibility, shared by everyone at Unicars.']
      ].map(([i,h,p],n)=>`<li class="dk-reason">${dqIcon(i)}<div><span class="dq-num">${String(n+1).padStart(2,'0')}</span><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol></div></div></section>
      <section class="dk-teams"><div class="dn-wrap"><div class="dq-head"><p class="dn-eyebrow">Where you could fit in</p><h2>Many roles.<br>One team.</h2><p>From the showroom floor to the workshop, every team plays its part in the Unicars experience.</p></div><div class="dk-team-grid">${[
        ['car','Sales &amp; showrooms','Helping customers find their next car across Volkswagen, Audi, Škoda, CUPRA and SEAT.'],
        ['wrench','Service &amp; workshop','Technicians and service advisors keeping every car running at its best.'],
        ['spray','Body &amp; paint','Specialists who repair and refinish to manufacturer standards.'],
        ['box','Parts &amp; customer care','Genuine parts and the support that keeps our customers moving.']
      ].map(([i,h,p])=>`<article class="dk-team">${dqIcon(i)}<h3>${h}</h3><p>${p}</p></article>`).join('')}</div></div></section>
      <section class="dk-apply"><div class="dn-wrap"><div class="dk-apply-panel"><div class="dk-apply-copy"><p class="dn-eyebrow">How to apply</p><h2>Three steps to<br>joining Unicars.</h2><a class="dk-mail" href="mailto:hr@unicars.com">${dqIcon('mail')}<span><small>Email our HR team</small>hr@unicars.com</span>${arrow}</a></div><ol class="dk-steps">${[
        ['Send your CV','Email your CV to our HR team, with the role or area you are interested in.'],
        ['Merit-based review','Every application is evaluated fairly against the needs and requirements of the role.'],
        ['Train with the best','Once you join, you complete certified training for your role, delivered by factory trainers.']
      ].map(([h,p],n)=>`<li><span class="dk-step-num">${String(n+1).padStart(2,'0')}</span><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol></div></div></section>
      ${close('Ready for your next chapter?','Interested in joining Unicars? Email our HR team at hr@unicars.com.',btn('Email hr@unicars.com','mailto:hr@unicars.com','light')+btn('Our values','#vision','ghost'))}`
  };

  window.uniDiscoverRoutes = Object.keys(pages);
  window.renderUniDiscover = id => `<div class="dn-page" data-discover="${esc(id)}">${pages[id]()}</div>`;
})();

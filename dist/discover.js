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
  const dqIcon = k => `<svg class="dq-icon" viewBox="0 0 24 24" aria-hidden="true">${dqIcons[k]}</svg>`;

  const pages = {
    about: () => `${hero('about','Discover Unicars','Driving your stories<br>for 80 years.','Unicars is the authorised importer of Volkswagen, Audi, SEAT, CUPRA, Škoda and Volkswagen Commercial Vehicles in Cyprus, and the exclusive Service &amp; Parts partner of Lamborghini on the island.')}
      ${subnav('about')}
      <section class="dn-section"><div class="dn-wrap"><figure class="dn-photo"><img src="${esc(asset('assets/bodywork/unicars-facility.jpg'))}" alt="Unicars After-Sales Hub building with Lamborghini Service signage" width="1600" height="460" loading="lazy"></figure>
      <ul class="dn-stats" aria-label="Unicars at a glance"><li><strong>80</strong><span>years in the Cyprus automotive market</span></li><li><strong>6</strong><span>Volkswagen Group brands, plus Lamborghini service &amp; parts</span></li><li><strong>200+</strong><span>professionals across the island</span></li><li><strong>5</strong><span>cities with sales and service locations</span></li></ul></div></section>
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Global brands.<br>Local expertise.</h2></div><div class="dn-prose"><p>Representing some of the world’s best-known automotive brands, Unicars combines manufacturer standards with local knowledge to give every customer a service they can trust.</p><p>We were early to electric mobility in Cyprus: alongside a broad range of electric and plug-in hybrid models, we run our own publicly accessible charging network and the island’s first battery repair centre. Our After-Sales Hub and a nationwide network of showrooms and workshops look after the cars we sell for years to come.</p><p>For our people, Unicars has been recognised again and again as one of Cyprus’ Best Workplaces™, the only automotive company in Cyprus with that recognition.</p></div></div></section>
      <section class="dn-section dn-tiles-section"><div class="dn-wrap"><h2 class="dn-h2">More about us</h2><div class="dn-tiles">${sections.filter(s=>!['about','news'].includes(s[0])).map(([r,l])=>`<a class="dn-tile" href="#${r}"><span>${esc(l)}</span>${arrow}</a>`).join('')}</div></div></section>
      ${close('Visit us in person.','Showrooms, workshops and our After-Sales Hub, in five cities across Cyprus.',btn('Find a location','#locations','light')+btn('Contact us','#contact','ghost'))}`,

    vision: () => `${hero('vision','Vision & values','What drives us.','Our vision, our mission and the five values our people bring to every customer, every day.')}
      ${subnav('vision')}
      <section class="dn-section"><div class="dn-wrap dn-statements"><article><p class="dn-eyebrow">Our vision</p><h2>To be recognised as the most respected and reliable automotive company in Cyprus.</h2></article><article><p class="dn-eyebrow">Our mission</p><h2>To offer high-quality automotive products and services that earn our customers’ trust for the long term.</h2></article></div></section>
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Our values.</h2><p class="dn-side-note">Five commitments that shape how we work with customers, partners and each other.</p></div>${numbered([
        ['Excellent customer service','We aim to exceed our customers’ expectations, consistently and every time.'],
        ['Teamwork and cooperation','We work together with trust and respect, inside and outside our teams.'],
        ['Continuous learning and development','We keep investing in training so the quality of our service keeps rising.'],
        ['Integrity','We act with professional ethics, transparency and honesty.'],
        ['Supporting society and the environment','We give back to the communities we serve and take care of the world around us.']
      ])}</div></section>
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

    sustainability: () => `${hero('sustainability','Sustainability','Driving progress responsibly.','Sustainability has long been part of the Unicars journey. Our first Sustainability Performance Snapshot sets out the progress we made through 2025.')}
      ${subnav('sustainability')}
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Measuring what matters.</h2><p class="dn-side-note">The Snapshot is a voluntary report prepared under the VSME standard developed by EFRAG, the body behind Europe’s sustainability reporting standards. It marks an important step in how we measure, improve and build for the future.</p></div><div class="dn-pillars">${[
        ['Sustainable mobility','A broad range of electric and plug-in hybrid models, backed by our own charging network across Cyprus and the island’s first battery repair centre.','#electric-hub','Explore electric mobility'],
        ['Responsible operations','Running our showrooms, workshops and After-Sales Hub with care for resources and the environment.','',''],
        ['People &amp; workplace culture','Training, development and a workplace recognised among Cyprus’ Best Workplaces™.','#careers','Careers at Unicars'],
        ['Community impact','Long-term support for Cypriot sport, gender equality and the communities we serve.','#csr','Corporate responsibility']
      ].map(([h,p,href,l])=>`<article><h3>${h}</h3><p>${p}</p>${href?`<a class="home-text-link" href="${href}">${l} ${arrow}</a>`:''}</article>`).join('')}</div></div></section>
      ${close('Charge across Cyprus.','Find a Unicars charging point near you.',btn('Find a charger','#chargers','light')+btn('Charging network FAQs','#charging-faq','ghost'))}`,

    csr: () => `${hero('csr','Corporate responsibility','Giving back is part of our DNA.','Contributing to society, and especially to Cypriot sport, is deeply rooted in how Unicars works. These are some of the initiatives our people are proud of.')}
      ${subnav('csr')}
      <section class="dn-section"><div class="dn-wrap dn-feature-grid">
        <a class="dn-feature is-dark" href="#women-sport"><p class="dn-eyebrow">Flagship initiative</p><h2>Women &amp; Sport</h2><p>Empowering women in sport and promoting gender equality, under the auspices of the Commissioner for Gender Equality.</p><span class="dn-card-more">Discover the initiative ${arrow}</span></a>
        <article class="dn-feature"><p class="dn-eyebrow">Sport</p><h2>MVP of the Week by Unicars</h2><p>Recognising standout performances in Cypriot sport, celebrated at a star-studded awards night.</p></article>
        <article class="dn-feature"><p class="dn-eyebrow">Sport</p><h2>Unicars Sports Team</h2><p>We stand behind Cypriot athletes on their way to the top, as part of our long-term support for sport on the island.</p></article>
        <article class="dn-feature"><p class="dn-eyebrow">Community</p><h2>Blood donation</h2><p>Regular blood donation has become a lasting value for the Unicars family.</p></article>
      </div></section>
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

    careers: () => `${hero('careers','Careers','Your next opportunity.','At Unicars, your career is backed by decades of automotive excellence in Cyprus. We recruit through fair, merit-based selection and evaluation, matched to the needs of every role.')}
      ${subnav('careers')}
      <section class="dn-section dn-split"><div class="dn-wrap"><div><h2>Why Unicars.</h2><p class="dn-side-note">Recognised once again among Cyprus’ Best Workplaces™, the only automotive company in Cyprus with this recognition.</p></div>${numbered([
        ['Certified training','Every member of our team completes certified training for their role, delivered by factory trainers.'],
        ['Fair, merit-based selection','We recruit and evaluate on merit, matched to the needs and requirements of each position.'],
        ['A great place to work','More than 200 professionals, sharing values of teamwork, development, integrity and responsibility.']
      ])}</div></section>
      ${close('Send us your CV.','Interested in joining Unicars? Email our HR team at hr@unicars.com.',btn('Email hr@unicars.com','mailto:hr@unicars.com','light')+btn('Our values','#vision','ghost'))}`
  };

  window.uniDiscoverRoutes = Object.keys(pages);
  window.renderUniDiscover = id => `<div class="dn-page" data-discover="${esc(id)}">${pages[id]()}</div>`;
})();

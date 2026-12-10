(() => {
  // Living with an electric car (#ev-ownership). Built on the support-page design system.
  // Range and consumption: combined WLTP figures from each model's Unicars price list (checked 20 November 2026).
  // Warranty and after-sales facts: price lists, Unicars 5-year warranty, workshop and After-Sales Hub pages.
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    battery:svg('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4m4-4v4"/>'),
    shield:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
    wrench:svg('<path d="M14 6a5 5 0 0 0-6 6l-5 5 4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4Z"/>'),
    road:svg('<path d="M8 3 4 21m12-18 4 18M12 4v3m0 4v3m0 4v3"/>'),
    plug:svg('<path d="M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0Zm6 9v4"/>'),
    bolt:svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    gauge:svg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 13 4-4"/>'),
    temp:svg('<path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0Z"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'),
    home:svg('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'),
    check:svg('<path d="m5 12 5 5L20 7"/>'),
    chevron:svg('<path d="m7 10 5 5 5-5"/>'),
    wheel:svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7m-7.8 6.5 6-3.5m11.6 3.5-6-3.5"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=p=>(window.uniAsset||(x=>x))(p);
  const logo={'Volkswagen':'volkswagen','Škoda':'skoda','CUPRA':'cupra','Audi':'audi'};
  const thumb=m=>asset(`assets/range/${m.id}.webp`);
  const link=(label,href,kind='secondary',icon='arrow')=>`<a class="button ${kind} sp-button" href="${esc(href)}"><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;

  // range = combined WLTP range across versions (km); use = combined WLTP consumption (kWh/100 km).
  const MODELS=[
    {id:'volkswagen-id-polo',brand:'Volkswagen',model:'ID. Polo',range:[315,454],use:[13.3,13.9]},
    {id:'volkswagen-id-3-neo',brand:'Volkswagen',model:'ID.3 Neo',range:[410,629],use:[13.9,14.4]},
    {id:'volkswagen-id-4',brand:'Volkswagen',model:'ID.4',range:[438,574],use:[15.4,18.3]},
    {id:'volkswagen-id-5',brand:'Volkswagen',model:'ID.5',range:[370,558],use:[15.7,16.6]},
    {id:'volkswagen-id-7',brand:'Volkswagen',model:'ID.7',range:[595,709],use:[13.6,16.2]},
    {id:'volkswagen-id-buzz',brand:'Volkswagen',model:'ID. Buzz',range:[459,485],use:[19.1,19.6]},
    {id:'id-buzz-cargo',brand:'Volkswagen',model:'ID. Buzz Cargo',range:[330,455],use:[19.2,20.2]},
    {id:'skoda-elroq',brand:'Škoda',model:'Elroq',range:[374,570],use:[15.3,15.8]},
    {id:'skoda-elroq-rs',brand:'Škoda',model:'Elroq RS',range:[549,549],use:[16.3,16.3]},
    {id:'skoda-enyaq',brand:'Škoda',model:'Enyaq',range:[430,577],use:[15.1,16.1]},
    {id:'skoda-enyaq-coupe',brand:'Škoda',model:'Enyaq Coupé',range:[435,588],use:[14.7,15.7]},
    {id:'skoda-enyaq-rs',brand:'Škoda',model:'Enyaq RS',range:[561,568],use:[15.6,15.8]},
    {id:'cupra-raval',brand:'CUPRA',model:'Raval',range:[305,446],use:[13.6,16.2]},
    {id:'cupra-born',brand:'CUPRA',model:'Born',range:[365,595],use:[14.7,18.2]},
    {id:'cupra-tavascan',brand:'CUPRA',model:'Tavascan',range:[512,568],use:[15.2,16.8]},
    {id:'audi-e-tron-gt',brand:'Audi',model:'e-tron GT',range:[592,609],use:[18.0,21.1]}
  ];
  const SCALE=750;
  const state={model:'volkswagen-id-3-neo',daily:40,days:5,price:''};
  const find=id=>MODELS.find(m=>m.id===id)||MODELS[1];
  const fmt=(n,d=0)=>Number(n).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
  const span=([a,b],unit,d=0)=>a===b?`${fmt(a,d)} ${unit}`:`${fmt(a,d)}–${fmt(b,d)} ${unit}`;

  // Planner maths: conservative = shortest WLTP range and highest WLTP consumption among the model's versions.
  function plan(){
    const m=find(state.model),daily=state.daily,days=state.days;
    const weekly=daily*days;
    const energy=[weekly*m.use[0]/100,weekly*m.use[1]/100];
    const daysPerCharge=Math.max(1,Math.floor(m.range[0]/daily));
    const hours=[energy[1]/11,energy[1]/7.4];
    const price=parseFloat(String(state.price).replace(',','.'));
    const cost=price>0&&price<5?[energy[0]*price,energy[1]*price]:null;
    return {m,weekly,energy,daysPerCharge,hours,cost};
  }

  const dur=h=>h<1?`${Math.max(5,Math.round(h*12)*5)} min`:`${fmt(Math.round(h*2)/2,(Math.round(h*2)/2)%1?1:0)} h`;

  const durRange=([a,b])=>{if(a<1)return `≈ ${dur(a)}–${dur(b)}`;const x=dur(a),y=dur(b);return x===y?`≈ ${y}`:`≈ ${x.replace(' h','')}–${y}`;};

  // Plain-English charging frequency from driving days per charge.
  function often(d,days){
    if(d===1)return 'every evening you drive';
    const perWeek=days/d;
    if(perWeek>=1.75){
      const lo=Math.floor(perWeek),hi=Math.ceil(perWeek),f=perWeek-lo;
      const times={2:'twice',3:'three times',4:'four times',5:'five times',6:'six times',7:'seven times'};
      const num={2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven'};
      if(f<.25||lo===hi)return `about ${times[lo]} a week`;
      if(f>=.75)return `about ${times[hi]} a week`;
      return `${num[lo]} or ${num[hi]} times a week`;
    }
    if(perWeek>1.25)return 'once or twice a week';
    const weeks=Math.round(d/days);
    return weeks<=1?'about once a week':`about once every ${weeks} weeks`;
  }

  function calendar(p){
    let used=0,rows='';
    for(let w=0;w<2;w++){
      let cells='';
      for(let dow=0;dow<7;dow++){
        const drive=dow<state.days;let charge=false;
        if(drive){used+=state.daily;if(used+state.daily>p.m.range[0]){charge=true;used=0;}}
        cells+=`<li class="${drive?'is-drive':'is-rest'}${charge?' is-charge':''}">${charge?icons.plug:''}</li>`;
      }
      rows+=`<div class="evo-week"><span>Week ${w+1}</span><ol>${cells}</ol></div>`;
    }
    return `<div class="evo-calendar" aria-hidden="true"><div class="evo-week evo-days"><span></span><ol>${['M','T','W','T','F','S','S'].map(d=>`<li>${d}</li>`).join('')}</ol></div>${rows}<p class="evo-cal-key"><i></i>Charge that evening</p></div>`;
  }

  function results(){
    const p=plan(),d=p.daysPerCharge;
    const figs=[
      ['Distance a week',`${fmt(p.weekly)} km`],
      ['Energy a week',`up to ${fmt(p.energy[1])} kWh`],
      ['Home charging a week',durRange(p.hours),'11 kW / 7.4 kW wallbox']
    ];
    if(p.cost)figs.push(['Energy cost a week',`up to €${p.cost[1].toFixed(2)}`]);
    return `<div class="evo-result-head"><p class="evo-result-label">${icons.bolt}Your week with the ${esc(p.m.model)}</p><p class="evo-headline">You’d charge <strong>${often(d,state.days)}</strong>.</p><p class="evo-sub">A full battery covers about ${d} driving day${d===1?'':'s'} at ${state.daily} km a day.</p></div>
      ${calendar(p)}
      <dl class="evo-figures">${figs.map(([t,v,s])=>`<div><dt>${t}</dt><dd>${v}</dd>${s?`<small>${s}</small>`:''}</div>`).join('')}</dl>`;
  }

  function trigger(){const m=find(state.model);return `<span class="evo-pick-thumb"><img src="${esc(thumb(m))}" alt=""></span><span class="evo-pick-name"><small>${esc(m.brand)}</small><strong>${esc(m.model)}</strong></span><span class="evo-pick-chevron">${icons.chevron}</span>`;}

  function planner(){
    const groups=[...new Set(MODELS.map(m=>m.brand))];
    return `<div class="evo-planner"><form class="evo-inputs" onsubmit="return false">
        <div class="evo-field evo-pick-field"><span id="evoModelLabel">Your car</span><div class="evo-pick" id="evoPick"><button type="button" class="evo-pick-trigger" id="evoModel" aria-haspopup="listbox" aria-expanded="false" aria-controls="evoPickList" aria-labelledby="evoModelLabel evoModel">${trigger()}</button>
          <div class="evo-pick-panel" id="evoPickPanel" hidden><div class="evo-pick-list" role="listbox" id="evoPickList" tabindex="-1" aria-labelledby="evoModelLabel">${groups.map(g=>`<div class="evo-pick-group" role="group" aria-labelledby="evoGrp-${logo[g]}"><p class="evo-pick-brand" id="evoGrp-${logo[g]}"><img src="${esc(asset(`assets/brands/${logo[g]}.svg`))}" alt="" width="40" height="28">${esc(g)}</p>${MODELS.filter(m=>m.brand===g).map(m=>`<div class="evo-pick-option" role="option" id="evoOpt-${m.id}" data-evo-pick="${m.id}" aria-selected="${m.id===state.model}"><span class="evo-pick-thumb"><img src="${esc(thumb(m))}" alt="" loading="lazy"></span><span class="evo-pick-name"><strong>${esc(m.model)}</strong><small>${span(m.range,'km')} WLTP</small></span><span class="evo-pick-check">${icons.check}</span></div>`).join('')}</div>`).join('')}</div></div></div></div>
        <label class="evo-field"><span>Distance per driving day <output id="evoDailyOut">${state.daily} km</output></span><input type="range" id="evoDaily" min="10" max="200" step="5" value="${state.daily}" aria-valuetext="${state.daily} kilometres"></label>
        <fieldset class="evo-field"><legend>Driving days per week</legend><div class="evo-seg">${[5,6,7].map(d=>`<button type="button" data-evo-days="${d}" aria-pressed="${state.days===d}">${d} days</button>`).join('')}</div></fieldset>
        <label class="evo-field"><span>Your electricity rate <small>optional</small></span><div class="evo-price"><b>€</b><input type="text" inputmode="decimal" id="evoPrice" placeholder="per kWh" value="${esc(state.price)}" autocomplete="off"></div></label>
        <p class="evo-model-facts" id="evoFacts"></p>
      </form><div class="evo-result" id="evoResult" aria-live="polite">${results()}</div></div>`;
  }

  function facts(){const m=find(state.model);return `${icons.gauge}<span><strong>WLTP</strong> · range ${span(m.range,'km')} · ${span(m.use,'kWh/100 km',1)}</span><a href="#range-${m.id}">View model${icons.arrow}</a>`;}

  function chart(){
    const list=[...MODELS].sort((a,b)=>b.range[1]-a.range[1]);
    const ticks=[0,250,500,750].map(t=>`<span style="left:${t/SCALE*100}%">${t} km</span>`).join('');
    return `<div class="evo-chart" role="list">${list.map(m=>`<button type="button" role="listitem" class="evo-row" data-evo-model="${m.id}" aria-pressed="${m.id===state.model}"><span class="evo-row-name"><small>${esc(m.brand)}</small>${esc(m.model)}</span><span class="evo-row-track"><i style="left:${m.range[0]/SCALE*100}%;width:${Math.max(.8,(m.range[1]-m.range[0])/SCALE*100)}%"></i><b style="width:${m.range[0]/SCALE*100}%"></b></span><span class="evo-row-value">${span(m.range,'km')}</span></button>`).join('')}<div class="evo-axis" aria-hidden="true"><span></span><span class="evo-axis-ticks">${ticks}</span><span></span></div></div>`;
  }

  function render(){
    return `<div class="support-page ev-ownership" id="evOwnership" data-support="ev-ownership"><div class="sp-wrap">
      <nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#electric-hub">Electric</a><span aria-hidden="true">/</span><span aria-current="page">Living with an electric car</span></nav>
      <section class="evo-hero" aria-labelledby="spTitle"><div class="evo-hero-copy">
        <p class="evo-pill"><span class="evo-pill-icon">${icons.bolt}</span><span>Living with an electric car</span></p>
        <h1 id="spTitle">Everyday electric.<br>Explained.</h1>
        <p class="evo-hero-description">How far you’ll go, how often you’ll charge and how your car is looked after. Plan a week with your car using the official range figures for ${MODELS.length} electric models.</p>
        <ul class="evo-assurance" aria-label="Electric ownership at Unicars"><li>${icons.gauge}<strong>Official WLTP range</strong></li><li>${icons.home}<strong>Charge at home</strong></li><li>${icons.wrench}<strong>EV servicing in Latsia</strong></li></ul>
        <div class="evo-hero-actions"><button type="button" class="evo-hero-btn is-primary" data-sp-scroll="evoPlannerTitle"><span>Plan your week</span><span class="evo-hero-btn-icon">${icons.arrow}</span></button><a class="evo-hero-btn" href="#electric"><span>Explore electric cars</span><span class="evo-hero-btn-icon">${icons.arrow}</span></a></div>
        <div class="evo-proof"><div class="evo-proof-brands" aria-hidden="true">${['volkswagen','skoda','cupra'].map(b=>`<span><img src="${esc(asset(`assets/brands/${b}.svg`))}" alt="" width="22" height="22"></span>`).join('')}</div><p class="evo-proof-pill" aria-label="High-voltage battery warranty of 8 years or 160,000 km, whichever comes first, on Volkswagen, Škoda and CUPRA electric models">${icons.battery}<span><strong>8 years or 160,000 km</strong> battery warranty</span></p></div>
      </div>
      <div class="evo-hero-visual"><video class="evo-hero-film" muted playsinline loop preload="none" poster="assets/ev-charging-poster.jpg" tabindex="-1" aria-hidden="true" data-src="assets/ev-charging-film.mp4" data-mobile-src="assets/ev-charging-film-mobile.mp4"></video>
        <p class="evo-hero-status" aria-hidden="true"><i></i>Charging at home</p>
        <div class="evo-hero-caption"><p>Charge where you park.</p><strong>Plug in tonight.<br>Wake up ready.</strong><span>Home charging at up to 11 kW on most of our electric models.</span></div></div></section>

      <section class="sp-block evo-plan" aria-labelledby="evoPlannerTitle"><div class="sp-section-heading"><h2 id="evoPlannerTitle">Will it fit my week?</h2><p>Tell us how you drive. We’ll show how often you’d charge and how much energy you’d use.</p></div>${planner()}
        <p class="evo-note">Estimates only, using each model’s shortest WLTP range and highest WLTP consumption. WLTP figures come from a standardised test; real-world range and consumption vary with speed, temperature, climate control, load and driving style. Wallbox time uses the week’s energy at 11 kW (three-phase) and 7.4 kW (single-phase), the maximum home wallbox rates listed in the CUPRA price list; your car and supply set the real speed.</p></section>

      <section class="sp-block" aria-labelledby="evoRangeTitle"><div class="evo-range-head"><div class="sp-section-heading"><h2 id="evoRangeTitle">Range across the line-up</h2><p>Combined WLTP range for each model’s versions. Select a model to plan with it.</p></div><div class="evo-range-key" aria-hidden="true"><span><i class="k-min"></i>Shortest version</span><span><i class="k-span"></i>Up to the longest</span></div></div>${chart()}</section>

      <section class="evo-care" aria-labelledby="evoCareTitle"><div class="sp-section-heading"><h2 id="evoCareTitle">Peace of mind, built in</h2><p>Support designed around electric ownership.</p></div>
        <div class="evo-care-grid">${[
          ['battery','8-year battery warranty','8 years or 160,000 km on the high-voltage battery, whichever comes first, as listed for Volkswagen, Škoda and CUPRA electric models.','#warranty','Warranty information'],
          ['shield','5-year factory warranty','All Volkswagen, Audi, SEAT and Škoda models: five years or 100,000 km, whichever comes first.','#warranty','Warranty booklets'],
          ['wrench','EV servicing & battery repair','A dedicated EV servicing area and Battery Repair Centre at our After-Sales Hub in Latsia.','#service','Service information'],
          ['road','24-hour roadside assistance','On 77 771 111, free throughout your car’s warranty.','#service','What’s covered']
        ].map(([i,t,d,href,cta])=>`<article><span class="sp-card-icon">${icons[i]}</span><h3>${t}</h3><p>${d}</p><a href="${href}">${cta}${icons.arrow}</a></article>`).join('')}</div></section>

      <section class="sp-dark evo-know" data-nav-tone="dark" aria-labelledby="evoKnow"><div class="sp-dark-copy"><p class="sp-eyebrow sp-eyebrow-light">Good to know</p><h2 id="evoKnow">Get more from every charge.</h2><p>A few things shape your real-world range and charging day to day.</p><div class="evo-know-actions">${link('Read the charging guide','#charging','primary','plug')}<a class="evh-text-link" href="#chargers">Find a charger${icons.arrow}</a></div></div>
        <ul class="evo-know-list">${[
          ['gauge','WLTP is a benchmark','It’s a standardised test for comparing cars. Your own range depends on speed, load, climate control and driving style.'],
          ['temp','Temperature matters','A very hot or cold battery can charge more slowly, and heating or air conditioning uses energy.'],
          ['home','Charge where you park','Topping up overnight at home means most days start with plenty of range.']
        ].map(([i,t,d])=>`<li><span>${icons[i]}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul></section>

      <section class="sp-related" aria-labelledby="spRelatedTitle"><h2 id="spRelatedTitle">Keep exploring electric</h2><div class="sp-related-grid cg-related">${[['electric-hub','Electric mobility hub','Start with the essentials','bolt'],['charging','Charging guide','Home, public and fast charging','plug'],['electric','Electric cars','Every electric model we sell','car'],['test-drive','Book a test drive','Try electric for yourself','wheel']].map(([r,t,d,i])=>`<a href="#${r}" class="sp-related-card">${icons[i]}<span><strong>${t}</strong><small>${d}</small></span>${icons.arrow}</a>`).join('')}</div></section>
      <p class="sp-source">Range and consumption are combined WLTP figures from each model’s Unicars price list; battery warranty as listed in the Volkswagen, Škoda and CUPRA price lists. Warranty, servicing and roadside information as published by Unicars, checked 9 December 2026. Audi Q4, Q6 and A6 e-tron price lists don’t publish range figures, so those models aren’t in the planner.</p>
    </div></div>`;
  }

  function refresh(scrollChart){
    const r=document.getElementById('evoResult');if(r)r.innerHTML=results();
    const f=document.getElementById('evoFacts');if(f)f.innerHTML=facts();
    document.querySelectorAll('[data-evo-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.evoModel===state.model));
    document.querySelectorAll('[data-evo-days]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.evoDays)===state.days));
    const t=document.getElementById('evoModel');if(t&&t.dataset.model!==state.model){t.dataset.model=state.model;t.innerHTML=trigger();}
    document.querySelectorAll('[data-evo-pick]').forEach(o=>o.setAttribute('aria-selected',o.dataset.evoPick===state.model));
  }

  // Hero film: loads only when visible, pauses off-screen, skipped for reduced motion and data saver.
  function heroFilm(){
    const v=document.querySelector('.evo-hero-film');if(!v)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const play=()=>{if(!v.src)v.src=matchMedia('(max-width: 800px)').matches?v.dataset.mobileSrc:v.dataset.src;v.muted=true;v.play().catch(()=>{});};
    if(!('IntersectionObserver' in window)){if(!reduced.matches)play();return;}
    new IntersectionObserver(([e],o)=>{if(!v.isConnected){o.disconnect();return;}if(e.isIntersecting){if(!reduced.matches&&!navigator.connection?.saveData)play();}else v.pause();},{threshold:.1}).observe(v);
  }

  window.renderUniEvOwnership=()=>{queueMicrotask(()=>{refresh();heroFilm();});return render();};
  window.uniEvOwnership={MODELS,state,plan,often};

  document.addEventListener('input',e=>{
    if(e.target.id==='evoDaily'){state.daily=Number(e.target.value);e.target.setAttribute('aria-valuetext',`${state.daily} kilometres`);const o=document.getElementById('evoDailyOut');if(o)o.textContent=`${state.daily} km`;refresh();}
    else if(e.target.id==='evoPrice'){state.price=e.target.value;refresh();}
  });
  // Branded model picker: a button that opens a listbox (ARIA select-only combobox pattern).
  const pick={
    els(){return {t:document.getElementById('evoModel'),panel:document.getElementById('evoPickPanel'),list:document.getElementById('evoPickList')};},
    opts(){return [...document.querySelectorAll('[data-evo-pick]')];},
    isOpen(){const {panel}=this.els();return panel&&!panel.hidden;},
    setActive(o){const {list}=this.els();this.opts().forEach(x=>x.classList.toggle('is-active',x===o));if(o){list.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'});}},
    open(){const {t,panel,list}=this.els();if(!t)return;panel.hidden=false;t.setAttribute('aria-expanded','true');list.focus({preventScroll:true});this.setActive(document.getElementById(`evoOpt-${state.model}`));},
    close(focus=true){const {t,panel}=this.els();if(!panel||panel.hidden)return;panel.hidden=true;t.setAttribute('aria-expanded','false');if(focus)t.focus({preventScroll:true});},
    choose(id){state.model=id;refresh();this.close();},
    typed:'',timer:0
  };
  document.addEventListener('keydown',e=>{
    if(e.target.id==='evoModel'&&['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();pick.open();return;}
    if(e.target.id!=='evoPickList')return;
    const opts=pick.opts(),cur=opts.findIndex(o=>o.classList.contains('is-active'));
    const go=i=>{e.preventDefault();pick.setActive(opts[Math.max(0,Math.min(opts.length-1,i))]);};
    if(e.key==='ArrowDown')go(cur+1);else if(e.key==='ArrowUp')go(cur-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(opts.length-1);
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(opts[cur])pick.choose(opts[cur].dataset.evoPick);}
    else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();pick.close();}
    else if(e.key==='Tab')pick.close(false);
    else if(e.key.length===1&&/\S/.test(e.key)){
      clearTimeout(pick.timer);pick.typed+=e.key.toLowerCase();pick.timer=setTimeout(()=>pick.typed='',600);
      const hit=opts.find(o=>{const m=find(o.dataset.evoPick);return `${m.model}`.toLowerCase().startsWith(pick.typed)||`${m.brand} ${m.model}`.toLowerCase().startsWith(pick.typed);});
      if(hit)pick.setActive(hit);
    }
  },true);
  document.addEventListener('focusout',e=>{if(e.target.id==='evoPickList'&&!document.getElementById('evoPick')?.contains(e.relatedTarget))pick.close(false);});
  document.addEventListener('mousemove',e=>{const o=e.target.closest?.('[data-evo-pick]');if(o&&!o.classList.contains('is-active'))pick.setActive(o);});
  document.addEventListener('click',e=>{
    if(!document.getElementById('evOwnership'))return;
    if(e.target.closest('#evoModel')){pick.isOpen()?pick.close():pick.open();return;}
    const o=e.target.closest('[data-evo-pick]');if(o){pick.choose(o.dataset.evoPick);return;}
    if(pick.isOpen()&&!e.target.closest('#evoPick'))pick.close(false);
    const d=e.target.closest('[data-evo-days]');if(d){state.days=Number(d.dataset.evoDays);refresh();return;}
    const m=e.target.closest('[data-evo-model]');
    if(m){state.model=m.dataset.evoModel;refresh();document.getElementById('evoPlannerTitle')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
  });
})();

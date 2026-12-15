(() => {
  // Car finance (#finance). Built on the support-page design system.
  // Published facts (unicars.com/gr/finance.php and /en/finance.php, checked 15 December 2026): flexible finance
  // programmes, in cooperation with the banks, for new Volkswagen, Audi, SEAT, CUPRA and Škoda cars. Unicars
  // publishes no rate, minimum deposit, term or bank name, so this page never states one.
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    sliders:svg('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>'),
    close:svg('<path d="m6 6 12 12M18 6 6 18"/>'),
    chat:svg('<path d="M4 5h16v11H10l-5 4v-4H4Z"/>'),
    check:svg('<path d="m5 12 5 5L20 7"/>'),
    chevron:svg('<path d="m6 9 6 6 6-6"/>'),
    tag:svg('<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>'),
    car:svg('<path d="m4 11 2-5h12l2 5M3 11h18v6H3Zm2 6v2m14-2v2M6.5 14h2m7 0h2"/>'),
    star:svg('<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z"/>'),
    pin:svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>')
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const BRANDS=[['Volkswagen','volkswagen'],['Audi','audi'],['Škoda','skoda'],['CUPRA','cupra'],['SEAT','seat']];
  const ask=(label,kind,planned='')=>`<button type="button" class="button ${kind} sp-button" data-fin-enquiry="${planned}"><span>${label}</span><span class="action-icon">${icons.chat}</span></button>`;
  const state={brand:'Volkswagen',car:'',version:'',deposit:null,depositSet:false,years:5,rate:'',used:false};
  let core,cars=[],loading;

  const FAQS=[
    ['Which cars can I finance?','New Volkswagen, Audi, SEAT, CUPRA and Škoda cars. If you’re interested in an eHub or approved used car, send us its details and we’ll tell you what’s possible.'],
    ['What interest rate will I pay?','The bank sets it, so we don’t publish a rate here. Ask for a written quote for your car, deposit and repayment period, then add its rate to the planner.'],
    ['Is the planner a finance offer?','No. It’s an estimate based on the figures you enter. It leaves out bank fees, insurance and any other charges. The bank’s written quote is the one to rely on.'],
    ['Can I apply for finance on this page?','Not here. Your request goes to the Unicars team as an enquiry. It isn’t a credit application.'],
    ['Do the car prices include VAT and registration?','The price note under your selected car lists what’s included. Optional extras cost more, and Unicars confirms the final price.']
  ];

  function shell(){
    return `<div class="support-page finance-page" id="financePage" data-support="finance"><div class="sp-wrap">
      <nav class="sp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#cars">Explore vehicles</a><span aria-hidden="true">/</span><span aria-current="page">Car finance</span></nav>
      <section class="sp-hero" aria-labelledby="spTitle"><div>
        <p class="sp-eyebrow">Car finance</p>
        <h1 id="spTitle">Spread the cost<br>of your new car.</h1>
        <p class="sp-description">Unicars works with banks to offer flexible finance for new Volkswagen, Audi, SEAT, CUPRA and Škoda cars. Plan your figures, then ask what’s available for the car you want.</p>
        <div class="sp-actions"><button type="button" class="button primary sp-button" data-sp-scroll="finPlannerTitle"><span>Plan your figures</span><span class="action-icon">${icons.sliders}</span></button>${ask('Ask about finance','secondary')}</div>
        <p class="sp-hero-note">Finance is subject to the bank’s approval and terms.</p>
      </div><figure class="sp-hero-photo fin-hero-photo"><div><img src="assets/smart-hero-poster.jpg" alt="Electric Škoda parked outside a stone-walled villa" width="2560" height="1440" fetchpriority="high"></div><figcaption><span>In cooperation with the banks</span><strong>Finance for new cars</strong></figcaption></figure></section>

      <section class="sp-block fin-plan" aria-labelledby="finPlannerTitle"><div class="sp-section-heading"><h2 id="finPlannerTitle">How much would you finance?</h2><p>Choose a car, then set your deposit and how long you’d like to repay.</p></div>
        <div id="finPlanner"><div class="fin-loading" role="status">Loading current prices…</div></div>
        <p class="fin-note">This is an estimate, not a finance offer. It assumes a fixed rate and equal monthly payments, and leaves out bank fees and insurance. The bank decides the deposit, repayment period and rate.</p></section>

      <section class="sp-block" aria-labelledby="finSteps"><div class="sp-section-heading"><h2 id="finSteps">From your first question to the keys</h2></div><ol class="sp-steps">${[
        ['Pick your car','Choose a model and version, or ask us to help you narrow it down.'],
        ['Ask the team','Tell us your deposit and how long you’d like to repay. We’ll explain the programmes available for that car.'],
        ['Get the bank’s decision','The bank reviews your application and confirms the rate, fees and terms in writing before you sign.']
      ].map(([t,d],i)=>`<li><span>${i+1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>

      <section class="sp-dark" data-nav-tone="dark" aria-labelledby="finAsk"><div class="sp-dark-copy"><h2 id="finAsk">Six things to check before you sign.</h2><p>Two offers with the same monthly payment can cost very different amounts. These questions show you why.</p>${ask('Ask about finance','primary')}</div>
        <ul class="sp-check-list">${[
          'What is the APR, including all fees?',
          'Is the rate fixed, or can it change?',
          'How much will I repay in total?',
          'Who owns the car until the last payment?',
          'Can I repay early, and what does it cost?',
          'Which insurance do I need to have?'
        ].map(t=>`<li>${icons.check}<span>${t}</span></li>`).join('')}</ul></section>

      <section class="sp-faqs" aria-labelledby="spFaqTitle"><div class="sp-faq-intro"><h2 id="spFaqTitle">Finance questions</h2><p>What we can tell you now, and what the bank confirms.</p></div><div class="sp-faq-list">${FAQS.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}<span>${icons.chevron}</span></summary><p>${a}</p></details>`).join('')}</div></section>

      <section class="sp-related" aria-labelledby="spRelatedTitle"><h2 id="spRelatedTitle">Keep looking</h2><div class="sp-related-grid fin-related">${[['prices','Price lists','Prices and brochures by brand','tag'],['cars','All new models','Compare the full range','car'],['available','eHub cars','Available cars and offers','star'],['showrooms','Showrooms','Talk it through in person','pin']].map(([r,t,d,i])=>`<a href="#${r}" class="sp-related-card">${icons[i]}<span><strong>${t}</strong><small>${d}</small></span>${icons.arrow}</a>`).join('')}</div></section>
      <p class="sp-source">Finance information as published on the Unicars finance page, checked 15 December 2026. Car prices come from the current Unicars price lists.</p>
    </div></div>`;
  }

  const car=()=>cars.find(c=>c.id===state.car);
  const version=()=>car()?.versions.find(v=>v.id===state.version);
  const result=()=>core.plan({price:version().price,deposit:state.deposit,years:state.years,rate:core.parseRate(state.rate)});

  function choose({brand,id,versionId}){
    if(brand&&brand!==state.brand){state.brand=brand;id=cars.find(c=>c.brand===brand)?.id;}
    const next=cars.find(c=>c.id===(id||state.car))||cars.find(c=>c.brand===state.brand)||cars[0];
    state.brand=next.brand;state.car=next.id;
    const sorted=[...next.versions].sort((a,b)=>a.price-b.price);
    state.version=(next.versions.find(v=>v.id===versionId)||sorted[0]).id;
    const price=version().price;
    state.deposit=state.depositSet?core.clampDeposit(state.deposit,price):core.exampleDeposit(price);
  }

  const select=(id,label,options,selected)=>`<label class="fin-field" for="${id}"><span>${label}</span><span class="fin-select"><select id="${id}">${options.map(([v,t])=>`<option value="${esc(v)}"${v===selected?' selected':''}>${esc(t)}</option>`).join('')}</select>${icons.chevron}</span></label>`;
  function carFields(){
    const models=cars.filter(c=>c.brand===state.brand);
    return select('finModel','Model',models.map(c=>[c.id,`${c.model} · from ${core.euro(c.price)}`]),state.car)
      +select('finVersion','Version',[...car().versions].sort((a,b)=>a.price-b.price).map(v=>[v.id,`${v.title} · ${core.euro(v.price)}`]),state.version);
  }

  function planner(){
    const price=version().price;
    return `<div class="fin-planner"><form class="fin-inputs" novalidate>
        <fieldset class="fin-field"><legend>Brand</legend><div class="fin-brands">${BRANDS.filter(([b])=>cars.some(c=>c.brand===b)).map(([b,logo])=>`<button type="button" data-fin-brand="${b}" aria-pressed="${b===state.brand}"><img src="assets/brands/${logo}.svg" alt="" width="34" height="24"><span>${b}</span></button>`).join('')}</div></fieldset>
        <div class="fin-car-fields" id="finCarFields">${carFields()}</div>
        <div class="fin-field"><label for="finDeposit"><span>Deposit</span><small id="finDepositShare"></small></label><div class="fin-money"><b aria-hidden="true">€</b><input type="text" id="finDeposit" inputmode="numeric" autocomplete="off" aria-describedby="finDepositShare" value="${state.deposit.toLocaleString('en-IE')}"></div><input type="range" id="finDepositRange" aria-label="Deposit in euros" min="0" max="${Math.round(price)}" step="100" value="${state.deposit}"></div>
        <fieldset class="fin-field"><legend>Years to repay</legend><div class="fin-years">${core.YEARS.map(y=>`<button type="button" data-fin-years="${y}" aria-label="${y} years" aria-pressed="${y===state.years}">${y}</button>`).join('')}</div></fieldset>
        <div class="fin-field"><label for="finRate"><span>Interest rate from your bank</span><small>optional</small></label><div class="fin-money"><input type="text" id="finRate" inputmode="decimal" autocomplete="off" placeholder="Annual rate" aria-describedby="finRateError" value="${esc(state.rate)}"><b aria-hidden="true">%</b></div><p class="fin-error" id="finRateError" role="alert" hidden>Enter a yearly rate between 0 and ${core.MAX_RATE}, for example the one on your bank’s quote.</p></div>
      </form><div class="fin-result"><div id="finCar"></div><div id="finResult" aria-live="polite"></div>${ask('Ask about this car','primary','plan')}</div></div>`;
  }

  function carCard(){
    const c=car(),v=version(),img=c.images[0];
    return `<a class="fin-car" href="#range-${esc(c.id)}"><span class="fin-car-photo is-${img.fit==='cover'?'cover':'contain'}"><img src="${esc(img.src)}" alt=""></span><span class="fin-car-copy"><strong>${esc(c.title)}</strong><span>${esc(v.title)}</span><b>${core.euro(v.price)}</b></span></a>${c.priceNote?`<p class="fin-price-note">${esc(c.priceNote)}</p>`:''}`;
  }

  function summary(){
    const p=result(),e=core.euro,pct=n=>Math.max(0,n/(p.total??p.price)*100).toFixed(2)+'%';
    if(!p.amount)return `<p class="fin-headline">Your deposit covers the full price.</p><p class="fin-sub">Lower it to see how finance would work.</p>`;
    const parts=[['deposit','Deposit',p.deposit],['amount','Amount to finance',p.amount]];
    if(p.interest!==null)parts.push(['interest','Interest',p.interest]);
    const head=p.monthly===null
      ?`<p class="fin-headline">You’d finance <strong>${e(p.amount)}</strong>.</p><p class="fin-sub">Add your bank’s interest rate to estimate the monthly payment.</p>`
      :`<p class="fin-headline">About <strong>${e(p.monthly)}</strong> a month.</p><p class="fin-sub">For ${p.years} years, at ${String(p.rate)}% a year.</p>`;
    return `${head}<div class="fin-bar" aria-hidden="true">${parts.filter(x=>x[2]>0).map(([k,,n])=>`<i class="is-${k}" style="width:${pct(n)}"></i>`).join('')}</div>
      <dl class="fin-figures">${parts.map(([k,l,n])=>`<div><dt><i class="is-${k}" aria-hidden="true"></i>${l}</dt><dd>${e(n)}</dd></div>`).join('')}${p.total===null?'':`<div class="is-total"><dt>Total you’d pay</dt><dd>${e(p.total)}</dd></div>`}</dl>`;
  }

  const $=id=>document.getElementById(id);
  function refresh({fields=false,from=''}={}){
    if(!$('finResult'))return;
    const price=version().price,bad=Number.isNaN(core.parseRate(state.rate));
    if(fields){$('finCarFields').innerHTML=carFields();}
    document.querySelectorAll('[data-fin-brand]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finBrand===state.brand)));
    document.querySelectorAll('[data-fin-years]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.finYears)===state.years)));
    const range=$('finDepositRange');range.max=Math.round(price);range.value=state.deposit;range.setAttribute('aria-valuetext',core.euro(state.deposit));
    range.style.setProperty('--fill',(state.deposit/price*100).toFixed(2)+'%');
    if(from!=='finDeposit')$('finDeposit').value=state.deposit.toLocaleString('en-IE');
    $('finDepositShare').textContent=`${Math.round(state.deposit/price*100)}% of the price`;
    $('finRate').setAttribute('aria-invalid',String(bad));$('finRateError').hidden=!bad;
    if(!from)$('finCar').innerHTML=carCard();
    $('finResult').innerHTML=summary();
  }

  // Enquiry pop-up: the plan on one side, the live "Unicars - Finance enquiries" Wix form on the other.
  // Deposit and years stay editable in the form, so the plan panel follows them.
  let planned=null,opener=null;
  function planRows(){
    const p=core.plan(planned),e=core.euro,rows=[['Listed price',e(p.price)],['Deposit',e(p.deposit)],['To finance',e(p.amount),'is-key']];
    if(p.monthly!==null)rows.push([`Estimate over ${p.years} years at ${p.rate}%`,`${e(p.monthly)} a month`]);
    return rows.map(([t,d,k=''])=>`<div class="${k}"><dt>${t}</dt><dd>${d}</dd></div>`).join('');
  }
  function story(){
    if(!planned)return `<span class="fin-story-photo is-cover"><img src="assets/car.webp" alt=""></span><div class="fin-story-copy"><h2>Let’s talk finance.</h2><ol><li>Send us a few details.</li><li>The team contacts you with the programmes available.</li><li>The bank reviews your application and confirms the terms.</li></ol></div>`;
    const c=car(),v=version(),img=c.images[0];
    return `<span class="fin-story-photo is-${img.fit==='cover'?'cover':'contain'}"><img src="${esc(img.src)}" alt=""></span><div class="fin-story-copy"><h2>${esc(c.title)}</h2><p>${esc(v.title)}</p><dl id="finStoryPlan">${planRows()}</dl><small>Estimate only. The bank confirms the rate and terms.</small></div>`;
  }
  function dialogNode(){
    let d=$('financeDialog');if(d)return d;
    d=document.createElement('dialog');d.id='financeDialog';d.setAttribute('aria-label','Ask about finance');document.body.append(d);
    // A click outside closes the pop-up only while nothing has been typed.
    d.addEventListener('click',e=>{if(e.target.closest('.fin-dialog-close,.uf-success a')||(e.target===d&&!d.dataset.touched))d.close();});
    d.addEventListener('close',()=>{document.body.classList.remove('dialog-open');d.replaceChildren();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
    const follow=e=>{
      if(e.isTrusted)d.dataset.touched='1';
      // Wix needs an international number, so a local eight-digit one gets Cyprus's code.
      if(e.type==='change'&&e.target.closest('.uf-role-phone')){
        const local=e.target.value.replace(/[\s-]/g,'');
        if(/^\d{8}$/.test(local)){e.target.value=`+357 ${local}`;e.target.dispatchEvent(new Event('input',{bubbles:true}));}
      }
      if(!planned||!e.target.closest('.uf-role-deposit,.uf-role-years'))return;
      const deposit=d.querySelector('.uf-role-deposit input'),years=parseInt(d.querySelector('.uf-role-years select')?.value,10);
      if(deposit)planned.deposit=core.clampDeposit(Number(deposit.value),planned.price);
      if(years)planned.years=years;
      if($('finStoryPlan'))$('finStoryPlan').innerHTML=planRows();
    };
    d.addEventListener('input',follow);d.addEventListener('change',follow);
    return d;
  }
  function openEnquiry(withPlan){
    const page=window.location.href,rate=core?core.parseRate(state.rate):null;
    planned=withPlan?{price:version().price,deposit:state.deposit,years:state.years,rate:Number.isFinite(rate)?rate:null}:null;
    const context=core?core.financeContext(withPlan?{car:car(),version:version(),result:result(),rate}:null,page):{page,applicant:'Myself'};
    const d=dialogNode();opener=document.activeElement;delete d.dataset.touched;
    d.innerHTML=`<div class="fin-dialog"><button type="button" class="fin-dialog-close" aria-label="Close" autofocus>${icons.close}</button><section class="fin-story${planned?' has-plan':''}">${story()}</section><div class="fin-dialog-form"><div data-wix-form="finance"></div></div></div>`;
    d.querySelector('[data-wix-form]').dataset.wixContext=JSON.stringify(context);
    document.body.classList.add('dialog-open');d.showModal();d.scrollTop=0;
  }
  window.addEventListener('hashchange',()=>{const d=$('financeDialog');if(d?.open)d.close();});

  const load=()=>loading||(loading=Promise.all([import('./finance-core.mjs'),import('./car-data.mjs').then(m=>m.range())]).then(([c,models])=>{core=c;cars=models.filter(m=>BRANDS.some(([b])=>b===m.brand));if(!cars.length)throw Error('No published cars');}).catch(error=>{loading=null;throw error;}));
  async function mount(){
    try{
      await load();const slot=$('finPlanner');if(!slot)return;
      choose({versionId:state.version});slot.innerHTML=planner();refresh();
    }catch{
      const slot=$('finPlanner');
      if(slot)slot.innerHTML=`<div class="fin-loading" role="alert"><p>Current prices couldn’t load, so the planner isn’t available right now.</p><button type="button" class="button secondary sp-button" data-fin-retry><span>Try again</span><span class="action-icon">${icons.arrow}</span></button></div>`;
    }
  }
  window.renderUniFinance=()=>{queueMicrotask(mount);return shell();};

  const inPage=e=>$('financePage')&&e.target.closest?.('#financePage');
  document.addEventListener('submit',e=>{if(e.target.closest('.fin-inputs'))e.preventDefault();});
  document.addEventListener('input',e=>{
    if(!inPage(e)||!core)return;const id=e.target.id;
    if(id==='finDeposit'||id==='finDepositRange'){state.deposit=core.clampDeposit(id==='finDeposit'?core.parseEuro(e.target.value):Number(e.target.value),version().price);state.depositSet=true;}
    else if(id==='finRate')state.rate=e.target.value;
    else return;
    state.used=true;refresh({from:id});
  });
  document.addEventListener('change',e=>{
    if(!inPage(e)||!core)return;const id=e.target.id;
    if(id==='finDeposit'){refresh({from:'blur'});return;}
    if(id==='finModel')choose({id:e.target.value});
    else if(id==='finVersion')choose({versionId:e.target.value});
    else return;
    state.used=true;refresh({fields:true});$(id)?.focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{
    if(!inPage(e))return;
    if(e.target.closest('[data-fin-retry]')){$('finPlanner').innerHTML='<div class="fin-loading" role="status">Loading current prices…</div>';mount();return;}
    const enquiry=e.target.closest('[data-fin-enquiry]');
    if(enquiry){openEnquiry(!!core&&!!version()&&(state.used||enquiry.dataset.finEnquiry==='plan'));return;}
    const brand=e.target.closest('[data-fin-brand]'),years=e.target.closest('[data-fin-years]');
    if(brand){choose({brand:brand.dataset.finBrand});state.used=true;refresh({fields:true});}
    else if(years){state.years=Number(years.dataset.finYears);state.used=true;refresh({from:'years'});}
  });
})();

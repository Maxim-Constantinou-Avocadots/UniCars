(() => {
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons={
    arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
    search:svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'),
    check:svg('<path d="m5 12 4 4L19 6"/>'),
    wrench:svg('<path d="M14 6a5 5 0 0 0-6 6l-5 5 4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4Z"/>'),
    shield:svg('<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>'),
    parts:svg('<path d="m12 3 9 5-9 5-9-5Zm-9 5v10l9 5 9-5V8M12 13v10"/>'),
    tag:svg('<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>'),
    phone:svg('<path d="M5 4h4l2 5-3 2a16 16 0 0 0 5 5l2-3 5 2v4c-8 2-18-8-15-15Z"/>'),
    external:svg('<path d="M14 3h7v7m0-7L10 14M10 4H4v16h16v-6"/>'),
    close:svg('<path d="m6 6 12 12M6 18 18 6"/>'),
    chevron:svg('<path d="m6 9 6 6 6-6"/>')
  };
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const official='https://www.unicars.com/gr/unicars-care-plan/';
  const action=(label,href,kind='secondary',icon='arrow',attributes='')=>`<a class="button ${kind} cp-button" href="${esc(href)}" ${attributes}><span>${label}</span><span class="action-icon">${icons[icon]}</span></a>`;
  const request=(label='Request a service',kind='secondary')=>`<button type="button" class="button ${kind} cp-button" data-care-enquiry><span>${label}</span><span class="action-icon">${icons.wrench}</span></button>`;
  const checker=(label='Check my plan',kind='primary')=>action(label,official+'#search-form',kind,'search','data-care-check target="_blank" rel="noopener"');
  let promise,data,core,selected='15k',chosen=false,openDialog=null,returnFocus=null;
  const load=()=>promise||(promise=Promise.all([
    fetch('data/care-plan.json',{cache:'no-store'}).then(response=>{if(!response.ok)throw Error('Care Plan unavailable');return response.json();}),
    import('./care-plan-core.mjs')
  ]).then(([content,module])=>{data=content;core=module;return data;}).catch(error=>{promise=null;throw error;}));
  window.renderUniCarePlan=()=>{queueMicrotask(mount);return `<section class="care-page" id="carePlan"><div class="cp-wrap cp-loading" role="status"><h1>Unicars Care Plan.</h1><p>Preparing your care options…</p></div></section>`;};
  function page(){
    const price=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(data.startingPrice);
    return `<div class="cp-wrap"><nav class="cp-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span>Support</span><span aria-hidden="true">/</span><span aria-current="page">Care Plan</span></nav><section class="cp-hero" aria-labelledby="careTitle"><div class="cp-hero-copy"><p class="cp-service-name">Unicars Care Plan</p><h1 id="careTitle">Your car.<br>Our care.</h1><p class="cp-hero-description">Maintenance packages from ${price}, with parts and labour included. Expert care for the journeys ahead.</p><div class="cp-hero-actions">${checker()}${request()}</div><p class="cp-hero-note">Check your registration for available packages and indicative prices. Terms and conditions apply.</p></div><figure class="cp-hero-picture"><div><img src="${esc(data.image)}" alt="Unicars technician inspecting a vehicle on a workshop lift" width="874" height="252" fetchpriority="high"></div><figcaption><span>Parts. Labour. Expertise.</span><strong>From ${price}</strong></figcaption></figure></section><section class="cp-benefits" aria-label="Care Plan benefits">${[
      ['parts','Parts & labour','Included in the package price.'],
      ['wrench','Certified expertise','Trained technicians and factory tools.'],
      ['shield',`${data.warrantyYears}-year work warranty`,'On maintenance work. Terms apply.'],
      ['tag',`${data.extraPartsDiscount}% off extra parts`,'For additional maintenance work. Terms apply.']
    ].map(([icon,title,body])=>`<div class="cp-benefit">${icons[icon]}<div><h2>${esc(title)}</h2><p>${esc(body)}</p></div></div>`).join('')}</section><section class="cp-packages" aria-labelledby="cpPackagesTitle"><header class="cp-section-heading"><div><h2 id="cpPackagesTitle">Know what’s included.</h2><p>Explore the service packages, then check what’s available for your car.</p></div></header><div class="cp-package-layout"><div class="cp-package-content"><div class="cp-package-tabs" role="tablist" aria-label="Service package types">${data.plans.map(plan=>`<button type="button" role="tab" id="cp-tab-${plan.id}" aria-controls="cpPackagePanel" aria-selected="${plan.id===selected}" tabindex="${plan.id===selected?0:-1}" data-care-plan="${plan.id}">${esc(plan.label)}</button>`).join('')}</div><div id="cpPackagePanel" role="tabpanel" tabindex="0" aria-labelledby="cp-tab-${selected}">${planContent()}</div></div><aside class="cp-vehicle-check"><span class="cp-check-symbol">${icons.search}</span><h3>The right plan starts<br>with your car.</h3><p>Your registration number helps Unicars find the packages and indicative prices available for your vehicle.</p>${checker('Check your vehicle')}<p class="cp-check-note">The service team confirms the appropriate package using your mileage and service history.</p></aside></div></section><section class="cp-visit"><div><h2>Ready for your next service?</h2><p>Send a request and our team will confirm the package, price and appointment.</p></div><div>${request('Request an appointment','primary')}${action(data.displayPhone,'tel:'+data.phone,'secondary','phone')}</div></section><section class="cp-faqs" aria-labelledby="cpQuestionsTitle"><div class="cp-faq-intro"><h2 id="cpQuestionsTitle">A little more clarity.</h2><p>Your Care Plan questions, answered.</p>${action('Talk to the care team','tel:'+data.phone,'secondary','phone')}</div><div class="cp-faq-list">${data.faqs.map(item=>`<details><summary>${esc(item.question)}<span>${icons.chevron}</span></summary><p>${esc(item.answer)}</p></details>`).join('')}</div></section><p class="cp-source-note">Care Plan information checked against Unicars’ published page on 4 December 2026. Package availability, prices and applicable terms are confirmed by Unicars for your vehicle.</p></div><dialog class="cp-check-dialog" id="careCheckDialog" aria-labelledby="careCheckTitle"><div class="cp-check-dialog-header"><div><h2 id="careCheckTitle">Check your Care Plan.</h2><p>Unicars’ secure registration checker.</p></div><button type="button" class="button secondary cp-close" data-care-close><span>Close checker</span><span class="action-icon">${icons.close}</span></button></div><iframe title="Official Unicars vehicle registration and maintenance package checker" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="cp-check-dialog-footer"><p>The checker has Greek and English options. Scroll within it to see your results and appointment form.</p>${action('Open full checker',data.checker.url,'secondary','external','target="_blank" rel="noopener"')}</div></dialog>`;
  }
  function planContent(){const plan=core.carePlanById(data.plans,selected);return `<div class="cp-package-description"><h3>${esc(plan.title)}</h3><p>${esc(plan.description)}</p></div><ul class="cp-included-list">${plan.items.map(item=>`<li>${icons.check}<span>${esc(item)}</span></li>`).join('')}</ul><p class="cp-package-qualification">The correct package and final price depend on your vehicle, mileage and service history.</p>`;}
  function selectPlan(root,id,focus=false){
    selected=core.carePlanById(data.plans,id).id;chosen=true;
    root.querySelectorAll('[data-care-plan]').forEach(tab=>{const active=tab.dataset.carePlan===selected;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus){tab.focus();tab.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'auto'});}});
    const panel=root.querySelector('#cpPackagePanel');panel.setAttribute('aria-labelledby','cp-tab-'+selected);panel.innerHTML=planContent();
  }
  function closeChecker(){if(!openDialog)return;const dialog=openDialog;openDialog=null;dialog.querySelector('iframe').removeAttribute('src');if(dialog.open)dialog.close();document.body.classList.remove('care-check-open');if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null;}
  function openChecker(root,control){const dialog=root.querySelector('#careCheckDialog');if(typeof dialog.showModal!=='function')return false;returnFocus=control;openDialog=dialog;dialog.querySelector('iframe').src=data.checker.url;dialog.showModal();document.body.classList.add('care-check-open');return true;}
  async function mount(){const root=document.getElementById('carePlan');if(!root)return;try{await load();if(!root.isConnected)return;selected=core.carePlanById(data.plans,selected).id;root.innerHTML=page();
    root.addEventListener('click',event=>{
      const tab=event.target.closest('[data-care-plan]');if(tab){selectPlan(root,tab.dataset.carePlan);return;}
      const check=event.target.closest('[data-care-check]');if(check){if(openChecker(root,check))event.preventDefault();return;}
      if(event.target.closest('[data-care-close]')){closeChecker();return;}
      if(event.target.closest('[data-care-enquiry]'))window.dispatchEvent(new CustomEvent('unicars:care-enquiry',{detail:core.carePlanRequest(chosen?core.carePlanById(data.plans,selected):null,window.location.href)}));
    });
    root.addEventListener('keydown',event=>{const tab=event.target.closest('[data-care-plan]');if(!tab||!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();selectPlan(root,core.nextCarePlanId(data.plans,selected,event.key),true);});
    const dialog=root.querySelector('#careCheckDialog');dialog.addEventListener('close',closeChecker);dialog.addEventListener('cancel',()=>closeChecker());dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeChecker();}});
  }catch{if(root.isConnected)root.innerHTML=`<div class="cp-wrap cp-load-error"><h1>Unicars Care Plan.</h1><p>The care information couldn’t load. You can still use the official vehicle checker or speak to Unicars.</p>${action('Open vehicle checker',official,'primary','search','target="_blank" rel="noopener"')}${action('Call the care team','tel:+35722880090','secondary','phone')}</div>`;}}
  window.addEventListener('hashchange',closeChecker);
})();

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import * as core from '../dist/care-plan-core.mjs';
const data=JSON.parse(fs.readFileSync('dist/data/care-plan.json'));

test('Care Plan preserves the published offer, contact and four package groups without inventing per-vehicle prices',()=>{
  assert.equal(data.startingPrice,179);assert.equal(data.warrantyYears,2);assert.equal(data.extraPartsDiscount,20);
  assert.equal(data.phone,'+35722880090');assert.deepEqual(data.plans.map(p=>p.id),['15k','30k','60k','brakes']);
  assert.ok(data.plans.every(p=>!('price' in p)));
  assert.match(data.plans[2].items.join(' '),/where applicable to the model/);
  assert.match(data.plans[2].items.join(' '),/where applicable to the engine/);
  assert.match(data.plans[0].items.join(' '),/where supported/);
  const media=JSON.parse(fs.readFileSync('wix/media-map.json'))[data.image];
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('dist/'+data.image)).digest('hex'),media.sha256);
});

test('Package tab keyboard navigation wraps and supports Home/End with safe unknown-ID fallback',()=>{
  assert.equal(core.nextCarePlanId(data.plans,'15k','ArrowLeft'),'brakes');
  assert.equal(core.nextCarePlanId(data.plans,'brakes','ArrowRight'),'15k');
  assert.equal(core.nextCarePlanId(data.plans,'30k','Home'),'15k');
  assert.equal(core.nextCarePlanId(data.plans,'15k','End'),'brakes');
  assert.equal(core.carePlanById(data.plans,'unknown').id,'15k');
});

test('Enquiries do not assume the initial tab is the right service, and chosen-package context asks for confirmation',()=>{
  const page='https://unicars-avocadots-0709.wix-site-host.com/#care';
  const general=core.carePlanRequest(null,page),chosen=core.carePlanRequest(data.plans[2],page);
  assert.ok(!general.message.includes('15,000'));assert.ok(chosen.message.includes('60,000 km'));assert.ok(chosen.message.includes('Please confirm'));
  assert.equal(chosen.page,page);assert.ok(!chosen.message.includes('179'));
});

function harness(){
  const listeners={},windowListeners={},dispatched=[];
  const iframe={removeAttribute(name){delete this[name];}};
  const dialog={open:false,listeners:{},querySelector:()=>iframe,showModal(){this.open=true;},close(){this.open=false;this.listeners.close?.();},addEventListener(key,fn){this.listeners[key]=fn;}};
  const panel={innerHTML:'',attrs:{},setAttribute(key,value){this.attrs[key]=value;}};
  const tabs=data.plans.map(p=>({dataset:{carePlan:p.id},attrs:{},tabIndex:0,setAttribute(k,v){this.attrs[k]=v;},focus(){this.focused=true;},scrollIntoView(){}}));
  const root={innerHTML:'',isConnected:true,addEventListener(key,fn){listeners[key]=fn;},querySelector(selector){return selector==='#careCheckDialog'?dialog:panel;},querySelectorAll(){return tabs;}};
  const bodyClasses=new Set();
  const context={window:{location:{href:'https://unicars-avocadots-0709.wix-site-host.com/#care'},addEventListener(key,fn){windowListeners[key]=fn;},dispatchEvent(event){dispatched.push(event);}},document:{getElementById:()=>root,body:{classList:{add:name=>bodyClasses.add(name),remove:name=>bodyClasses.delete(name)}}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},Intl,queueMicrotask(){}};
  const script=fs.readFileSync('dist/care-plan.js','utf8').replace(/\}\)\(\);\s*$/,'window.test={mount,page,planContent,selectPlan,configure(d,c){data=d;core=c;promise=Promise.resolve(d)}};})();');
  vm.runInNewContext(script,context);context.window.test.configure(data,core);
  return {ui:context.window.test,root,listeners,windowListeners,dispatched,iframe,dialog,panel,tabs,bodyClasses};
}

test('The page renders all package content and qualifications, FAQ answers and a dormant official checker',async()=>{
  const h=harness();await h.ui.mount();
  assert.match(h.root.innerHTML,/Your car/);assert.match(h.root.innerHTML,/From €179/);assert.ok(!h.root.innerHTML.includes('undefined'));
  assert.equal((h.root.innerHTML.match(/role="tab"/g)||[]).length,4);
  assert.equal((h.root.innerHTML.match(/<details>/g)||[]).length,data.faqs.length);
  assert.ok(!/<iframe[^>]+src=/.test(h.root.innerHTML));assert.equal(h.iframe.src,undefined);
  for(const plan of data.plans){h.ui.selectPlan(h.root,plan.id);for(const item of plan.items)assert.ok(h.panel.innerHTML.includes(core.escapeCarePlan(item)));}
  assert.ok(h.panel.innerHTML.includes('final price depend'));
});

test('Checker is loaded only on interaction and unloads on close or route changes, restoring focus',async()=>{
  const h=harness();await h.ui.mount();
  const control={isConnected:true,focus(){this.focused=true;}};
  let prevented=false;
  h.listeners.click({target:{closest:selector=>selector==='[data-care-check]'?control:null},preventDefault(){prevented=true;}});
  assert.ok(prevented);assert.equal(h.iframe.src,data.checker.url);assert.ok(h.dialog.open);assert.ok(h.bodyClasses.has('care-check-open'));
  h.windowListeners.hashchange();
  assert.equal(h.iframe.src,undefined);assert.equal(h.dialog.open,false);assert.equal(h.bodyClasses.size,0);assert.ok(control.focused);
});

test('Tab selection changes the enquiry context and unchosen requests remain general',async()=>{
  const h=harness();await h.ui.mount();
  const requestEvent={target:{closest:selector=>selector==='[data-care-enquiry]'?{}:null}};
  h.listeners.click(requestEvent);assert.ok(!h.dispatched[0].detail.message.includes('15,000'));
  const tab=h.tabs[2];h.listeners.click({target:{closest:selector=>selector==='[data-care-plan]'?tab:null}});
  h.listeners.click(requestEvent);assert.equal(h.dispatched[1].type,'unicars:care-enquiry');assert.match(h.dispatched[1].detail.message,/60,000/);
  assert.equal(h.panel.attrs['aria-labelledby'],'cp-tab-60k');
  h.listeners.keydown({target:{closest:()=>tab},key:'End',preventDefault(){}});
  assert.equal(h.panel.attrs['aria-labelledby'],'cp-tab-brakes');assert.ok(h.tabs[3].focused);
});

test('Plan and FAQ text is escaped; the frontend never requests arbitrary registration records',async()=>{
  assert.equal(core.escapeCarePlan('<script>"&'), '&lt;script&gt;&quot;&amp;');
  const h=harness();await h.ui.mount();
  assert.equal(data.checker.directCrossOriginLookup,false);assert.equal(data.checker.mode,'official-embedded-tool');
  const script=fs.readFileSync('dist/care-plan.js','utf8');assert.ok(!script.includes('lookup.php?reg='));assert.ok(!script.includes('localStorage'));
});

test('Care route and service enquiry bridge use the shared Wix form rather than the old placeholder page',()=>{
  const app=fs.readFileSync('dist/app.js','utf8'),index=fs.readFileSync('dist/index.html','utf8');
  assert.ok(app.includes("else if(id==='care'){html=window.renderUniCarePlan();}"));
  const bridge=app.slice(app.indexOf("window.addEventListener('unicars:care-enquiry'"),app.indexOf("window.addEventListener('unicars:product-enquiry'"));
  assert.match(bridge,/openRequest\('service'/);assert.match(bridge,/event.detail\?\.message/);
  assert.ok(index.includes('care-plan.css'));assert.ok(index.includes('care-plan.js'));
});

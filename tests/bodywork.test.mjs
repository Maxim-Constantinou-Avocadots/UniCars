import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import * as core from '../dist/bodywork-core.mjs';
const data=JSON.parse(fs.readFileSync('dist/data/bodywork.json'));

test('Bodywork uses the published dedicated workshop and original source photograph',()=>{
  assert.equal(data.workshop.phone,'+35722204192');
  assert.equal(data.workshop.address,'45A Tripoleos Str.');
  assert.equal(data.workshop.locality,'2235 Latsia, Nicosia');
  assert.deepEqual(data.workshop.hours[0].times,['07:30–13:00','13:30–16:15']);
  assert.deepEqual(data.workshop.hours[1].times,['07:30–13:45']);
  const media=JSON.parse(fs.readFileSync('wix/media-map.json'))[data.image];
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('dist/'+data.image)).digest('hex'),media.sha256);
  assert.equal(media.source,'https://www.unicars.com/gr/images/ohimage2.jpg');
});

test('Repair enquiries preserve the chosen concern without inventing a price or confirmed appointment',()=>{
  for(const concern of data.concerns){const request=core.bodyworkRequest(data,concern.id,'https://example.test/#bodywork');
    assert.ok(request.message.includes('Body & Paint'));assert.ok(request.message.includes(concern.request));
    assert.ok(request.message.includes('assessment'));assert.ok(request.message.includes('quote'));
    assert.ok(!request.message.includes('€'));assert.equal(request.page,'https://example.test/#bodywork');
  }
  const generic=core.bodyworkRequest(data,'unknown','#bodywork');
  assert.ok(generic.message.includes('advice about damage'));assert.ok(!generic.message.includes('accident'));
});

test('Directions lead to the verified body-and-paint address rather than the general workshop',()=>{
  const url=new URL(core.bodyworkDirections(data.workshop));
  assert.equal(url.origin,'https://www.google.com');assert.equal(url.searchParams.get('api'),'1');
  assert.match(url.searchParams.get('query'),/45A Tripoleos/);assert.match(url.searchParams.get('query'),/2235 Latsia/);
  assert.ok(!url.searchParams.get('query').includes('144 Yiannou'));
});

function harness(content=data){
  const handlers={},events=[],root={isConnected:true,innerHTML:'',addEventListener(key,fn){handlers[key]=fn;}};
  const context={window:{location:{href:'https://unicars-avocadots-0709.wix-site-host.com/#bodywork'},dispatchEvent(event){events.push(event);}},document:{getElementById:()=>root},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},queueMicrotask(){}};
  const code=fs.readFileSync('dist/bodywork.js','utf8').replace(/\}\)\(\);\s*$/,'window.test={mount,page,configure(d,c){data=d;core=c;promise=Promise.resolve(d)}};})();');
  vm.runInNewContext(code,context);context.window.test.configure(content,core);
  return {ui:context.window.test,root,handlers,events};
}

test('The page renders real repair categories, direct contact, hours and conditional courtesy-car advice',async()=>{
  const h=harness();await h.ui.mount();const html=h.root.innerHTML;
  assert.match(html,/Bodywork\.<br>Done with care/);assert.ok(!html.includes('undefined'));
  assert.ok(!html.includes('navigation prototype'));assert.ok(html.includes('tel:'+data.workshop.phone));
  for(const concern of data.concerns)assert.ok(html.includes(core.escapeBodywork(concern.title)));
  assert.ok(html.includes('Courtesy')||html.includes('courtesy'));assert.ok(html.includes('availability and arrangements'));
  assert.equal((html.match(/<details>/g)||[]).length,5);
  assert.ok(html.includes('target="_blank" rel="noopener"'));assert.ok(html.includes('45A Tripoleos'));
});

test('Each repair action sends its own context to the shared Wix enquiry flow',async()=>{
  const h=harness();await h.ui.mount();
  for(const id of ['',...data.concerns.map(c=>c.id)])h.handlers.click({target:{closest:()=>({dataset:{bodyworkEnquiry:id}})}});
  assert.equal(h.events.length,4);
  for(const event of h.events){assert.equal(event.type,'unicars:bodywork-enquiry');assert.match(event.detail.message,/Body & Paint/);assert.ok(event.detail.page.endsWith('#bodywork'));}
  assert.match(h.events[3].detail.message,/following an accident/);
});

test('External text stays escaped and bodywork gets a dedicated renderer in the shared site frame',async()=>{
  const copy=structuredClone(data);copy.concerns[0].description='<script>alert("unsafe")</script>';
  const h=harness(copy);await h.ui.mount();assert.ok(!h.root.innerHTML.includes('<script>'));assert.ok(h.root.innerHTML.includes('&lt;script&gt;'));
  const app=fs.readFileSync('dist/app.js','utf8'),index=fs.readFileSync('dist/index.html','utf8');
  assert.ok(app.includes("else if(id==='bodywork'){html=window.renderUniBodywork();}"));
  const bridge=app.slice(app.indexOf("window.addEventListener('unicars:bodywork-enquiry'"),app.indexOf("window.addEventListener('unicars:care-enquiry'"));
  assert.match(bridge,/openRequest\('service'/);assert.match(bridge,/event.detail\?\.message/);
  assert.ok(index.includes('bodywork.js'));assert.ok(index.includes('bodywork.css'));
});

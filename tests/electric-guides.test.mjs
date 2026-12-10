import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const context={window,document:{addEventListener(){},querySelectorAll:()=>[],getElementById:()=>null},queueMicrotask(){},fetch:()=>new Promise(()=>{})};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/electric-guides.js','utf8'),context);
 return window;
}
const app=readFileSync('dist/app.js','utf8');
const routes=new Set([...app.matchAll(/id==='([a-z-]+)'/g)].map(m=>m[1]).concat(['electric','hybrid','warranty','service','charging-faq']));

test('Electric guides is a designed hub, not the placeholder',()=>{
 const w=load(),html=w.renderUniElectricGuides();
 assert.match(app,/id==='electric-guides'\)\{html=window\.renderUniElectricGuides\(\);\}/);
 assert.doesNotMatch(html,/Guides category preview|scope-destinations|undefined/);
 assert.match(html,/Electric,<br>explained\./);
 assert.equal((html.match(/class="evg-card"/g)||[]).length,w.uniElectricGuides.GUIDES.length);
 assert.equal((html.match(/data-evg-topic-btn=/g)||[]).length,4);
 assert.match(readFileSync('dist/index.html','utf8'),/electric-guides\.js/);
});

test('Every guide links to a route that exists',()=>{
 const {GUIDES,DRIVES}=load().uniElectricGuides;
 for(const g of GUIDES)assert.ok(routes.has(g[6]),`missing route ${g[6]}`);
 for(const d of DRIVES)assert.ok(routes.has(d.route)&&d.cta,`drive ${d.key}`);
});

test('Drive types match the catalogue and example models are genuine',()=>{
 const {DRIVES}=load().uniElectricGuides;
 const lib=JSON.parse(readFileSync('dist/data/vehicle-library.json','utf8'));
 const models=Array.isArray(lib)?lib:lib.models;
 for(const d of DRIVES){
  const m=models.find(x=>x.id===d.example);
  assert.ok(m,`example ${d.example}`);
  assert.ok((m.powertrains||[m.powertrain]).includes(d.key),`${d.example} is not ${d.key}`);
  assert.ok(models.some(x=>(x.powertrains||[]).includes(d.key)),`no ${d.key} models`);
 }
 // the Golf price list publishes a full hybrid (HEV)
 assert.match(JSON.parse(readFileSync('dist/data/documents/newgolf.json','utf8')).pages.map(p=>p.text||'').join(' '),/Hybrid\s*\(HEV\)/);
});

test('Shared facts match the source pages they repeat',()=>{
 const charging=readFileSync('dist/charging-guide.js','utf8'),own=readFileSync('dist/ev-ownership.js','utf8');
 assert.match(charging,/11 kW on most of our electric models/);
 assert.match(charging,/DC fast-charging hubs in Nicosia/);
 assert.equal((charging.match(/\['[^']+\?','/g)||[]).length,7);
 assert.match(own,/8 years or 160,000 km on the high-voltage battery/);
 assert.match(own,/Battery Repair Centre at our After-Sales Hub in Latsia/);
});

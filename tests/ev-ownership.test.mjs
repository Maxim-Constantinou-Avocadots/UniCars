import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const context={window,document:{addEventListener(){},getElementById:()=>null,querySelectorAll:()=>[]},queueMicrotask(){},matchMedia:()=>({matches:false})};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/ev-ownership.js','utf8'),context);
 return window;
}
const docText=name=>JSON.parse(readFileSync(`dist/data/documents/${name}.json`,'utf8')).pages.map(p=>p.text||'').join('\n').replace(/\s+/g,' ');

test('Living with an electric car is a designed page with a planner',()=>{
 const w=load(),html=w.renderUniEvOwnership();
 assert.match(html,/id="evOwnership"/);
 assert.match(html,/Will it fit my week\?/);
 assert.match(html,/id="evoModel"/);
 assert.equal((html.match(/data-evo-model=/g)||[]).length,w.uniEvOwnership.MODELS.length);
});

test('Range figures match the published WLTP values',()=>{
 const models=load().uniEvOwnership.MODELS;
 const files={'volkswagen-id-3-neo':'id3neo','volkswagen-id-4':'id4','skoda-elroq':'elroq','cupra-born':'cupra_born','volkswagen-id-polo':'id-polo'};
 for(const [id,file] of Object.entries(files)){
  const m=models.find(x=>x.id===id),t=docText(file);
  for(const km of m.range)assert.ok(t.includes(String(km)),`${id} ${km}`);
  assert.match(t,/8-year or 160 000 km warranty whichever comes first, on high[\s•]*voltage[\s•]*battery/);
 }
});

test('The planner is conservative and scales with distance',()=>{
 const w=load(),{state,plan}=w.uniEvOwnership;
 Object.assign(state,{model:'volkswagen-id-3-neo',daily:40,days:5,price:''});
 let p=plan();
 assert.equal(p.weekly,200);
 assert.equal(p.daysPerCharge,Math.floor(410/40));
 assert.equal(Math.round(p.energy[1]*10)/10,28.8);
 assert.equal(p.cost,null);
 assert.equal(Math.round(p.hours[0]*100)/100,Math.round(p.energy[1]/11*100)/100);
 assert.equal(Math.round(p.hours[1]*100)/100,Math.round(p.energy[1]/7.4*100)/100);
 assert.match(docText('cupra_born'),/7,4kW for 1-phase, 11kW for 3-phase/);
 state.price='0.30';
 assert.equal(plan().cost[1].toFixed(2),'8.64');
 Object.assign(state,{daily:200,price:''});
 assert.equal(plan().daysPerCharge,2);
});

test('Router sends #ev-ownership to the module',()=>{
 assert.match(readFileSync('dist/app.js','utf8'),/else if\(id==='ev-ownership'\)\{html=window\.renderUniEvOwnership\(\);\}/);
});

test('Charging frequency reads as plain English',()=>{
 const {often}=load().uniEvOwnership;
 assert.equal(often(1,5),'every evening you drive');
 assert.equal(often(2,5),'two or three times a week');
 assert.equal(often(3,6),'about twice a week');
 assert.equal(often(5,7),'once or twice a week');
 assert.equal(often(7,7),'about once a week');
 assert.equal(often(10,5),'about once every 2 weeks');
 for(let d=1;d<=60;d++)for(const days of [5,6,7])assert.doesNotMatch(often(d,days),/\b1 times\b|undefined/);
});

test('Model picker is a branded listbox with every planner model',()=>{
 const w=load(),html=w.renderUniEvOwnership();
 assert.doesNotMatch(html,/<select/);
 assert.match(html,/id="evoModel"[^>]*aria-haspopup="listbox"/);
 assert.equal((html.match(/role="option"/g)||[]).length,w.uniEvOwnership.MODELS.length);
 assert.equal((html.match(/role="group"/g)||[]).length,4);
 for(const m of w.uniEvOwnership.MODELS)assert.match(html,new RegExp(`assets/range/${m.id}\\.webp`));
 assert.match(readFileSync('dist/ev-ownership.css','utf8'),/\.evo-seg button\{--button-radius:8px/);
});

test('Hero follows the homepage layout with a mapped, looping charging film',()=>{
 const html=load().renderUniEvOwnership();
 assert.match(html,/class="evo-hero"/);
 assert.match(html,/class="evo-pill"/);
 assert.equal((html.match(/<li>[^]*?<strong>/g)||[]).length>=3,true);
 assert.match(html,/<video class="evo-hero-film" muted playsinline loop preload="none" poster="assets\/ev-charging-poster\.jpg"[^>]*data-src="assets\/ev-charging-film\.mp4" data-mobile-src="assets\/ev-charging-film-mobile\.mp4"/);
 assert.match(html,/8 years or 160,000 km/);
 const media=JSON.parse(readFileSync('wix/media-map.json','utf8'));
 for(const f of ['ev-charging-film.mp4','ev-charging-film-mobile.mp4','ev-charging-poster.jpg']){
  const item=media['assets/'+f];
  assert.ok(item&&item.status==='READY'&&item.url.startsWith('https://'),f);
 }
 const src=JSON.parse(readFileSync('dist/assets/ev-charging-film.source.json','utf8'));
 assert.match(src.processing,/Seamless/);
 const css=readFileSync('dist/ev-ownership.css','utf8');
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.evo-hero-copy>\*/);
});

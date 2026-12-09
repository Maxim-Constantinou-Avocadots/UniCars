import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const context={window,document:{addEventListener(){},getElementById:()=>null},queueMicrotask(){}};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/charging-guide.js','utf8'),context);
 return window;
}
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

test('The charging guide replaces the placeholder with published facts',()=>{
 const html=load().renderUniCharging('charging');
 assert.doesNotMatch(html,/demonstrates how a specific menu label/);
 const t=text(html);
 for(const fact of ['Type 2','CCS','pcharge','70 071 071','9 Megaron Street','Open 24/7','100–130 km','150–200 km','first come, first served'])assert.ok(t.includes(fact),fact);
 assert.match(html,/href="#chargers"/);
});

test('Model figures match the published price lists',()=>{
 const raw=name=>JSON.parse(readFileSync(`dist/data/documents/${name}.json`,'utf8')).pages.map(p=>p.text||'').join('\n');
 const w=load(),models=w.uniChargingModels;
 const files={'volkswagen-id-3-neo':'id3neo','volkswagen-id-4':'id4','cupra-born':'cupra_born','audi-e-tron-gt':'etrongt','cupra-raval':'raval'};
 for(const [id,file] of Object.entries(files)){
  const m=models.find(x=>x.id===id),doc=raw(file).replace(/\s+/g,' ');
  const ac=doc.match(/Maximum AC Charging power[^0-9]*(\d+)/i);
  assert.equal(Number(ac[1]),m.ac,`${id} AC`);
  const bat=doc.split('Net battery capacity (kWh)')[1].split(/[A-Z][a-z]{3,}/)[0].match(/\d+/g).map(Number);
  assert.equal(Math.min(...bat),m.battery[0],`${id} battery min`);assert.equal(Math.max(...bat),m.battery[1],`${id} battery max`);
 }
 assert.equal(w.uniChargingFullAc(models.find(x=>x.id==='volkswagen-id-3-neo')),'4.5–7 h');
});

test('Both charging menu links route to the guide',()=>{
 const app=readFileSync('dist/app.js','utf8');
 assert.match(app,/else if\(id==='charging'\|\|id==='charging-faq'\)\{html=window\.renderUniCharging\(id\);\}/);
});

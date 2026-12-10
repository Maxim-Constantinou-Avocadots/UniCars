import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const context={window,document:{addEventListener(){},getElementById:()=>null},queueMicrotask(){},matchMedia:()=>({matches:false})};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/electric-hub.js','utf8'),context);
 return window;
}

test('The electric hub is a designed page, not the generic placeholder',()=>{
 const html=load().renderUniElectricHub();
 assert.match(html,/id="electricHub"/);
 assert.match(html,/Electric,<br>made clearer\./);
 for(const href of ['#electric','#charging','#chargers','#test-drive','#service','#warranty'])assert.ok(html.includes(`href="${href}"`),href);
 assert.doesNotMatch(html,/scope-destinations|ev-ownership|electric-guides/);
});

test('The range uses every electric model and its lowest electric price',()=>{
 const data=JSON.parse(readFileSync('dist/data/vehicle-library.json','utf8'));
 const list=load().uniElectricHubModels(data);
 assert.equal(list.length,data.models.filter(m=>m.powertrains.includes('electric')).length);
 const polo=list.find(m=>m.model==='ID. Polo');
 const expected=Math.min(...data.models.find(m=>m.id===polo.id).versions.filter(v=>v.powertrain==='electric').map(v=>v.price));
 assert.equal(polo.price,expected);
 assert.equal(list[0].price,Math.min(...list.map(m=>m.price)));
 const golf=data.models.find(m=>m.model==='Golf');
 assert.ok(!list.some(m=>m.id===golf.id));
});

test('Router sends #electric-hub to the hub module',()=>{
 const app=readFileSync('dist/app.js','utf8');
 assert.match(app,/else if\(id==='electric-hub'\)\{html=window\.renderUniElectricHub\(\);\}/);
 assert.match(readFileSync('dist/index.html','utf8'),/electric-hub\.js/);
});

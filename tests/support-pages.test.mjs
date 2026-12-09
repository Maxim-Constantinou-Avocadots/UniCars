import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const context={window,document:{addEventListener(){}},matchMedia:()=>({matches:false})};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/support-pages.js','utf8'),context);
 return window;
}
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

test('Each support menu page renders a designed page, not a placeholder',()=>{
 const w=load();
 for(const id of ['service','parts','warranty','recalls']){
  const html=w.renderUniSupport(id);
  assert.match(html,/class="support-page"/,id);
  assert.match(html,/<h1 id="spTitle">/,id);
  assert.doesNotMatch(html,/navigation prototype|will appear here|live page will/i,id);
  assert.match(html,/More support for your car/,id);
  assert.ok(!html.includes(`href="#${id}" class="sp-related-card"`),`${id} links to itself`);
 }
});

test('Published facts are preserved',()=>{
 const w=load();
 const service=text(w.renderUniSupport('service'));
 for(const fact of ['ISO 9001:2015','Two-year guarantee','77 771 111','€150,000','19 October 2020','07:30–13:00','up to 60 minutes'])assert.ok(service.includes(fact),fact);
 const warranty=w.renderUniSupport('warranty');
 assert.ok(text(warranty).includes('100,000'));
 for(const file of ['vw','audi','seat','cupra','skoda','vwc'])assert.ok(warranty.includes(`https://www.unicars.com/gr/images/war/${file}.pdf`),file);
 const recalls=w.renderUniSupport('recalls');
 for(const url of ['https://product-pass.online/recall','https://www.unicars.com/en/takata.php','https://www.unicars.com/en/certificaterequestEN.php','https://recallactions.skoda-auto.com/004/en-com'])assert.ok(recalls.includes(url),url);
 assert.ok(text(recalls).includes('22 880 080')&&text(recalls).includes('€25'));
 assert.ok(text(w.renderUniSupport('parts')).includes('Two-year warranty'));
});

test('Requests use the live request forms and are not described as bookings',()=>{
 const w=load();
 assert.match(w.renderUniSupport('service'),/data-action="service"/);
 assert.match(w.renderUniSupport('parts'),/data-action="parts"/);
 assert.match(w.renderUniSupport('warranty'),/data-action="warranty"/);
 assert.doesNotMatch(text(w.renderUniSupport('service')),/booking (is )?confirmed|confirmed booking/i);
});

test('Router sends the four routes to the support module',()=>{
 const app=readFileSync('dist/app.js','utf8');
 assert.match(app,/else if\(\['service','parts','recalls','warranty'\]\.includes\(id\)\)\{context=id==='service'\?'service':'';html=window\.renderUniSupport\(id\);\}/);
 const index=readFileSync('dist/index.html','utf8');
 assert.match(index,/support-pages\.js/);assert.match(index,/support-pages\.css/);
});

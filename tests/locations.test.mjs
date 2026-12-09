import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};const context={window,queueMicrotask(){},document:{addEventListener(){},getElementById:()=>null},matchMedia:()=>({matches:false}),encodeURIComponent};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/contact.js','utf8'),Object.assign(context,{document:{...context.document,addEventListener(){}}}));
 vm.runInContext(readFileSync('dist/locations.js','utf8'),context);
 return window;
}

test('Every Visit Us city route renders its published locations',()=>{
 const w=load();
 for(const city of ['Nicosia','Limassol','Larnaca','Paphos','Paralimni']){
  const html=w.renderUniLocations('locations',city);
  const expected=w.uniCarsContactLocations.filter(l=>l.city===city);
  assert.ok(expected.length,city);
  for(const l of expected){assert.ok(html.includes(l.name.replace('&','&amp;')),l.name);assert.ok(html.includes(l.address),l.address);}
  assert.ok(html.includes(`Unicars<br>${city}.`));
  assert.ok(!html.includes('Location selection is demonstrated'));
 }
});

test('Showrooms and service centres routes filter by location type',()=>{
 const w=load();
 const sales=w.renderUniLocations('showrooms');
 assert.ok(sales.includes('Zakaki showroom'));assert.ok(!sales.includes('Zakaki workshop'));
 const service=w.renderUniLocations('centres');
 assert.ok(service.includes('Zakaki workshop'));assert.ok(!service.includes('Zakaki showroom'));
 assert.equal(w.uniLocationsTest.routeState('locations','Atlantis').city,'all');
});

test('A city without a workshop points to the nearest one instead of an empty page',()=>{
 const w=load();
 const html=w.renderUniLocations('centres','Paralimni');
 assert.ok(html.includes('No workshop in Paralimni'));
 assert.ok(html.includes('Aradippou workshop'));
});

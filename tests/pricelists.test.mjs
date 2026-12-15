import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import * as core from '../dist/pricelists-core.mjs';
const read = file => JSON.parse(fs.readFileSync(`dist/data/${file}`));
const data=read('pricelists.json'), source=read('source/pricelists-en.json');

test('Price lists cover every active English-page model and every original PDF, including the two new models', () => {
  assert.equal(data.models.length,67);
  assert.equal(new Set(data.models.map(m=>m.id)).size,67);
  assert.deepEqual(data.models.map(m=>[m.sourceTitle,m.source]),source.models.map(m=>[m.title,m.source]));
  assert.equal(new Set(data.models.map(m=>m.document)).size,66);
  for(const m of data.models) {
    const bytes=fs.readFileSync('dist/'+m.document);
    assert.equal(bytes.length,m.documentBytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),m.documentSha256);
    assert.equal(m.documentSha256,source.documents.find(d=>d.url===m.source).sha256);
    assert.ok(fs.existsSync('dist/'+m.image));
  }
  assert.equal(data.models.find(m=>m.id==='skoda-epiq').price,27900);
  assert.equal(data.models.find(m=>m.id==='audi-a6-allroad').price,88900);
  assert.equal(data.models.find(m=>m.id==='cupra-leon').price,32400);
});

test('Brand, vehicle type, search and budget filters combine; punctuation and accents do not prevent matches', () => {
  assert.equal(core.filterPriceLists(data.models,{brand:'Volkswagen'}).length,22);
  assert.equal(core.filterPriceLists(data.models,{brand:'Audi'}).length,19);
  assert.equal(core.filterPriceLists(data.models,{query:'Skoda Epiq'})[0].id,'skoda-epiq');
  assert.equal(core.filterPriceLists(data.models,{query:'ID3 Neo'})[0].id,'volkswagen-id-3-neo');
  assert.ok(core.filterPriceLists(data.models,{brand:'Škoda',category:'cars',budget:30000}).every(m=>m.brand==='Škoda'&&m.category==='cars'&&m.price<=30000));
  assert.equal(core.filterPriceLists(data.models,{query:'not-a-model'}).length,0);
  assert.equal(core.filterPriceLists(data.models,{category:'vans'}).length,9);
});

test('Price and alphabetical sorting are stable and never mutate the original source order', () => {
  const ids=data.models.map(m=>m.id);
  for(const [sort,direction] of [['price-low',1],['price-high',-1]]) {
    const models=core.filterPriceLists(data.models,{sort});
    for(let i=1;i<models.length;i++)assert.ok((models[i].price-models[i-1].price)*direction>=0);
  }
  assert.deepEqual(data.models.map(m=>m.id),ids);
  const names=core.filterPriceLists(data.models,{sort:'name'}).map(m=>`${m.brand} ${m.model}`);
  assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b)));
});

function harness() {
  const handlers={}, elements=Object.fromEntries(['plContent','plResults','plCount','plSearch','reset'].map(k=>[k,{innerHTML:'',value:'',hidden:false,focus(){this.focused=true;}}]));
  const brands=['all',...core.priceListBrands.map(([b])=>b)].map(brand=>({dataset:{plBrand:brand},attributes:{},setAttribute(k,v){this.attributes[k]=v;}}));
  const selects=['category','budget','sort'].map(name=>({name,value:''}));
  const root={isConnected:true,addEventListener(k,fn){handlers[k]=fn;},querySelector(selector){return selector==='.pl-results-top [data-pl-reset]'?elements.reset:elements[selector.slice(1)];},querySelectorAll(selector){return selector==='[data-pl-brand]'?brands:selects;}};
  const context={window:{},Intl,queueMicrotask(){},document:{getElementById:()=>root}};
  const code=fs.readFileSync('dist/pricelists.js','utf8').replace(/\}\)\(\);\s*$/,'window.test={mount,row,configure(d,c){data=d;core=c;promise=Promise.resolve(d)}};})();');
  vm.runInNewContext(code,context);context.window.test.configure(data,core);
  return {ui:context.window.test,window:context.window,root,handlers,elements,brands,selects};
}

test('All 67 rows have the correct original PDF action, accessible model name, and metadata without internal source warnings', async () => {
  const h=harness();await h.ui.mount();
  assert.equal((h.elements.plResults.innerHTML.match(/<article /g)||[]).length,67);
  for(const m of data.models) {
    const row=h.ui.row(m);assert.ok(row.includes(m.document));assert.ok(row.includes('target="_blank" rel="noopener"'));
    assert.ok(row.includes('Opens in a new tab'));assert.ok(row.includes('aria-labelledby="pl-name-'+m.id+'"'));
    assert.ok(!row.includes('undefined'));assert.ok(!row.includes('Source date'));if(m.dateNeedsConfirmation)assert.ok(!row.includes(m.issued));
  }
});

test('Search remains editable while brand and sort controls update results; reset restores all models', async () => {
  const h=harness();await h.ui.mount();
  h.handlers.input({target:{id:'plSearch',value:'Audi'}});
  assert.match(h.elements.plCount.innerHTML,/<strong>19<\/strong>/);
  h.handlers.change({target:{matches:()=>true,name:'sort',value:'price-high'}});
  assert.equal(h.elements.plSearch.value,'Audi');
  const source=core.filterPriceLists(data.models,{query:'Audi',sort:'price-high'});
  assert.ok(h.elements.plResults.innerHTML.indexOf('pl-name-'+source[0].id)<h.elements.plResults.innerHTML.indexOf('pl-name-'+source[1].id));
  h.handlers.click({target:{closest:()=>({dataset:{plBrand:'CUPRA'},hasAttribute:name=>name==='data-pl-brand'})}});
  assert.match(h.elements.plResults.innerHTML,/No price lists match/);
  h.handlers.click({target:{closest:()=>({hasAttribute:name=>name==='data-pl-reset'})}});
  assert.match(h.elements.plCount.innerHTML,/<strong>67<\/strong>/);assert.equal(h.elements.plSearch.value,'');assert.equal(h.elements.reset.hidden,true);assert.ok(h.elements.plSearch.focused);
});

test('Price list page uses the shared site frame and leaves the model library on its existing routes', () => {
  const app=fs.readFileSync('dist/app.js','utf8'),index=fs.readFileSync('dist/index.html','utf8');
  assert.ok(app.includes("else if(id==='prices'){html=window.renderUniPriceLists();}"));
  assert.ok(app.includes("else if(id==='cars'){html=window.renderUniPrices("));
  assert.ok(index.includes('pricelists.css'));assert.ok(index.includes('pricelists.js'));
  assert.equal((index.match(/<header /g)||[]).length,1);assert.equal((index.match(/<footer>/g)||[]).length,1);
});

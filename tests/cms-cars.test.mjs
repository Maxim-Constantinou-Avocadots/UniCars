import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {mediaUrl,photos,brandName,slug,powertrainKey} from '../dist/cms-values.mjs';
import {livePriceLists} from '../dist/pricelists-core.mjs';

const page={_id:'p1',published:true,title:'Volkswagen ID.5',brand:'Volkswagen',model:'ID.5',modelKey:'volkswagen-id-5',bodyStyle:'SUV',sortOrder:2,
  heroImage:'wix:image://v1/abc_1~mv2.jpg/Front.jpg#originWidth=10&originHeight=10',priceList:'wix:document://v1/ugd/abc_2.pdf/ID5.pdf',
  gallery:[{type:'image',src:'wix:image://v1/abc_3~mv2.jpg/a.jpg#originWidth=1&originHeight=1',title:'interior',description:'Cabin'},{type:'image',src:'https://static.wixstatic.com/media/abc_4~mv2.jpg',title:'IMG_0042.jpg'}]};
const version={_id:'v-1',published:true,modelKey:'volkswagen-id-5',versionKey:'volkswagen-id-5-version-1',title:'ID.5 Pure',trimName:'Pure',price:46900,powertrain:'Electric',transmission:'Automatic'};
const ehub={_id:'e1',published:true,status:'active',brand:'skoda',model:'Elroq',version:'60',title:'Elroq 60',handle:'skoda-elroq-60',offerEUR:45000,powertrain:'electric',photoURL:'wix:image://v1/abc_5~mv2.webp/x.webp'};
const rows={CarPages:[page,{_id:'p2',published:true,brand:'skoda',model:'New Car',title:''},{_id:'p3',published:true,brand:'Audi',model:'No versions',modelKey:'audi-none'}],
  CarVersions:[version,{_id:'v-2',published:true,modelKey:' volkswagen-id-5 ',title:'ID.5 GTX',price:64400,powertrain:'electric'},{_id:'v-3',published:true,modelKey:'skoda-new-car',title:'Base',price:20000,powertrain:'Plug-in hybrid'}],
  EHubCars:[ehub,{...ehub,_id:'e2',handle:'sold-car',status:'sold'}]};

test('Picked photos, uploaded PDFs and free-typed values resolve to what the pages need',()=>{
 assert.equal(mediaUrl(page.heroImage),'https://static.wixstatic.com/media/abc_1~mv2.jpg');
 assert.match(mediaUrl(page.priceList),/usrfiles\.com\/ugd\/abc_2\.pdf$/);
 assert.equal(mediaUrl('javascript:alert(1)'),'');assert.equal(mediaUrl(null),'');
 assert.deepEqual(photos(page.gallery,'ID.5').map(x=>[x.category,x.alt]),[['Interior','Cabin'],['Exterior','ID.5']]);
 assert.equal(brandName('SKODA'),'Škoda');assert.equal(brandName('Porsche'),'Porsche');
 assert.equal(slug('Škoda New Car'),'skoda-new-car');
 assert.equal(powertrainKey('Plug-in hybrid'),'plug_in_hybrid');assert.equal(powertrainKey(''),'unknown');
});

test('Both product pages are filled from their own CMS collection',async t=>{
 const original=globalThis.fetch,asked=[];t.after(()=>{globalThis.fetch=original;});
 globalThis.document={createElement:()=>({content:{querySelectorAll:()=>[],querySelector:()=>null}})};t.after(()=>{delete globalThis.document;});
 globalThis.fetch=async(url,options)=>{
  if(String(url).includes('/oauth2/token'))return Response.json({access_token:'a',refresh_token:'r',expires_in:14400});
  const id=JSON.parse(options.body).dataCollectionId;asked.push(id);
  return Response.json({dataItems:rows[id].map(data=>({id:data._id,data}))});
 };
 const {range,getCar}=await import('../dist/car-data.mjs');
 const cars=await range();
 assert.deepEqual(cars.map(c=>c.id),['volkswagen-id-5','skoda-new-car']);
 assert.equal(cars[0].price,46900);assert.equal(cars[0].versions.length,2);
 assert.equal(cars[0].versions[1].id,'v-2','a version without a key still works');
 assert.deepEqual(cars[0].powertrains,['electric']);assert.equal(cars[1].brand,'Škoda');
 assert.equal((await getCar('range-volkswagen-id-5?version=v-2')).selected.title,'ID.5 GTX');
 const offer=await getCar('ehub-car-skoda-elroq-60');
 assert.equal(offer.offer,true);assert.equal(offer.price,45000);assert.equal(offer.heroImage,'https://static.wixstatic.com/media/abc_5~mv2.webp');
 assert.equal(await getCar('ehub-car-sold-car'),undefined);
 assert.deepEqual([...new Set(asked)].sort(),['CarPages','CarVersions','EHubCars']);
});

test('The price list page follows the CMS and keeps stored dates only for the same PDF',()=>{
 const stored=[{id:'a',document:'https://x/a.pdf',issued:'July 2025',documentBytes:100,price:1},{id:'gone',document:'https://x/g.pdf'}];
 const car=(id,document,body)=>({id,brand:'Audi',model:id,title:id,body,price:5,document,images:[{src:'i'}]});
 const list=livePriceLists(stored,[car('a','https://x/a.pdf','SUV'),car('b','https://x/b.pdf','Van')]);
 assert.deepEqual(list.map(m=>[m.id,m.price,m.issued,m.category]),[['a',5,'July 2025','cars'],['b',5,'','vans']]);
 assert.equal(livePriceLists(stored,[car('a','https://x/new.pdf','SUV')])[0].documentBytes,null);
});

test('gallery photos are told apart by their corners', () => {
  const window = {};
  vm.runInNewContext(readFileSync('dist/product-pages.js', 'utf8'), { window });
  const white = [255, 255, 255, 255], clear = [0, 0, 0, 0], road = [90, 96, 102, 255];
  assert.equal(window.isCutout([white, white, white, white]), true);
  assert.equal(window.isCutout([clear, clear, clear, clear]), true);
  assert.equal(window.isCutout([white, white, road, road]), false);
  assert.equal(window.isCutout([white, white, white, [229, 171, 181]]), true, 'the red Audi Approved badge sits in one corner');
  assert.equal(window.isCutout([white, white, white, [217, 219, 216]]), false);
});

test('a new price list takes its date from the price note', () => {
  const car = {id:'x',brand:'Audi',model:'Q7',title:'Audi Q7',body:'SUV',price:1,images:[{src:'a'}],document:'new.pdf',priceNote:'November 2026 Unicars prices include 19% VAT.'};
  const stored = [{id:'x',document:'old.pdf',issued:'March 2024',documentBytes:5}];
  assert.equal(livePriceLists(stored,[car])[0].issued,'November 2026');
  assert.equal(livePriceLists(stored,[{...car,priceNote:''}])[0].issued,'');
  assert.equal(livePriceLists(stored,[{...car,document:'old.pdf'}])[0].issued,'March 2024');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';

const read=f=>readFileSync(f,'utf8');

function loadDiscover(){
 const window={uniAsset:p=>p};
 vm.runInNewContext(read('dist/discover.js'),{window});
 return window;
}

test('Homepage opens with a campaign slider, each slide with Discover and Book a test drive',()=>{
 const js=read('dist/home.js');
 const window={uniAsset:p=>p};
 const campaigns=vm.runInNewContext(js.slice(js.indexOf('window.uniHeroCampaigns='),js.indexOf('const homeArrow=')).replace('window.uniHeroCampaigns=','')+';',{window});
 assert.ok(campaigns.length>=10);
 const ids=new Set(JSON.parse(read('dist/data/vehicles.json')).vehicles.map(v=>v.modelId||v.id));
 for(const c of campaigns){assert.ok(ids.has(c.model),c.model);assert.match(c.image,/^assets\/campaign-source\//);}
 assert.match(js,/data-hs-discover href="\$\{campaignHref\(first\)\}"/);
 assert.match(js,/data-hs-drive href="#test-drive\?model=/);
 // No play/pause button: the slideshow stops when a visitor picks a campaign.
 assert.ok(!js.includes('data-hs-pause'));
 assert.match(js,/if\(user\)\{heroState\.paused=true/);
 // Every campaign has a name for the index and caption colours that keep the text readable.
 const lum=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
 for(const c of campaigns){assert.ok(c.name,c.id);assert.equal(c.tone.length,3,c.id);for(const t of c.tone){const l=lum(t),ink=lum(c.light?'#14233f':'#ffffff');assert.ok((Math.max(l,ink)+.05)/(Math.min(l,ink)+.05)>=7,`${c.id} ${t}`);}}
 // Smart Search follows the slider instead of leading the page.
 assert.ok(js.indexOf('heroSlider()')<js.indexOf('smart-band'));
});

test('Brand ribbon uses the current Škoda wordmark, CUPRA with its name and adds VW Commercial Vehicles',()=>{
 const js=read('dist/home.js');
 for(const f of ['skoda-wordmark','cupra-wordmark','volkswagen-commercial'])assert.ok(js.includes(`'${f}'`),f);
 for(const f of ['skoda-wordmark','cupra-wordmark','volkswagen-commercial','lamborghini'])assert.match(read(`dist/assets/brands/${f}.svg`),/^<svg /);
});

test('Navigation has Offers and Discover Unicars, and Visit us shows phones and hours',()=>{
 const html=read('dist/index.html'),app=read('dist/app.js');
 assert.match(html,/<a href="#offers" class="nav-offers">Offers<\/a>/);
 assert.match(html,/data-menu="discover"[^>]*>Discover Unicars/);
 assert.match(app,/function visitMarkup/);
 assert.match(app,/tel:\+357\$\{sales\.phone\}/);
 assert.ok(!/visit:\{[^}]*test-drive/.test(app));
});

test('Footer columns carry the requested links',()=>{
 const app=read('dist/app.js');
 const groups=vm.runInNewContext(app.slice(app.indexOf('const groups=')+13,app.indexOf("$('#footerColumns')")));
 const col=name=>groups.find(([t])=>t===name)[1].map(([l])=>l);
 assert.ok(col('Explore vehicles').includes('Book a test drive'));
 assert.ok(col('Support').includes('Book a service'));
 assert.ok(groups.some(([t])=>t==='Unicars'));
 assert.ok(col('Unicars').some(l=>/CSR/.test(l)));
 assert.ok(col('Unicars').includes('Contact us'));
 const html=read('dist/index.html');
 assert.match(html,/data-wix-form="newsletter"/);
 assert.match(html,/id="footerSocial"/);
 assert.match(html,/id="footerBrands"/);
});

test('Discover Unicars pages exist, and brand websites and social links are set',()=>{
 const w=loadDiscover();
 for(const r of ['about','vision','quality','sustainability','csr','women-sport','news','careers']){assert.ok(w.uniDiscoverRoutes.includes(r),r);assert.ok(w.renderUniDiscover(r).includes('dn-hero'),r);}
 assert.ok(w.uniBrandSites.some(b=>b.name==='Lamborghini'));
 assert.equal(w.uniSocial.length,4);
 assert.ok(w.renderUniNewsTeaser().includes('#news'));
});

test('Visitors see the name spelled Unicars',()=>{
 for(const f of readdirSync('dist').filter(f=>/\.(js|mjs|html)$/.test(f))){
  const visible=read('dist/'+f).replace(/^\s*\/\/.*$/gm,'');
  assert.equal(visible.match(/UniCars/)?.[0],undefined,f);
 }
});

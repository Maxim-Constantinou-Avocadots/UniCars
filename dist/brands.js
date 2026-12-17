(() => {
 const brands=[
  {name:'Volkswagen',route:'brand-vw',logo:'volkswagen'},
  {name:'Audi',route:'brand-audi',logo:'audi'},
  {name:'Škoda',route:'brand-skoda',logo:'skoda'},
  {name:'CUPRA',route:'brand-cupra',logo:'cupra'},
  {name:'SEAT',route:'brand-seat',logo:'seat'}
 ];
 window.uniCarsBrands=brands;
 const arrow='<span class="action-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>';
 // Whose hero photo stands for each brand, in order of preference. The photo itself is the car's CMS hero image;
 // if none of these cars is published, the brand's first car with a full-frame photo is used instead.
 const covers={
  'brand-vw':[['volkswagen-id-7','100% 50%'],['volkswagen-tayron','100% 50%']],
  'brand-audi':[['audi-e-tron-gt','100% 50%'],['audi-q8','100% 50%']],
  'brand-skoda':[['skoda-enyaq-rs','50% 50%'],['skoda-enyaq-coupe-rs','50% 50%'],['skoda-octavia-rs','100% 50%']],
  'brand-cupra':[['cupra-raval','50% 50%'],['cupra-terramar','50% 50%']],
  'brand-seat':[['seat-leon','50% 50%'],['seat-ibiza','65% 50%']]
 };
 const tile=b=>`<li><a class="brand-tile" href="#${b.route}" data-brand-tile="${b.route}"><span class="brand-tile-photo"></span><img class="brand-tile-logo" src="assets/brands/${b.logo}.svg" alt="" width="72" height="56"><span class="brand-tile-foot"><span class="brand-tile-copy"><strong>${b.name}</strong><span data-brand-count>Explore the model range</span></span>${arrow}</span></a></li>`;
 window.renderUniBrands=()=>{queueMicrotask(fillTiles);return `<section class="uni-brands" id="uniBrands"><div class="brands-wrap"><p class="brands-crumbs">Explore vehicles / Our brands</p><header class="brands-heading"><div><h1>Find your brand.</h1><p>Choose a brand to see its models and starting prices.</p></div><a class="button secondary brands-all-models" href="#cars"><span>View all models</span>${arrow}</a></header><ul class="brands-grid">${brands.map(tile).join('')}</ul><div class="brands-ehub"><div><h2>Looking for a discounted car?</h2><p>The eHub lists reduced prices and current offers on specific cars.</p></div><a class="button secondary" href="#available"><span>Explore eHub offers</span>${arrow}</a></div><p class="brands-price-note">Equipment, final prices and vehicle availability require confirmation with Unicars.</p></div></section>`;};
 const photoUrl=src=>/^https:\/\/static\.wixstatic\.com\/media\/[^/]+$/.test(src)?src+'/v1/fit/w_1800,h_1800,q_88/brand.webp':src;
 function cover(route,cars){
  for(const [id,focus] of covers[route]){const car=cars.find(m=>m.id===id);if(car)return {src:car.heroImage,focus}}
  const car=cars.find(m=>m.imageFit==='cover');
  return car&&{src:car.heroImage,focus:'60% 50%'};
 }
 async function fillTiles(){
  const root=document.getElementById('uniBrands');if(!root)return;
  try{
   const {range,euro}=await import('./car-data.mjs');const models=await range();if(!root.isConnected)return;
   root.querySelectorAll('[data-brand-tile]').forEach(el=>{
    const route=el.dataset.brandTile,cars=models.filter(m=>m.brand===brands.find(b=>b.route===route).name);if(!cars.length)return;
    el.querySelector('[data-brand-count]').textContent=`${cars.length} ${cars.length===1?'model':'models'} from ${euro(Math.min(...cars.map(m=>m.price)))}`;
    const photo=cover(route,cars);if(!photo)return;
    const img=new Image();img.alt='';img.decoding='async';img.style.objectPosition=photo.focus;
    img.onload=()=>img.classList.add('is-ready');img.src=photoUrl(photo.src);
    el.querySelector('.brand-tile-photo').replaceChildren(img);
   });
  }catch(e){/* Logos, names and links work without the prices and photos. */}
 }
})();

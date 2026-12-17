import {wixRequest} from './js/wix/client.js'
import {mediaUrl as https,brandName,powertrainKey} from './cms-values.mjs'
const clean = v => String(v ?? '').trim()
function details(html) {
  const template = document.createElement('template')
  template.innerHTML = html || ''
  const sections = [{title:'Vehicle description', items:[]}]
  for (const node of template.content.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li')) {
    const text = clean(node.textContent).replace(/\s+/g,' ')
    if (!text || node.parentElement?.closest('li')) continue
    if (/^H/.test(node.tagName)) sections.push({title:text,items:[]})
    else sections.at(-1).items.push(text)
  }
  if (!sections[0].items.length && !html?.includes('<')) sections[0].items.push(clean(html))
  return {
    sourceSections:sections.filter(s=>s.items.some(Boolean)),
    technical:sections.filter(s=>/technical|specification/i.test(s.title)).flatMap(s=>s.items),
    equipment:sections.filter(s=>/additional|extra equipment/i.test(s.title)).flatMap(s=>s.items).filter(x=>!/additional equipment is included/i.test(x)),
    // Some descriptions keep an empty link left over from another car, so take the link people can actually see.
    standardEquipmentSource:https([...template.content.querySelectorAll('a[href]')].find(a=>clean(a.textContent))?.getAttribute('href'))
  }
}
function vehicle({id:uid,data:d}) {
  const price = Number(d.offerEUR)
  if (d.published !== true || /^(draft|inactive|archived|sold|hidden)$/i.test(clean(d.status)) || !(price>0) || !clean(d.brand) || !clean(d.model||d.title)) return null
  const id = /^[a-z0-9_-]+$/i.test(clean(d.handle)) ? clean(d.handle) : uid
  const brand=brandName(d.brand),displayModel=clean(d.model||d.title),trim=clean(d.version)
  const condition = /approved/i.test(d.condition) || (d.condition==='demo' && brand==='Audi') ? 'Audi Approved' : /demo|test/i.test(d.condition) ? 'Test-drive car' : 'New car'
  const images = [[d.photoURL,d.photoAlt],[d.secondPhotoURL,d.secondAlt]].filter(([url])=>https(url)).map(([url,alt])=>({src:https(url),alt:clean(alt||d.title||displayModel),fit:'cover',caption:condition}))
  if (!images.length) images.push({src:'vehicle-placeholder.svg',alt:'Photo pending',fit:'contain'})
  const comparePrice=Number(d.referenceEUR)||null
  const powertrain=powertrainKey(d.powertrain||d.fuel)
  return {
    id,brand,displayModel,trim,model:[displayModel,trim].join(' ').trim(),title:clean(d.title),
    images,price,comparePrice,saving:Math.max(0,comparePrice-price),condition,approved:condition==='Audi Approved',
    powertrain,transmission:/manual/i.test(d.transmission)?'Manual':d.transmission?'Automatic':'See details',
    body:clean(d.bodyStyle).toLowerCase(),color:clean(d.colour),reference:clean(d.reference)||'Not stated',
    order:d.sortOrder??Number.MAX_SAFE_INTEGER,featured:d.featuredOrder||Infinity,
    year:Number(d.year)||null,warrantyStart:clean(d.warrantyStart),mileageText:clean(d.mileage),
    csvAttributes:{driveType:clean(d.drive)},source:https(d.sourceURL)||'#contact',sourceAvailable:true,
    ...details(d.descriptionHTML)
  }
}
let pending
export function stock() {
  return pending ||= (async()=>{
    const rows = new Map()
    for (let offset=0;;) {
      const {dataItems} = await wixRequest('/wix-data/v2/items/query',{body:{
        dataCollectionId:'EHubCars',query:{filter:{published:true},sort:[{fieldName:'_id',order:'ASC'}],paging:{limit:100,offset}}
      }})
      const before=rows.size
      for (const item of dataItems) rows.set(item.id,item)
      if (dataItems.length<100) break
      if (rows.size===before) throw Error('CMS pagination failed')
      offset+=dataItems.length
    }
    const models=[...rows.values()].map(vehicle).filter(Boolean).sort((a,b)=>a.order-b.order)
    const used=new Set()
    for(const m of models) {
      if(used.has(m.id)) m.id+='-'+models.indexOf(m)
      used.add(m.id)
    }
    return {models}
  })().catch(error=>{pending=null;throw error})
}
export function searchCars({models}) {
  return models.map(m=>({...m,id:'ehub-'+m.id,listingId:m.id,kind:'ehub_listing',model:m.displayModel,
    image:m.images[0].src,currency:'EUR',fuel:m.powertrain,transmission:m.transmission.toLowerCase(),
    vehicleStatus:m.condition,availability:'Requires confirmation',sourceIssued:'eHub offer'}))
}

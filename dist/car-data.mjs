import {wixRequest} from './js/wix/client.js'
import {stock} from './stock.mjs'
import {mediaUrl as url,photos,brandName,slug,powertrainKey,noteDate} from './cms-values.mjs'
const safeKey=s=>/^[\w-]+$/.test(s||'')
export const lines=s=>(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
export const pairs=s=>lines(s).map(x=>x.split('|').map(v=>v.trim()))
export const pretty=s=>s&&s!=='unknown'?s[0].toUpperCase()+s.slice(1).replaceAll('_',' '):'See price list'
async function read(dataCollectionId){
 const result=[]
 for(let offset=0;;offset+=500){
  const {dataItems}=await wixRequest('/wix-data/v2/items/query',{body:{dataCollectionId,query:{filter:{published:true},sort:[{fieldName:'_id',order:'ASC'}],paging:{limit:500,offset}}}})
  result.push(...dataItems.map(x=>x.data))
  if(dataItems.length<500)return result.sort((a,b)=>(a.sortOrder??9999)-(b.sortOrder??9999))
 }
}
let promise
export function range(){
 return promise ||= Promise.all([read('CarPages'),read('CarVersions')]).then(([pages,rows])=>pages.flatMap(item=>{
  if(!item.brand||!item.model)return []
  const brand=brandName(item.brand),id=(item.modelKey||'').trim()||slug(brand+' '+item.model)
  if(!safeKey(id))return []
  const p={...item,brand,title:item.title||brand+' '+item.model}
  const images=photos(p.gallery,p.title).map(x=>({...x,fit:p.imageFit||'contain'}))
  if(!images.length)images.push({src:url(p.heroImage)||'vehicle-placeholder.svg',alt:p.title,category:'Exterior',fit:'contain'})
  const doc=url(p.priceList)
  const versions=rows.filter(v=>(v.modelKey||'').trim()===id&&v.price>0&&v.title).map(v=>({...v,transmission:(v.transmission||'').trim().toLowerCase()||undefined,id:safeKey(v.versionKey)?v.versionKey:v._id,kind:'model_variant',modelId:id,brand:p.brand,model:p.model,trim:v.title,body:p.bodyStyle?.toLowerCase(),powertrain:powertrainKey(v.powertrain),image:images[0].src,images,currency:'EUR',source:doc||'#contact',localDocument:doc,sourceIssued:'Unicars',availability:'Requires confirmation'}))
  if(!versions.length)return []
  const first=versions.reduce((a,b)=>a.price<=b.price?a:b)
  return [{...p,id,price:first.price,powertrain:first.powertrain,powertrainLabel:pretty(first.powertrain),powertrains:[...new Set(versions.map(v=>v.powertrain))],transmission:pretty(first.transmission),body:p.bodyStyle||'',order:p.sortOrder,images,versions,versionCount:versions.length,document:doc,heroImage:url(p.heroImage)||images[0].src}]
 })).catch(err=>{promise=null;throw err})
}
export async function catalogue(base){
 const models=await range()
 const asset=path=>globalThis.window?.uniAsset?.(path)||path
 return {...base,models:models.map(m=>{
  const known=base.models.find(x=>x.id===m.id)||{}
  const same=known.document&&asset(known.document)===m.document
  return {...known,...(same?{}:{sourceIssued:noteDate(m.priceNote),documentBytes:null,dateNeedsConfirmation:false}),...m}
 })}
}
export async function getCar(route){
 const [path,q]=route.split('?')
 const offer=/^(ehub-car-|smart-vehicle-ehub-)/.test(path)
 if(offer){
  const id=path.replace(/^(ehub-car-|smart-vehicle-ehub-)/,'')
  const m=(await stock()).models.find(x=>x.id===id)
  if(!m)return
  const model=m.displayModel||m.model
  const page=(await range().catch(()=>[])).find(p=>p.brand===m.brand&&p.model===model)
  const doc=m.standardEquipmentSource||page?.document
  const images=m.images.map((x,i)=>({...x,category:i?'Detail':'Exterior'}))
  const v={...m,trim:m.trim||model,title:m.trim||model,versionKey:id,model,trimName:m.condition}
  return {...page,...m,model,images,document:doc,offer:true,versions:[v],selected:v,heroImage:images[0].src,heroAlt:images[0].alt,imageFit:'contain',intro:v.trim,description:[m.condition,m.color,m.reference].filter(Boolean).join(' · '),eyebrow:m.brand+' · eHub',priceNote:'Confirm this specific vehicle’s availability, price and equipment with Unicars.',storyImage:images.at(-1).src,faqs:null,warranty:null,included:null,equipmentTable:null}
 }
 const version=path.startsWith('smart-vehicle-')?path.slice(14):new URLSearchParams(q).get('version')
 const id=path.replace(/^(model-|range-)/,'').replace(/^vw-/,'volkswagen-')
 const m=(await range()).find(x=>path.startsWith('smart-vehicle-')?x.versions.some(v=>v.id===version):x.id===id)
 if(!m)return
 const selected=m.versions.find(x=>x.id===version)||m.versions.find(x=>x.price===m.price)
 return {...m,selected,equipmentTable:m.equipment}
}
export function content(p){
 const name=p.model, electric=p.versions.every(v=>v.powertrain==='electric'),spec=p.technical||[]
 const img=(s,index=0)=>({src:url(s)||p.images[index%p.images.length].src,alt:p.brand+' '+name})
 const first=p.versions.find(v=>v.price===p.price)||p.selected
 const unique=key=>[...new Set(p.versions.map(v=>v[key]).filter(Boolean))]
 const range=unique('powerPs')
 const power=range.length?(Math.min(...range)===Math.max(...range)?range[0]:Math.min(...range)+'–'+Math.max(...range))+' PS':''
 const facts=[{k:p.offer?'Offer price':'Indicative price from',v:euro(p.price),n:p.offer?p.condition:first.batteryKwh?first.batteryKwh+' kWh '+first.trimName:first.trimName||p.brand}]
 if(p.rangeKm&&p.dcMinutes&&!p.offer)facts.push({k:'WLTP range',v:'up to '+p.rangeKm+' km',n:'Depends on battery and line'},{k:'DC rapid charging 10–80%',v:p.dcMinutes+' min',n:'At up to '+p.dcPower+' kW, best case'},{k:'Power',v:power||pretty(first.powertrain),n:unique('batteryKwh').length+' battery sizes'})
 else facts.push({k:'Powertrain',v:pretty(first.powertrain),n:p.body||p.bodyStyle||''},electric&&p.rangeKm&&!p.offer?{k:'WLTP range',v:'up to '+p.rangeKm+' km',n:'Depends on battery and line'}:{k:'Transmission',v:unique('transmission').map(pretty).join(' / ')||'See details',n:pretty(first.powertrain)},{k:p.offer?'Reference':power?'Power':'Versions',v:p.offer?p.reference:power||p.versions.length,n:p.offer?(p.saving?'Save '+euro(p.saving):p.condition):p.versions.length===1?'One version':p.versions.length+' versions'})
 const equipment=p.offer?p.equipment:unique('trimName')
 const blocks=[
  ['Your vehicle',p.offer?p.condition+' · '+name:name+' at a glance',p.offer?[p.color,p.reference].join(' · '):p.description,[...new Set([p.body||p.bodyStyle,...unique('powertrain').map(pretty),...unique('transmission').map(pretty)].filter(Boolean))]],
  ['Specifications',p.offer?'Technical specifications':'Engine and transmission',p.offer?'Details for this vehicle.':'Compare the powertrains and gearboxes offered on the '+name+'.',spec.length?spec:p.versions.map(x=>x.trim)],
  ['Equipment',p.offer?'Included equipment':'Equipment and options',p.offer?'Confirm the final specification with Unicars.':'See the price list for the equipment included with each trim and the options available.',equipment?.length?equipment:[first.trim]]]
 const features=blocks.map(([eyebrow,title,body,list],j)=>{
  const f='feature'+(j+1)
  return {eyebrow:p[f+'Label']||eyebrow,title:p[f+'Title']||title,body:p[f+'Text']||body,img:img(p[f+'Image'],j+1),list:p[f+'List']?lines(p[f+'List']):list}
 })
 const warranty=p.warranty?pairs(p.warranty).map(([value,label])=>({value,label})):[{value:'Vehicle cover',label:p.warrantyStart?'Warranty start: '+p.warrantyStart:'Ask for the warranty period and mileage limit.'},{value:'Servicing',label:'Confirm service intervals for your selected version.'}]
 const faqs=(p.faqs?pairs(p.faqs):[
  ['How much does the '+name+' cost?',(p.offer?'The listed offer is ':'Prices start at ')+euro(p.price)+'. Confirm the final price and options with Unicars.'],
  ['What equipment is included?',p.offer?'Review the equipment above and quote reference '+p.reference+' when asking for details.':'Open the price list under the version selector to check the standard equipment for each trim.'],
  [electric?'Where can I charge?':'What will it cost to drive?',electric?'Use the Unicars charging map to find public charging points. Use the charging costs tab to estimate your home charging cost.':'Enter your annual distance, fuel price and consumption in the fuel costs tab.'],
  ['What warranty applies?','Ask for the written terms for your chosen vehicle, including any mileage limits.'],
  ['How can I get a quote?','Select Request a Quote and send your details. Your selection is included with your enquiry.'],
  ['How do I arrange a test drive?','Select Book a Test Drive and choose a showroom and preferred date. Unicars will confirm availability.']
 ]).filter(([q,a])=>q&&a).map(([q,a])=>({q,a}))
 return {name,electric,facts,features,warranty,faqs,img,first}
}
export const euro=n=>'€'+Math.round(n).toLocaleString('en-IE')

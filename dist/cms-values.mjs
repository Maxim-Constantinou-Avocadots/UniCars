// Turns what an editor picks or types in the Wix CMS into values the pages can use.
const FILES='https://7f793d65-03fd-425a-a784-58a0d3f114f0.usrfiles.com/ugd/'

// Image and Document fields hold either a web address or a Media Manager reference.
export function mediaUrl(value){
 const raw=String((value&&typeof value==='object'?value.src||value.url||value.id:value)??'').trim()
 const image=raw.match(/^wix:image:\/\/v1\/([^/#?]+)/)
 if(image)return 'https://static.wixstatic.com/media/'+image[1]
 const file=raw.match(/^wix:document:\/\/v1\/(?:ugd\/)?([^/#?]+)/)
 if(file)return FILES+file[1]
 try{const u=new URL(raw);return u.protocol==='https:'?u.href:''}catch{return ''}
}

const CATEGORIES={exterior:'Exterior',interior:'Interior',detail:'Detail'}
// A Media Gallery field: Title is the filter tab, Description is the caption.
export function photos(gallery,fallback){
 return (Array.isArray(gallery)?gallery:[]).filter(x=>x&&x.type!=='video').map(x=>{
  const caption=String(x.description||x.alt||'').trim()||fallback
  return {src:mediaUrl(x),category:CATEGORIES[String(x.title||'').trim().toLowerCase()]||'Exterior',alt:caption,caption}
 }).filter(x=>x.src)
}

const BRANDS={volkswagen:'Volkswagen',vw:'Volkswagen',audi:'Audi',skoda:'Škoda',cupra:'CUPRA',seat:'SEAT'}
const plain=s=>String(s??'').trim().normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
export const brandName=s=>BRANDS[plain(s)]||String(s??'').trim()
export const slug=s=>plain(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
// "Plug-in hybrid", "plug_in_hybrid; petrol" and "PLUG IN HYBRID" all mean plug_in_hybrid.
export const powertrainKey=s=>plain(s).split(';')[0].trim().replace(/[ -]+/g,'_')||'unknown'
// "December 2026 Unicars prices include…" → "December 2026"
export const noteDate = note => String(note || '').match(/\b(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\b/)?.[0] || '';

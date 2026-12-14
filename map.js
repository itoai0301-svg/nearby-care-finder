/* Each query covers a small public neighbourhood bounding box. No device coordinates leave the page. */
const osmCache=new Map();
const neighbourhood=()=>area.selectedIndex?area.value:'Jayanagar';
function extractOSM(elements){
 const nodes=new Map(elements.filter(e=>e.type==='node').map(e=>[e.id,e]));
 return elements.filter(e=>e.tags?.name&&['hospital','clinic'].includes(e.tags.amenity||e.tags.healthcare)).map(e=>{
  const pt=e.type==='node'?e:nodes.get(e.nodes?.[0]);
  return {id:e.type+'/'+e.id,name:e.tags.name,type:e.tags.amenity||e.tags.healthcare,lat:pt?.lat,lon:pt?.lon};
 });
}
function presentFacilities(rows,label){
 const list=byId('mapCards');list.replaceChildren();
 const branches=byId('branchCards');branches.replaceChildren();
 for(const f of facilities.filter(f=>f.source&&f.area===neighbourhood()&&(!type.selectedIndex||type.value===f.type)&&(!spec.selectedIndex||spec.value===f.specialty))){
  const card=document.createElement('article'),title=document.createElement('h3'),doctor=document.createElement('strong'),info=document.createElement('p'),source=document.createElement('a'),call=document.createElement('a');
  title.textContent=f.name;doctor.textContent=f.doctor;info.textContent=f.specialty+' · '+f.qualifications+' · Hospital-listed credentials; registry verification pending.';
  source.href=f.source;source.target='_blank';source.rel='noreferrer';source.textContent='Official branch profile ↗';call.href='tel:+918022221111';call.textContent='Call to confirm schedule';
  card.append('Hospital-listed branch profile',title,doctor,info,source,' · ',call);branches.append(card);
 }
 const [lat,lon]=centres[neighbourhood()];
 const filtered=rows.filter(p=>!type.selectedIndex||p.type===type.value.toLowerCase())
 .sort((a,b)=>Math.hypot((a.lat??lat)-lat,(a.lon??lon)-lon)-Math.hypot((b.lat??lat)-lat,(b.lon??lon)-lon));
 byId('mapStatus').textContent=label+' · '+neighbourhood()+' · '+filtered.length+' mapped facilities. Coverage and availability are unconfirmed.';
 for(const p of filtered.slice(0,12)){
  const card=document.createElement('article'),title=document.createElement('h3'),link=document.createElement('a');
  title.textContent=p.name;link.textContent='View facility on OpenStreetMap ↗';link.target='_blank';link.rel='noreferrer';link.href='https://www.openstreetmap.org/'+p.id;
  card.append(title,p.type==='hospital'?'Mapped hospital':'Mapped clinic',document.createElement('br'),link,document.createElement('br'),'Doctor roster unavailable. Call to confirm schedules.');list.append(card);
 }
}
let mapRequest=0, lastRefresh=0;
function showMapped(){const n=neighbourhood(),cached=osmCache.get(n);presentFacilities(cached||mapSnapshot[n]||[],cached?'OpenStreetMap · refreshed this session':'OpenStreetMap · saved map extract')}
async function refreshMapped(){
 const n=neighbourhood(),seq=++mapRequest;
 if(Date.now()-lastRefresh<30000){byId('mapStatus').textContent='Please wait 30 seconds between map refreshes.';return}
 lastRefresh=Date.now();const [lat,lon]=centres[n];
 const bbox=[lon-.005,lat-.005,lon+.005,lat+.005].map(v=>v.toFixed(3)).join(',');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 byId('mapStatus').textContent='Checking the public map for '+n+'…';
 try{
  const r=await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox='+bbox,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();const rows=extractOSM((await r.json()).elements);osmCache.set(n,rows);
  if(seq===mapRequest&&n===neighbourhood())presentFacilities(rows,'Live OpenStreetMap response');
 }catch{if(seq===mapRequest&&n===neighbourhood())presentFacilities(mapSnapshot[n]||[],'Map refresh unavailable · saved OpenStreetMap extract')}
 finally{clearTimeout(timer)}
}
byId('mapRefresh').onclick=refreshMapped;
area.addEventListener('change',showMapped);type.addEventListener('change',showMapped);showMapped();

const byId=id=>document.getElementById(id);
const area=byId('area'), type=byId('type'), spec=byId('spec'), flow=byId('flow'), browse=byId('browse');
function populate(select,first,values){[first,...values].forEach(v=>select.add(new Option(v,v)));}
populate(area,'All Bengaluru',Object.keys(centres));
populate(type,'All types',['Hospital','Clinic']);
populate(spec,'All specialties',facilities.map(f=>f.specialty));
function render(){
 const matches=facilities.filter(f=>(area.selectedIndex===0||f.area===area.value)&&(type.selectedIndex===0||f.type===type.value)&&(spec.selectedIndex===0||f.specialty===spec.value));
 byId('count').textContent=matches.length+' '+(matches.length===1?'facility':'facilities');
 byId('list').innerHTML=matches.map(f=>`<article><span class="tag ${f.source?'':'sample'}">${f.source?'Hospital-listed':'Fictional sample'}</span> <span class="meta">${f.type} · ${f.area}</span><h3>${f.name}</h3><div>${f.specialty}</div>${f.source?`<p><a href="tel:+918022221111">Call to confirm</a> · <a target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(f.name+' Bengaluru')}">Directions ↗</a></p><small>Hours and availability unconfirmed</small>`:''}<details><summary>Branch & doctor details</summary><strong>${f.doctor}</strong><p>Affiliation · ${f.name}<br>Expertise · ${f.expertise}<br>Qualifications · ${f.qualifications}</p>${f.source?`<p>Hospital-listed credentials. Registry verification pending.</p><a href="${f.source}" target="_blank" rel="noopener noreferrer">Official hospital profile ↗</a> · <a href="https://www.manipalhospitals.com/contact-us/" target="_blank" rel="noreferrer">Contact source ↗</a><p><b>Call to confirm</b> before visiting. Branch hours do not establish specialist availability.</p>`:'<p>Fictional profile for testing. No appointments or contact details.</p>'}</details></article>`).join('')||'<article><h3>No matching facilities</h3><p>Try another neighbourhood or specialty.</p><button id="clear">Clear filters</button></article>';
 if(byId('clear'))byId('clear').onclick=()=>{[area,type,spec].forEach(s=>s.selectedIndex=0);render()};
}
let request=0;
[area,type,spec].forEach(s=>s.onchange=()=>{if(s===area){request++;byId('locmsg').textContent=''}render()});
byId('loc').onclick=()=>{
 const id=++request, msg=t=>{if(id===request)byId('locmsg').textContent=t};
 const fallback=()=>msg('Location unavailable. Choose a neighbourhood above.');
 if(!navigator.geolocation)return fallback();
 msg('Finding the nearest listed neighbourhood…');
 navigator.geolocation.getCurrentPosition(({coords})=>{
 if(id!==request)return;
 const distances=Object.entries(centres).map(([name,[lat,lon]])=>({name,km:Math.hypot((coords.latitude-lat)*111,(coords.longitude-lon)*108)})).sort((a,b)=>a.km-b.km);
 if(distances[0].km>15){msg('Outside the listed area. Choose a Bengaluru neighbourhood.');return}
 area.value=distances[0].name;showMapped();msg('Using the nearest listed neighbourhood: '+area.value);render();
 },fallback,{enableHighAccuracy:false,timeout:8000,maximumAge:0});
};
const back='<p><button data-action="back">Return to directory</button></p>';
function show(html){request++;byId('locmsg').textContent='';browse.hidden=true;flow.hidden=false;flow.innerHTML=html;flow.focus();window.scrollTo(0,0)}
function start(){show('<small>CARE GUIDE · NAVIGATION PROTOTYPE</small><h2>Could this be an emergency?</h2><p>Examples include severe trouble breathing, such as gasping or being unable to speak, or sudden confusion. Other emergencies are possible.</p><p><a href="https://www.nhs.uk/symptoms/shortness-of-breath/" target="_blank" rel="noreferrer">Source for warning signs · NHS ↗</a></p><p>This guide cannot diagnose symptoms or rule out an emergency. Clinical review is required before triage use.</p><button data-action="urgent">Yes</button><button data-action="urgent">Unsure</button><button data-action="continue">No</button>'+back)}
function closeGuide(){flow.hidden=true;flow.replaceChildren();browse.hidden=false;byId('guide').focus()}
byId('guide').onclick=start;
flow.onclick=e=>{
 const action=e.target.dataset.action;
 if(action==='back')closeGuide();
 if(action==='urgent')show('<small>EMERGENCY HELP · INDIA</small><h2>Call 112 now</h2><p>Ask for emergency medical assistance. Tell the operator where help is needed.</p><a class="cta" href="tel:112">Call 112</a><p><a href="https://112.gov.in/" target="_blank" rel="noreferrer">India Emergency Response Support System ↗</a></p>'+back);
 if(action==='continue')show('<small>CARE GUIDE · NAVIGATION PROTOTYPE</small><h2>What would you like help finding?</h2><p>Choose a directory category. If you think this could be an emergency, call 112.</p>'+['Bone or joint concern','Care for a child','General consultation','Browse all'].map((s,i)=>'<button data-action="match" data-index="'+i+'">'+s+'</button>').join('')+back);
 if(action==='match'){type.selectedIndex=0;spec.selectedIndex=[1,2,3,0][Number(e.target.dataset.index)];render();closeGuide();byId('count').scrollIntoView({block:'center'})}
};
render();
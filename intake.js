const words=byId('words'), mic=byId('mic'), voice=byId('voiceStatus'), routine=byId('routine');
let photoURL='', waiting='', safe=false, pendingTyped, speakingReply=false;
function stopMic(){cancelSpeech()}
function removePhoto(){byId('attachment').hidden=true;byId('thumb').removeAttribute('src');if(photoURL)URL.revokeObjectURL(photoURL);photoURL='';byId('photo').value=''}

function urgent(){clearTimeout(pendingTyped);stopMic();removePhoto();words.value='';waiting='';safe=false;byId('replies').replaceChildren();routine.setAttribute('aria-pressed','false');start();flow.querySelector('[data-action="urgent"]').click()}
function emergencyWords(s){return /\b(emergency|call (an ambulance|112|one one two)|can(?:not|'t) breathe|gasping for (air|breath)|severe (difficulty|trouble) breathing|sudden confusion)\b/i.test(s)}
function reply(message){
 const line=document.createElement('p');line.textContent=message;const log=byId('replies');log.append(line);while(log.children.length>3)log.firstChild.remove();
 if(!byId('sayReply').checked||!window.speechSynthesis||speakingReply)return;
 const local=speechSynthesis.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));
 if(!local)return;
 const u=new SpeechSynthesisUtterance(message);u.voice=local;speakingReply=true;
 u.onend=u.onerror=()=>setTimeout(()=>{speakingReply=false},400);speechSynthesis.speak(u);
}
function handleTurn(raw){
 const s=raw.trim();if(!s||browse.hidden)return;
 if(emergencyWords(s)||(!safe&&/^(yes|unsure|not sure|maybe)$/i.test(s)))return urgent();
 if(!safe){
  if(/^(no|nope|no it isn't|no it is not)[.!]?$/i.test(s)){safe=true;routine.setAttribute('aria-pressed','true');const previous=waiting;waiting='';if(previous)handleTurn(previous);else reply('What kind of care would you like to find?');return}
  waiting=s;reply('Could this be an emergency? Say yes, unsure, or no.');return;
 }
 if(/\b(clinics?|hospitals?)\b/i.test(s))type.value=/\bclinics?\b/i.test(s)?'Clinic':'Hospital';
 if(/\b(all facilities|both types)\b/i.test(s))type.selectedIndex=0;
 if(/orthop|joint|knee|sports medicine/i.test(s))spec.value='Orthopaedics';
 else if(/paediatr|pediatr|child/i.test(s))spec.value='Paediatrics';
 else if(/all special|general care/i.test(s))spec.selectedIndex=0;
 for(const name of Object.keys(centres))if(s.toLowerCase().includes(name.toLowerCase()))area.value=name;
 render();showMapped();if(byId('freshMap').checked&&!osmCache.has(neighbourhood())&&Date.now()-lastRefresh>=30000)refreshMapped();
 const branch=byId('branchCards').querySelector('strong');
 reply('Showing '+(type.selectedIndex?type.value.toLowerCase()+'s':'facilities')+' around '+neighbourhood()+'. '+(branch?'Branch profile: '+branch.textContent+'. ':'')+'You can change the facility type or neighbourhood.');
}
document.querySelectorAll('[data-safety]').forEach(btn=>btn.onclick=()=>{
 if(btn.dataset.safety==='urgent')return urgent();safe=true;routine.setAttribute('aria-pressed','true');if(waiting){const s=waiting;waiting='';handleTurn(s)}
});
function submitTyped(){clearTimeout(pendingTyped);handleTurn(words.value.split('\n').at(-1)||words.value)}
byId('find').onclick=submitTyped;
words.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submitTyped()}};
words.oninput=()=>{clearTimeout(pendingTyped);if(emergencyWords(words.value.split('\n').at(-1)))urgent()};
byId('guide').addEventListener('click',stopMic);
byId('remove').onclick=removePhoto;
byId('photo').onchange=e=>{const file=e.target.files[0];removePhoto();if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){voice.textContent='Choose a JPEG, PNG or WebP image under 10 MB.';return}photoURL=URL.createObjectURL(file);byId('thumb').src=photoURL;byId('attachment').hidden=false};
let liveEpoch=0;
for(const control of [area,type])control.addEventListener('change',()=>{liveEpoch++;byId('live').replaceChildren();byId('placesStatus').textContent='Local directory mode · Live discovery optional.'});
byId('places').onclick=async()=>{
 const epoch=++liveEpoch, status=byId('placesStatus'), list=byId('live');list.replaceChildren();
 if(!area.selectedIndex){status.textContent='Choose a neighbourhood first. Only the area and facility type are sent.';area.focus();return}
 try{
 const response=await fetch('/api/places',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({area:area.value,type:type.value})});
 if(!response.ok)throw Error();const data=await response.json();if(epoch!==liveEpoch)return;
 status.textContent=data.places.length?'Google Maps · Live neighbourhood results. Hours and availability unconfirmed.':'Google Maps · No matching facilities.';
 for(const p of data.places){const card=document.createElement('article'), name=document.createElement('h3');name.textContent=p.displayName?.text||'Facility';card.append(name);
 const addr=document.createElement('p');addr.textContent=p.formattedAddress||'';card.append(addr);
 if(p.nationalPhoneNumber){const phone=document.createElement('a');phone.href='tel:'+p.nationalPhoneNumber.replace(/[^+0-9]/g,'');phone.textContent='Call to confirm';card.append(phone)}else card.append('Phone unlisted · Call to confirm');
 const directions=document.createElement('a');directions.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(name.textContent+' '+addr.textContent)+'&destination_place_id='+encodeURIComponent(p.id);directions.textContent='Directions ↗';directions.target='_blank';directions.rel='noreferrer';card.append(' · ',directions);list.append(card)}
 }catch{if(epoch===liveEpoch)status.textContent='Local directory mode · Live Places unavailable. Browse the curated listings below.'}
};
if (!['localhost','127.0.0.1'].includes(location.hostname)) {
 byId('placesPanel').hidden=true;
 byId('places').onclick=null;
}

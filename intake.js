const words=byId('words'), mic=byId('mic'), voice=byId('voiceStatus'), routine=byId('routine');
let recognizer=null, photoURL='', waiting=false, safe=false;
function stopMic(){if(recognizer){const current=recognizer;recognizer=null;current.abort()}mic.textContent='🎙 Speak on this device'}
function removePhoto(){byId('attachment').hidden=true;byId('thumb').removeAttribute('src');if(photoURL)URL.revokeObjectURL(photoURL);photoURL='';byId('photo').value=''}
function urgent(){stopMic();removePhoto();words.value='';waiting=false;safe=false;routine.setAttribute('aria-pressed','false');start();flow.querySelector('[data-action="urgent"]').click()}
document.querySelectorAll('[data-safety]').forEach(btn=>btn.onclick=()=>{
 if(btn.dataset.safety==='urgent')return urgent();
 safe=true;routine.setAttribute('aria-pressed','true');if(waiting)findCare()
});
function findCare(){
 if(!safe){waiting=true;voice.textContent='Answer the emergency question to continue.';routine.closest('fieldset').scrollIntoView({block:'center'});routine.closest('fieldset').querySelector('button').focus();return}
 waiting=false;type.selectedIndex=0;spec.selectedIndex=0;
 const concern=words.value.toLowerCase();
 // Navigation shortcuts for explicit care interests, never urgency classification.
 if(/orthopaedic|orthopedic|joint|sports medicine/.test(concern))spec.value='Orthopaedics';
 else if(/paediatric|pediatric|child/.test(concern))spec.value='Paediatrics';
 render();voice.textContent='Care options updated. You can edit your transcript and search again.';
 byId('count').scrollIntoView({block:'center'});byId('count').tabIndex=-1;byId('count').focus({preventScroll:true});
}
byId('find').onclick=findCare;
mic.onclick=async()=>{
 if(recognizer){recognizer.stop();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech||!('processLocally' in Speech.prototype)){voice.textContent='Private on-device speech is unavailable here. Type your concern below.';words.focus();return}
 try{
 const rec=new Speech();rec.processLocally=true;rec.lang='en-IN';rec.interimResults=true;
 const original=words.value.trim();let heard=false;
 rec.onresult=e=>{if(recognizer!==rec)return;words.value=[original,...Array.from(e.results,r=>r[0].transcript)].filter(Boolean).join(' ');heard=true};
 rec.onerror=()=>{if(recognizer!==rec)return;recognizer=null;mic.textContent='🎙 Speak on this device';voice.textContent='Microphone or local speech unavailable. Type or edit your concern below.';words.focus()};
 rec.onend=()=>{if(recognizer!==rec)return;recognizer=null;mic.textContent='🎙 Speak on this device';if(heard)findCare();else voice.textContent='No speech captured. Try again or type below.'};
 recognizer=rec;rec.start();mic.textContent='Finish speaking';voice.textContent='Listening on this device…';
 }catch{recognizer=null;voice.textContent='Local recognition could not start. Type your concern below.';words.focus()}
};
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

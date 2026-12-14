/* English recognition runs in a Vosk WebAssembly worker. Only model assets are downloaded. */
const speechModelURL='https://huggingface.co/Andesprit/vosk-small/resolve/4d38d0a236510fb9877d125f2d79e7e6d8edd4a5/vosk-model-small-en-us-0.15.tar.gz';
let modelPromise, enginePromise, speechRun=0, cancelCapture=()=>{};
function loadEngine(){
 if(window.Vosk)return Promise.resolve();
 if(!enginePromise)enginePromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
  script.integrity='sha384-nqyY8clHf93uBYFkgkACShMTuvE3U57yXSJaf0Ws+XgzcoUe6OB/1BiOfHqKOWeg';
  script.crossOrigin='anonymous';script.onload=resolve;
  script.onerror=()=>{enginePromise=null;script.remove();reject(Error('Speech engine download failed. Check your connection and retry.'))};
  document.head.append(script);
 });
 return enginePromise;
}
function cancelSpeech(){
 speechRun++;cancelCapture();cancelCapture=()=>{};mic.disabled=false;mic.textContent='Start live conversation';mic.dataset.listening='';byId('stopLive').hidden=true;
 window.speechSynthesis?.cancel();speakingReply=false;
}
function stopSession(){cancelSpeech();voice.textContent='Microphone stopped. You can still type a message.'}
byId('stopLive').onclick=stopSession;
mic.onclick=async()=>{
 if(!byId('stopLive').hidden){stopSession();return}
 const run=++speechRun;let stream,context,node,source,recognition,done=false,partial='';
 const current=()=>!done&&run===speechRun;
 function release(){node?.disconnect();source?.disconnect();if(node)node.onaudioprocess=null;stream?.getTracks().forEach(t=>t.stop());recognition?.remove();if(context&&context.state!=='closed')context.close().catch(()=>{})}
 cancelCapture=()=>{done=true;release()};byId('stopLive').hidden=false;mic.textContent='Stop live conversation';
 try{
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error();
  const permission=await navigator.permissions?.query({name:'microphone'}).catch(()=>null);
  if(!current())return;
  if(permission?.state==='denied')throw new DOMException('Microphone permission denied','NotAllowedError');
  voice.textContent='Allow the microphone for this conversation.';
  context=new AudioContext({sampleRate:16000});
  const resume=context.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true},video:false});
  if(!current()){release();return}await resume;
  voice.textContent='Microphone allowed. Preparing local English recognition (about 46 MB on first use)…';
  await loadEngine();if(!current())return;
  if(!modelPromise)modelPromise=new Promise((resolve,reject)=>{
   const model=new Vosk.Model(speechModelURL,-2);
   const fail=()=>{model.terminate();reject(Error('English model unavailable'))};
   const deadline=setTimeout(fail,150000);
   model.on('load',m=>{clearTimeout(deadline);if(m.result)resolve(model);else fail()});
   model.on('error',()=>{clearTimeout(deadline);fail()});
  }).catch(e=>{modelPromise=null;throw e});
  const model=await modelPromise;if(run!==speechRun)return;

  recognition=new model.KaldiRecognizer(context.sampleRate);
  function transcript(text){
   let base=words.value;
   if(partial&&base.endsWith(partial))base=base.slice(0,-partial.length);
   else if(base&&!base.endsWith('\n'))base+='\n';
   words.value=base+text;partial=text;
  }
  recognition.on('partialresult',m=>{if(!current()||speakingReply)return;const t=m.result?.partial;if(t){transcript(t);if(emergencyWords(t))urgent()}});
  recognition.on('result',m=>{if(!current()||speakingReply)return;const t=m.result?.text;if(t){transcript(t);partial='';handleTurn(t)}});
  source=context.createMediaStreamSource(stream);node=context.createScriptProcessor(4096,1,1);
  node.onaudioprocess=e=>{if(current()&&!speakingReply)recognition.acceptWaveform(e.inputBuffer)};
  source.connect(node);node.connect(context.destination);mic.dataset.listening='yes';
  voice.textContent='Listening locally. Pause between messages. The microphone stays on until you stop.';
  stream.getAudioTracks()[0].onended=()=>{if(current())stopSession()};
 }catch(e){if(!current())return;cancelSpeech();voice.textContent=e?.name==='NotAllowedError'?'Microphone permission denied. Allow microphone access in Chrome site settings and Android app permissions, or type a message below.':'Local speech unavailable. Check the model download or microphone, or type a message below.';words.focus()}
};
window.addEventListener('pagehide',cancelSpeech);

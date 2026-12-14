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
function cancelSpeech(){speechRun++;cancelCapture();cancelCapture=()=>{};mic.disabled=false;mic.textContent='🎙 Speak on this device'}
mic.onclick=async()=>{
 if(mic.dataset.listening==='yes'){cancelCapture(true);return}
 const run=++speechRun;let stream,context,node,source,recognition,timer,done=false;
 const prefix=words.value.trim();
 function release(){clearTimeout(timer);node?.disconnect();source?.disconnect();if(node)node.onaudioprocess=null;stream?.getTracks().forEach(t=>t.stop());if(context&&context.state!=='closed')context.close().catch(()=>{})}
 function finish(submit){if(done)return;done=true;release();recognition?.remove();mic.dataset.listening='';mic.disabled=false;mic.textContent='🎙 Speak on this device';cancelCapture=()=>{};if(submit&&run===speechRun)findCare()}
 cancelCapture=(submit=false)=>{if(submit&&recognition){release();recognition.retrieveFinalResult();timer=setTimeout(()=>finish(Boolean(words.value.trim())),1500)}else finish(false)};
 mic.disabled=true;
 try{
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('Open the HTTPS preview in Chrome, or type below.');
  voice.textContent='Preparing English speech recognition. The first download is about 46 MB. Audio stays on this device.';
  await loadEngine();if(run!==speechRun)return;
  if(!modelPromise)modelPromise=new Promise((resolve,reject)=>{
   const model=new Vosk.Model(speechModelURL,-2);
   const fail=()=>{model.terminate();reject(Error('English model unavailable'))};
   const deadline=setTimeout(fail,150000);
   model.on('load',m=>{clearTimeout(deadline);if(m.result)resolve(model);else fail()});
   model.on('error',()=>{clearTimeout(deadline);fail()});
  }).catch(e=>{modelPromise=null;throw e});
  const model=await modelPromise;if(run!==speechRun)return;
  context=new AudioContext({sampleRate:16000});await context.resume();
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true},video:false});
  if(run!==speechRun){release();return}
  recognition=new model.KaldiRecognizer(context.sampleRate);
  const update=s=>{if(s&&!done&&run===speechRun)words.value=[prefix,s].filter(Boolean).join(' ')};
  recognition.on('partialresult',m=>update(m.result?.partial));
  recognition.on('result',m=>{if(done||run!==speechRun)return;const s=m.result?.text;if(s){update(s);finish(true)}});
  source=context.createMediaStreamSource(stream);node=context.createScriptProcessor(4096,1,1);
  node.onaudioprocess=e=>{if(!done)recognition.acceptWaveform(e.inputBuffer)};
  source.connect(node);node.connect(context.destination);mic.disabled=false;mic.dataset.listening='yes';mic.textContent='Finish speaking';
  voice.textContent='Listening locally. Say one fictional concern, then pause.';timer=setTimeout(()=>cancelCapture(true),30000);
 }catch(e){if(run!==speechRun)return;finish(false);voice.textContent=e?.name==='NotAllowedError'?'Microphone permission denied. Allow the microphone in Chrome site settings and Android app permissions, then retry, or type below.':'Speech could not start. Check the model download, microphone and device memory, then retry, or type below.';words.focus()}
};
window.addEventListener('pagehide',cancelSpeech);

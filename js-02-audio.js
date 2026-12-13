let audioCtx=null,soundOn=true,lastPunchAt=0,lastStepAt=0,flightOsc=null,flightGain=null;
function audioReady(){
  if(!soundOn)return null;
  try{if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(!audioCtx.master){const m=audioCtx.createGain(),cp=audioCtx.createDynamicsCompressor();m.gain.value=4.5;cp.threshold.value=-14;cp.knee.value=10;cp.ratio.value=6;m.connect(cp);const out=audioCtx.createGain();out.gain.value=3;cp.connect(out);out.connect(audioCtx.destination);audioCtx.master=m;}
    if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;
  }catch(e){return null}
}
function tone(freq,duration,type='sine',volume=.045,slide=0){
  const ac=audioReady();if(!ac)return;
  const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,now);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),now+duration);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.012);
  g.gain.exponentialRampToValueAtTime(.0001,now+duration);
  o.connect(g);g.connect(ac.master);o.start(now);o.stop(now+duration+.02);
}
function noise(duration=.11,volume=.025,cutoff=900){
  const ac=audioReady();if(!ac)return;
  const len=Math.max(1,Math.floor(ac.sampleRate*duration)),buf=ac.createBuffer(1,len,ac.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();
  filter.type='lowpass';filter.frequency.value=cutoff;g.gain.value=volume;
  src.buffer=buf;src.connect(filter);filter.connect(g);g.connect(ac.master);src.start();
}
function playSfx(kind){
  if(!soundOn)return;
  if(kind==='walk'){tone(155,.055,'triangle',.018,-35);noise(.045,.012,500);}
  else if(kind==='run'){tone(105,.075,'triangle',.028,-45);noise(.07,.025,700);}
  else if(kind==='jump'){tone(260,.12,'sine',.04,250);noise(.08,.018,1200);}
  else if(kind==='fly'){tone(190,.22,'sawtooth',.025,380);tone(390,.18,'sine',.018,180);}
  else if(kind==='land'){tone(95,.10,'triangle',.04,-35);noise(.09,.025,450);}
  else if(kind==='punch'){tone(180,.07,'square',.035, -95);noise(.09,.04,1500);}
  else if(kind==='sit'){tone(230,.09,'sine',.025,-70);}
}
function startFlightHum(){
  const ac=audioReady();if(!ac||flightOsc)return;
  flightOsc=ac.createOscillator();flightGain=ac.createGain();
  flightOsc.type='sawtooth';flightOsc.frequency.value=78;flightGain.gain.value=.012;
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=260;
  flightOsc.connect(f);f.connect(flightGain);flightGain.connect(ac.master);flightOsc.start();
}
function stopFlightHum(){
  if(flightOsc){try{flightOsc.stop()}catch(e){}flightOsc.disconnect();flightOsc=null;flightGain=null;}
}

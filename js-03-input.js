function triggerPunch(){
  const now=performance.now(),gap=lastPunchAt?now-lastPunchAt:360;
  lastPunchAt=now;
  // Rapid taps produce a shorter, quicker attack cycle; slower taps allow a longer strike pose.
  player.punch=Math.max(6,Math.min(18,Math.round(gap/24)));
  playSfx('punch');
  hitMobs(130,12,false,110);
}
document.getElementById('soundToggle').addEventListener('click',()=>{
  soundOn=!soundOn;
  const b=document.getElementById('soundToggle');
  b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-label',soundOn?'Tắt âm thanh':'Bật âm thanh');b.classList.toggle('muted',!soundOn);
  if(!soundOn)stopFlightHum();else if(flyMode)startFlightHum();
});

function down(k){keys[k]=true}function up(k){keys[k]=false}
document.querySelectorAll('button[data-k]').forEach(b=>{let k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();down(k);if(k.startsWith('Shift'))triggerPunch();b.setPointerCapture?.(e.pointerId)});for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>up(k));});
const stickArea=document.getElementById('stickArea'),stick=document.getElementById('stick'),knob=document.getElementById('knob');let stickPointer=null;
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy),scale=len>max?max/len:1;let mx=dx*scale/max,my=dy*scale/max;if(Math.hypot(mx,my)<.28){stickX=0;stickY=0}else{const a=Math.round(Math.atan2(my,mx)/(Math.PI/4))*(Math.PI/4);stickX=Math.round(Math.cos(a)*1000)/1000;stickY=Math.round(Math.sin(a)*1000)/1000}knob.style.left=`${50+mx*34}%`;knob.style.top=`${50+my*34}%`}
function resetStick(){stickArea.classList.remove('dragging');stickPointer=null;stickX=0;stickY=0;knob.style.left='50%';knob.style.top='50%'}
stickArea.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickArea.classList.add('dragging');stickArea.setPointerCapture(e.pointerId);moveStick(e)});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)moveStick(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stickArea.addEventListener(ev,resetStick);

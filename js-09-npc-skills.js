let talk=null,npcSpr=null;const NPC_OFF=80;
let skillEffect=null;
const skillInfo={kame:{name:'Kamehameha',cost:24,color:'#59c9ff',kind:'beam',sound:720},genki:{name:'Genki Dama',cost:38,color:'#ffd65c',kind:'orb',sound:430},dragon:{name:'Long Quyền',cost:30,color:'#ff9a36',kind:'dragon',sound:250},kienzan:{name:'Kienzan',cost:18,color:'#d8e4ff',kind:'disc',sound:900}};
function useSkill(id){
 const sk=skillInfo[id];if(!sk)return;const SL_=window.skillLv||0,cost_=Math.round(sk.cost*Math.max(.4,1-.2*SL_));
 if(mana<cost_){questLine.textContent='🔵 Không đủ mana! Hãy nghỉ một chút để hồi năng lượng.';dialogueTicks=150;tone(120,.12,'sine',.025,-35);return;}
 mana-=cost_;hitMobs({kame:640,genki:440,dragon:320,kienzan:480}[id]*(1+.2*SL_),{kame:45,genki:80,dragon:55,kienzan:40}[id]*(1+.25*SL_),id!=='genki',{kame:95,genki:230,dragon:240,kienzan:125}[id]*(1+.2*SL_),true);skillEffect={id,kind:sk.kind,color:sk.color,age:0,x:player.x+player.dir*48,y:player.y-88,dir:player.dir};
 player.punch=Math.max(player.punch,7);
 if(id==='kame'){tone(sk.sound,.24,'sawtooth',.055,620);tone(260,.18,'sine',.035,420);}
 else if(id==='genki'){tone(sk.sound,.35,'sine',.05,260);tone(210,.25,'triangle',.025,180);}
 else if(id==='dragon'){tone(sk.sound,.16,'square',.05,330);noise(.12,.07,900);}
 else{tone(sk.sound,.12,'triangle',.045,-360);noise(.09,.035,1600);}
 questLine.textContent='✨ Đã sử dụng '+sk.name+' (mana -'+cost_+')';dialogueTicks=150;
}
document.getElementById('skillKame').addEventListener('click',()=>useSkill('kame'));
document.getElementById('skillGenki').addEventListener('click',()=>useSkill('genki'));
document.getElementById('skillDragon').addEventListener('click',()=>useSkill('dragon'));
document.getElementById('skillKienzan').addEventListener('click',()=>useSkill('kienzan'));
function drawSkillEffect(){
 if(!skillEffect)return;const e=skillEffect;e.age+=DT;
 const px=e.x-cam,py=430+e.y;ctx.save();
 if(e.kind==='beam'){
  const length=Math.min(620,e.age*24);ctx.globalAlpha=Math.max(0,1-e.age/30);
  const grad=ctx.createLinearGradient(px,py,px+e.dir*length,py);grad.addColorStop(0,'#eafaff');grad.addColorStop(.35,e.color);grad.addColorStop(1,'rgba(70,150,255,0)');
  ctx.strokeStyle=grad;ctx.lineWidth=18+Math.sin(e.age)*4;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+e.dir*length,py);ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+e.dir*length,py);ctx.stroke();
 }else{
  const travel=Math.min(420,e.age*10),cx=px+e.dir*travel,cy=py-(e.kind==='orb'?Math.min(85,e.age*2):0);ctx.globalAlpha=Math.max(0,1-e.age/42);
  if(e.kind==='orb'){ctx.shadowColor=e.color;ctx.shadowBlur=24;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(cx,cy,Math.min(31,9+e.age),0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff7c8';ctx.beginPath();ctx.arc(cx-7,cy-8,8,0,Math.PI*2);ctx.fill();}
  if(e.kind==='dragon'){ctx.shadowColor=e.color;ctx.shadowBlur=20;ctx.strokeStyle=e.color;ctx.lineWidth=13;ctx.beginPath();ctx.arc(cx,cy,22+e.age*1.2,0,Math.PI*1.6);ctx.stroke();ctx.fillStyle='#fff0a6';ctx.beginPath();ctx.arc(cx,cy,10,0,Math.PI*2);ctx.fill();}
  if(e.kind==='disc'){ctx.translate(cx,cy);ctx.rotate(e.age*.45);ctx.shadowColor=e.color;ctx.shadowBlur=18;ctx.fillStyle=e.color;ctx.beginPath();ctx.ellipse(0,0,28,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}
 }
 ctx.restore();if(e.age>(e.kind==='beam'?30:42))skillEffect=null;
}

function say(text,ticks){talk={text,age:0,life:ticks};}
function talkToRoshi(){
  if(questStage===0){questStage=2;say('Cháu muốn mạnh hơn? Hãy sang Map Khủng Long ở cuối làng để luyện cấp nhé!',420);}
  else if(questStage===1)say('Cứ luyện tập đều đặn. Đừng quên giữ mana khi bay!',360);
  else say('Tốt lắm! Cháu đã hoàn thành bài luyện tập đầu tiên.',320);
  tone(520,.08,'sine',.05,120);
}
c.addEventListener('pointerdown',e=>{
  const r=c.getBoundingClientRect(),gx=(e.clientX-r.left)*960/r.width,gy=(e.clientY-r.top)*540/r.height;
  if(talk&&gy>80&&gy<215&&gx>150&&gx<810){talk=null;return;}
  const gx0=(mapId==='village'?gateX:backGateX)-cam;
  if(!fadeDir&&Math.abs(gx-gx0)<80&&gy>250&&gy<450){
    if(Math.abs(player.x-(mapId==='village'?gateX:backGateX))<170)switchMap(mapId==='village'?'dino':'village');
    else{questLine.textContent='📜 Hãy chạy lại gần cổng rồi chạm để chuyển map.';dialogueTicks=150;}
    return;
  }
  if(mapId!=='village')return;
  const nx=npcX+NPC_OFF-cam;
  if(Math.abs(gx-nx)<85&&gy>215&&gy<450){
    if(Math.abs(player.x-npcX)<190&&player.ground)talkToRoshi();
    else{questLine.textContent='📜 Hãy chạy lại gần Quy Lão rồi chạm vào ông để nói chuyện.';dialogueTicks=150;}
  }
});


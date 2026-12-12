/* ===== BƯỚC 2: nhảy, combo đòn kết, số sát thương to + chí mạng, AUTO tự đuổi đánh quái ===== */
(function(){
/* ---- nút NHẢY: đặt vào ô trống cạnh Kienzan ---- */
const grid=document.querySelector('.skill-grid');
if(grid&&grid.children[9]&&grid.children[9].tagName==='SPAN'){
  const b=document.createElement('button');b.className='skill-btn jump';b.id='jumpBtn';b.innerHTML='<span>⤴</span><small>Nhảy</small>';
  b.addEventListener('pointerdown',e=>{e.preventDefault();window.jumpReq=true});
  grid.replaceChild(b,grid.children[9]);
}

/* ---- combo đòn: 3 đòn liên tiếp (trong 0,65s) -> ĐÒN KẾT mạnh hơn + lao tới ---- */
const _tp=triggerPunch;let chain=0,chainT=0;
triggerPunch=function(){
  const n=performance.now();chain=(n-chainT<650)?chain+1:1;chainT=n;
  _tp();
  player.vx+=player.dir*(chain%3===0?4.5:2.2);          // bước lao theo mỗi đòn
  if(chain%3===0){hitMobs(150,16,false,120);addFloat(player.x+player.dir*70,-215,'ĐÒN KẾT!','#ffd45a');addFx(player.x+player.dir*90,-90,'star')}
};

/* ---- số sát thương to, rõ; chí mạng cam + phóng to ---- */
drawFloats=function(dt){
  for(let i=floats.length-1;i>=0;i--){
    const f=floats[i];f.age+=dt;if(f.age>60){floats.splice(i,1);continue}
    if(f.ox===undefined)f.ox=(Math.random()-.5)*26;
    const a=Math.min(1,(60-f.age)/20),m=/^(CHÍ MẠNG! )?-(\d+)$/.exec(f.text),sx=f.x-cam+(m?f.ox:0);
    ctx.globalAlpha=a;ctx.textAlign='center';ctx.lineJoin='round';
    if(m){
      const crit=!!m[1],pop=1+Math.max(0,(9-f.age)/9)*(crit?.8:.5),size=(crit?46:30)*pop;
      const y=433+f.y-f.age*(crit?1.1:.9)-Math.sin(Math.min(f.age,14)/14*Math.PI)*10;
      ctx.font='800 '+size+'px "Baloo 2",sans-serif';ctx.strokeStyle='#3a1200';ctx.lineWidth=size*.22;
      ctx.strokeText(m[2],sx,y);ctx.fillStyle=crit?'#ffb02e':'#fff4b8';ctx.fillText(m[2],sx,y);
      if(crit){ctx.font='800 17px "Baloo 2",sans-serif';ctx.lineWidth=4;ctx.strokeText('CHÍ MẠNG!',sx,y-size*.95);ctx.fillStyle='#ff5a3a';ctx.fillText('CHÍ MẠNG!',sx,y-size*.95)}
    }else{
      const y=433+f.y-f.age*.9;ctx.font='800 20px "Baloo 2",sans-serif';ctx.fillStyle=f.col;ctx.strokeStyle='#0008';ctx.lineWidth=4;
      ctx.strokeText(f.text,sx,y);ctx.fillText(f.text,sx,y);
    }
    ctx.textAlign='left';ctx.globalAlpha=1;
  }
};

/* ---- AUTO: tự đuổi quái gần nhất, đánh, dùng chiêu với tinh anh/boss, uống máu khi yếu, nhặt đồ ---- */
let lastAtk=0,lastSkill=0,lastPot=0;
function stopAuto(msg){window.autoMode=false;const b=document.getElementById('h2Auto');if(b)b.classList.remove('on');stickX=0;stickY=0;noteMsg(msg)}
function walk(x,stop){const d=x-player.x;stickY=flyMode?.9:0;stickX=(!window.holdMode&&Math.abs(d)>stop)?Math.sign(d):0}
window.autoStep=function(){
  if(!window.autoMode||panelOpen||fadeDir||pendingDeath)return;
  if(typeof stickPointer!=='undefined'&&stickPointer!==null)return;          // đang tự kéo cần -> ưu tiên người chơi
  const now=performance.now();
  if(hp<maxHp*.35&&now-lastPot>1500){lastPot=now;useQuick('hp')}
  if(mapId!=='dino'){stopAuto('Auto: hãy vào Map Khủng Long để có quái đánh.');return}
  let tg=null,best=1e9;for(const m of mobs){if(!aliveM(m))continue;const d=Math.abs(m.x-player.x);if(d<best){best=d;tg=m}}
  let drop=null,bd=1e9;for(const d of drops){const q=Math.abs(d.x-player.x);if(q<bd&&q<380){bd=q;drop=d}}
  if(!tg){if(drop){walk(drop.x,24);return}stopAuto('Auto: đã hạ hết quái 🏆');return}
  if(drop&&best>260){walk(drop.x,24);return}                                   // nhặt đồ rơi trước khi đi tiếp
  const dx=tg.x-player.x,ad=Math.abs(dx);
  if(ad<260)player.dir=dx<0?-1:1;
  walk(tg.x,ad>105?96:1e9);                                                    // áp sát ~95px rồi đứng đánh
  if(ad<=118&&now-lastAtk>240){lastAtk=now;triggerPunch()}
  if((tg.T.elite||tg.T.boss)&&mana>maxMana*.5&&now-lastSkill>1800&&ad<600){lastSkill=now;player.dir=dx<0?-1:1;useSkill(ad>150?'kame':'dragon')}
};
})();

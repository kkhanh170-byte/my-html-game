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

/* ---- AUTO: tự đuổi quái gần nhất, đánh, dùng chiêu với tinh anh/boss, dùng kỹ năng + uống bình/đậu/thịt khi cần, nhặt đồ ---- */
let lastAtk=0,lastSkill=0,lastHp=0,lastMp=0;
/* --- Auto dùng chiêu: tự theo dõi hồi chiêu (khớp file 18) --- */
const rdy={kienzan:0,kame:0,genki:0,dragon:0},CDS={kienzan:5,kame:4,genki:12,dragon:7},RNG={kienzan:480,kame:640,genki:440,dragon:320},COST={kienzan:18,kame:24,genki:38,dragon:30};
const slv=()=>window.skillLv||0;
function autoSkill(tg,ad,dx,now){
  if(now-lastSkill<700)return;
  const big=!!(tg.T.elite||tg.T.boss);
  /* tinh anh/boss: dùng hết kỹ năng, chỉ chừa 10% mana. Quái thường: dùng khi mana còn trên 40% sau khi tung chiêu (đỡ phí mana đầy) */
  const keep=maxMana*(big?.1:.4),order=big?['genki','kame','dragon','kienzan']:['kienzan','dragon','kame'];
  for(const id of order){
    if(now<rdy[id]||ad>RNG[id]*.9)continue;
    const cost=Math.round(COST[id]*Math.max(.4,1-.2*slv()));
    if(mana-cost<keep)continue;
    const m0=mana;lastSkill=now;player.dir=dx<0?-1:1;useSkill(id);
    rdy[id]=now+(mana<m0?CDS[id]*Math.max(.5,1-.05*slv())*1000:1000);
    return}
}
/* --- Auto hồi phục: bình HP -> đậu/thịt; bình MP -> đậu. Tự đổi sang loại bình còn trong túi --- */
const cnt=id=>{const e=document.getElementById(id),c=e&&e.querySelector('.qc');return c?(+c.textContent||0):0};
const clk=id=>{const e=document.getElementById(id);if(e)e.click()};
function fixQuick(t){
  if(potCount(QUICK[t])>0)return true;
  for(const k of POT_TIERS[t])if(potCount(k)>0){QUICK[t]=k;if(typeof updateQuick==='function')updateQuick();return true}
  return false}
function autoHeal(now){
  if(hp<maxHp*.5&&now-lastHp>1200){
    if(fixQuick('hp')){lastHp=now;useQuick('hp')}
    else if(hp<maxHp*.3&&cnt('quickBean')>0){lastHp=now;clk('quickBean')}
    else if(cnt('quickMeat')>0){lastHp=now;clk('quickMeat')}}
  if(mana<maxMana*.2&&now-lastMp>1200){
    if(fixQuick('mp')){lastMp=now;useQuick('mp')}
    else if(mana<maxMana*.1&&cnt('quickBean')>0){lastMp=now;clk('quickBean')}}
}
function stopAuto(msg){window.autoMode=false;const b=document.getElementById('h2Auto');if(b)b.classList.remove('on');stickX=0;stickY=0;noteMsg(msg)}
function walk(x,stop){const d=x-player.x;stickY=flyMode?.9:0;stickX=Math.abs(d)>stop?Math.sign(d):0}
let aim=null,aimAt=0,aimHp=0,dAim=null,dAt=0,dBest=0,dSeen=0;
window.autoStep=function(){
  if(!window.autoMode||panelOpen||fadeDir||pendingDeath)return;
  if(typeof stickPointer!=='undefined'&&stickPointer!==null)return;          // đang tự kéo cần -> ưu tiên người chơi
  const now=performance.now();
  autoHeal(now);
  if(mapId!=='dino'){stopAuto('Auto: hãy vào Map Khủng Long để có quái đánh.');return}
  let tg=null,best=1e9;for(const m of mobs){if(!aliveM(m)||m._skip>now)continue;const d=Math.abs(m.x-player.x);if(d<best){best=d;tg=m}}
  /* nhặt đồ + ngọc trên TOÀN bản đồ; quái ở sát bên (<=220) thì đánh trước */
  let drop=null,bd=1e9;for(const d of drops.concat(window.ballList?ballList():[])){if(d._skip)continue;const q=Math.abs(d.x-player.x);if(q<bd){bd=q;drop=d}}
  if(drop&&(!tg||best>220)){
    // 2,5 giây không lại gần thêm được (túi đầy, đồ kẹt...) thì bỏ qua món đó
    if(drop!==dAim||now-dSeen>300||bd<dBest-10){dAim=drop;dBest=bd;dAt=now}else if(now-dAt>2500)drop._skip=true;
    dSeen=now;walk(drop.x,8);return}
  const chest=window.caveChest?caveChest():null;if(chest!=null){walk(chest,20);return}   // bí cảnh: tự đến mở hòm
  if(!tg){stickX=0;stickY=flyMode?.9:0;return}                                  // chờ quái hồi sinh, Auto không tự tắt
  const dx=tg.x-player.x,ad=Math.abs(dx),diff=(tg.alt||0)+player.y;            // diff > 0: quái cao hơn mình
  if(ad<260)player.dir=dx<0?-1:1;
  walk(tg.x,96);
  if(ad<=170){
    if(flyMode)stickY=diff>30?-.9:diff<-30?.9:0;                               // bay ngang tầm quái
    else if(diff>100&&mana>15)stickY=-1;                                       // quái quá cao -> cất cánh
    else if(diff>55&&player.ground)window.jumpReq=true;                        // cao vừa -> nhảy
  }
  if(ad<=118&&Math.abs(diff)<=80&&now-lastAtk>240){lastAtk=now;triggerPunch()}
  // 7 giây không làm quái mất máu -> đổi mục tiêu
  if(tg!==aim||tg.hp<aimHp||ad>170){aim=tg;aimAt=now;aimHp=tg.hp}
  else if(now-aimAt>7000){tg._skip=now+6000;aim=null}
  autoSkill(tg,ad,dx,now);
};
setInterval(window.autoStep,50);   // trước đây thiếu dòng này nên Auto không bao giờ chạy
})();

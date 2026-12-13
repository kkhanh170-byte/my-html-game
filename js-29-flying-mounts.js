/* ===== BƯỚC 10: THÚ BAY (Flying Mounts) – sprite sheet than-bay.jpg (4 hàng thú x 3 cột: idle / bay / tăng tốc) ===== */
(function(){
const SHEET_SRC='than-bay.jpg';
/* tw: bề rộng thú trên màn hình; sx,sy: điểm chân Goku đứng trên thú (tỉ lệ trong khung thân thú ở ô idle) */
const FM=[
 {n:'Cân Đẩu Vân',e:'☁️',tw:118,sx:.5,sy:.30,spd:25,maxKi:100,kiCut:30,d:'+25% tốc bay · +100 KI tối đa · giảm 30% KI tiêu hao chiêu'},
 {n:'Thằn Lằn Bay Thuần Hóa',e:'🦖',tw:170,sx:.52,sy:.50,spd:40,kiAtk:30,maxHp:250,fire:1,d:'+40% tốc bay · +30 sức chưởng · +250 HP · tự bắn cầu lửa mỗi 3s'},
 {n:'Tàu Lượn Capsule',e:'🛸',tw:132,sx:.34,sy:.20,spd:65,def:80,maxKi:500,kiRegen:10,cut:15,d:'+65% tốc bay · +80 giáp · +500 KI · +10 hồi KI · giảm 15% sát thương nhận'},
 {n:'Rồng Thần Mini Hoàng Kim',e:'🐲',tw:156,sx:.5,sy:.38,spd:100,kiAtk:150,crit:15,kame:25,magnet:1,d:'+100% tốc bay · +150 sức chưởng · +15% chí mạng · +25% Kamehameha · tự hút vàng/đồ rơi'}
];
let eq=0,ride=false;   // eq: 0 = không trang bị, 1..4 = loại thú
try{eq=+localStorage.getItem('lq_fm')||0;ride=localStorage.getItem('lq_fm_ride')==='1'}catch(e){}
if(eq<0||eq>FM.length)eq=0;if(!eq)ride=false;
const save=()=>{try{localStorage.setItem('lq_fm',eq);localStorage.setItem('lq_fm_ride',ride?'1':'0')}catch(e){}};
const cur=()=>ride&&eq?FM[eq-1]:null;
window.flyMountOn=!!cur();

/* ---------- nạp sprite sheet + tự xóa nền trắng ---------- */
let SH=null,CW=0,CH=0,ok=false,raw=null;const info=[],thumb=[];
function cutBg(img){
  const W=img.naturalWidth,H=img.naturalHeight,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
  let d;try{d=c.getImageData(0,0,W,H)}catch(e){return null}    // mở bằng file:// sẽ bị chặn -> dùng chế độ dự phòng
  const px=d.data,N=W*H,bg=new Uint8Array(N),st=new Int32Array(N);let sp=0;
  const light=i=>{const o=i*4;return px[o]>=232&&px[o+1]>=232&&px[o+2]>=232};
  const seed=i=>{if(!bg[i]&&light(i)){bg[i]=1;st[sp++]=i}};
  for(let x=0;x<W;x++){seed(x);seed((H-1)*W+x)}for(let y=0;y<H;y++){seed(y*W);seed(y*W+W-1)}
  while(sp){const i=st[--sp],x=i%W,y=(i/W)|0;
    if(x>0)seed(i-1);if(x<W-1)seed(i+1);if(y>0)seed(i-W);if(y<H-1)seed(i+W)}
  const edge=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(bg[i])continue;
    let nb=false;for(let dy=-1;dy<=1&&!nb;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&bg[Y*W+X]){nb=true;break}}
    if(nb)edge.push(i)}
  for(let i=0;i<N;i++)if(bg[i])px[i*4+3]=0;
  for(const i of edge){const o=i*4,m=Math.min(px[o],px[o+1],px[o+2]),a=Math.max(0,Math.min(1,(255-m)/50));
    if(a<1&&a>0){for(let k=0;k<3;k++)px[o+k]=Math.max(0,Math.min(255,Math.round((px[o+k]-(1-a)*255)/a)))}px[o+3]=Math.round(a*255)}
  c.putImageData(d,0,0);return cv;
}
function bbox(cv,x0,y0,w,h){const d=cv.getContext('2d').getImageData(x0,y0,w,h).data;let a=w,b=h,c=0,e=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>e)e=y}
  return c<a?[0,0,w,h]:[a,b,c-a+1,e-b+1]}
function prep(img){
  raw=img;CW=Math.floor(img.naturalWidth/3);CH=Math.floor(img.naturalHeight/4);
  SH=cutBg(img);
  if(SH){
    for(let r=0;r<4;r++){
      const [bx,by,bw,bh]=bbox(SH,0,r*CH,CW,CH),f=FM[r];
      info[r]={k:f.tw/bw,ax:bx+bw*f.sx,ay:by+bh*f.sy};
      const t=document.createElement('canvas');t.width=t.height=72;const g=t.getContext('2d'),s=Math.min(64/bw,64/bh);
      g.drawImage(SH,bx,r*CH+by,bw,bh,36-bw*s/2,36-bh*s/2,bw*s,bh*s);try{thumb[r]=t.toDataURL()}catch(e){}
    }
  }else{for(let r=0;r<4;r++)info[r]={k:FM[r].tw/220,ax:CW*FM[r].sx,ay:CH*(.3+FM[r].sy*.4)}}
  ok=true;refreshQuick();
}
const im=new Image();im.onload=()=>{try{prep(im)}catch(e){console.warn('than-bay',e)}};im.onerror=()=>{console.warn('Không thấy than-bay.jpg – dùng emoji dự phòng')};im.src=SHEET_SRC;

/* ---------- chỉ số ---------- */
const rc=recalc;
recalc=function(){rc();const m=cur();window.flyMountOn=!!m;if(!m)return;
  spdPct+=m.spd;maxMana+=m.maxKi||0;kiAtk+=m.kiAtk||0;maxHp+=m.maxHp||0;defv+=m.def||0;kiRegen+=m.kiRegen||0;
  if(m.crit)critRate=Math.min(100,critRate+m.crit);
  hp=Math.min(hp,maxHp);mana=Math.min(mana,maxMana)};
function setRide(v){if(v&&!eq){noteMsg('🕊️ Hãy trang bị Thú Bay trong Túi đồ → Trang Bị');return}
  if(ride===v)return;ride=v;save();
  if(v){player.vy=-5;if(!flyMode){flyMode=true;player.ground=false;if(window.playSfx)playSfx('fly');startFlightHum()}}
  else if(flyMode){flyMode=false;stopFlightHum();player.vy=2}
  recalc();refreshQuick();if(panelOpen)renderPanel();
  if(window.addFloat)addFloat(player.x,-230,v?'Cưỡi '+FM[eq-1].n:'Xuống thú','#ffe27a')}
function equip(i){ // i: 1..4, hoặc 0 = tháo
  if(i===eq||i===0){eq=0;ride=false;save();if(flyMode){flyMode=false;stopFlightHum();player.vy=2}recalc();refreshQuick();return}
  eq=i;ride=true;save();recalc();
  if(!flyMode){player.vy=-5;flyMode=true;player.ground=false;startFlightHum()}refreshQuick()}

/* ---------- mỗi khung hình: tự bay, không tốn KI, vẽ thú dưới chân ---------- */
let fires=[],fireT=0,frameStat=0;
function tick(m){
  const dt=window.DT||1;
  if(!flyMode){flyMode=true;player.ground=false;startFlightHum()}
  mana=Math.min(maxMana,mana+(.16+.13+(kiRegen||0)/60)*dt);          // bù KI bay (+hồi KI như khi đứng)
  const gy=window.groundAt?groundAt(player.x,player.y,1,false):0;
  if(player.y>gy-42){player.y=gy-42;if(player.vy>0)player.vy=0}      // luôn lơ lửng, không chạm đất
  if(m.fire&&!panelOpen&&mapId!=='village'){
    fireT+=dt;if(fireT>=180){const tg=mobs.filter(q=>aliveM(q)&&Math.abs(q.x-player.x)<720).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
      if(tg){fireT=0;fires.push({x:player.x+player.dir*60,y:-player.y+10,tg,age:0})}else fireT=150}}
}
function stepFires(){
  const dt=window.DT||1;
  for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.age+=dt;const t=f.tg;
    if(!t||!aliveM(t)||f.age>110){fires.splice(i,1);continue}
    const tx=t.x,ty=mobCY(t),dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1,sp=Math.min(d,15*dt);f.x+=dx/d*sp;f.y+=dy/d*sp;
    if(d<34){const v=(60+level*4+kiAtk)*(1+atkBonus/100)*(.9+Math.random()*.2);damageMob(t,Math.round(v),false);if(window.addFx)addFx(t.x,-ty,'star');fires.splice(i,1);continue}
    const sx=f.x-cam,sy=430-f.y;if(sx<-40||sx>1000)continue;
    const g=ctx.createRadialGradient(sx,sy,2,sx,sy,17);g.addColorStop(0,'#fff6b0');g.addColorStop(.45,'#ff9a2a');g.addColorStop(1,'rgba(255,60,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,17,0,6.283);ctx.fill();
    ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(sx-dx/d*14,sy+dy/d*14,10,0,6.283);ctx.fill();ctx.globalAlpha=1}
}
const dustO=drawDust;
drawDust=function(){
  dustO();
  const m=cur();if(!m){fires.length=0;return}
  tick(m);window.mountLift=0;
  const r=eq-1,I=info[r],now=performance.now();
  const sp=Math.abs(player.vx),cap=14.5*(1+spdPct/100),fr=sp>cap*.8?2:sp>1.2?1:0;
  const sx=player.x-cam,fy=430+player.y+Math.sin(now/260)*5+4+Math.sin(now/170)*2;
  ctx.save();ctx.translate(sx,fy);ctx.rotate(Math.max(-.12,Math.min(.12,player.vx*.008)));
  if(player.dir<0)ctx.scale(-1,1);
  if(ok&&I){const src=SH||raw,k=I.k;
    if(!SH)ctx.globalCompositeOperation='multiply';
    ctx.drawImage(src,fr*CW,r*CH,CW,CH,-I.ax*k,-I.ay*k,CW*k,CH*k);ctx.globalCompositeOperation='source-over'}
  else{ctx.font='70px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(m.e,0,18)}
  ctx.restore();
  stepFires();
};

/* ---------- hiệu ứng riêng ---------- */
const hp0=hurtPlayer;
hurtPlayer=function(d,x){const m=cur();if(m&&m.cut)d=d*(100-m.cut)/100;return hp0(d,x)};
const hm0=hitMobs;
hitMobs=function(a,b,c,d,s){const m=cur();
  if(s&&window._fmKame&&m&&m.kame){const k=kiAtk;kiAtk=k*(100+m.kame)/100;try{hm0(a,b*(100+m.kame)/100,c,d,s)}finally{kiAtk=k}}
  else hm0(a,b,c,d,s)};
const us0=useSkill;
useSkill=function(id){const m=cur(),m0=mana;window._fmKame=id==='kame';
  try{us0(id)}finally{window._fmKame=false}
  if(m&&m.kiCut&&mana<m0)mana=Math.min(maxMana,mana+(m0-mana)*m.kiCut/100)};
const dd0=drawDrops;
drawDrops=function(dt){const m=cur();
  if(m&&m.magnet){const chest=-player.y+60;
    for(const d of drops){if(d.age<22||d.mag)continue;
      const full=d.k!=='coin'&&ITEMS[d.k]&&!ITEMS[d.k].slot&&!bag.find(b=>b.k===d.k)&&bag.length>=BAG_MAX||d.k!=='coin'&&ITEMS[d.k]&&ITEMS[d.k].slot&&bag.length>=BAG_MAX;
      if(!full&&Math.hypot(d.x-player.x,d.alt-chest)<650){d.mag=true;d.rest=false}}}
  return dd0(dt)};

/* ---------- nút cưỡi nhanh cạnh nút Nhảy/Bay ---------- */
const st=document.createElement('style');
st.textContent='.skill-grid .skill-btn.fmq{right:-4px;top:-47px;width:42px;height:42px;border-radius:50%;background:linear-gradient(145deg,#f6d86b,#9a6a14);border:2px solid #fff3c0;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center;opacity:.8}'
+'.skill-grid .skill-btn.fmq img{width:34px;height:34px;object-fit:contain;pointer-events:none}.skill-grid .skill-btn.fmq span{font-size:22px}'
+'.skill-grid .skill-btn.fmq.on{opacity:1;box-shadow:0 0 0 3px #7ff0ff,0 0 14px #5fe4ff}'
+'.fmbox{margin:8px 0;padding:8px;border-radius:12px;background:#12243b;border:1px solid #2f5078;color:#dbe9e2}.fmbox .fmh{font-weight:800;color:#ffe9a8;margin-bottom:6px;font-size:14px}'
+'.fmg{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fmc{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;border-radius:10px;background:#17303a;border:2px solid transparent;text-align:center}'
+'.fmc.on{border-color:#7ff0ff}.fmc img{width:52px;height:52px;object-fit:contain}.fmc .em{font-size:36px;height:52px;line-height:52px}.fmc b{font-size:12px;color:#ffe9a8}.fmc small{font-size:10px;line-height:12px;color:#b9d3df}.fmc .btn{padding:5px 10px;font-size:12px}';
document.head.appendChild(st);
const grid=document.querySelector('.skill-grid'),q=document.createElement('button');q.className='skill-btn fmq';q.id='fmQuick';q.setAttribute('aria-label','Cưỡi / xuống thú bay');
if(grid)grid.appendChild(q);
function refreshQuick(){const r=eq?eq-1:0,t=thumb[r];q.innerHTML=t?'<img src="'+t+'" alt="">':'<span>'+FM[r].e+'</span>';q.classList.toggle('on',!!cur())}
q.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(panelOpen)return;setRide(!ride)});
refreshQuick();

/* ---------- mục Thú Bay trong Túi đồ (tab Trang Bị) ---------- */
const rp=renderPanel;
renderPanel=function(){
  rp();if(tab!=='equip')return;const host=document.querySelector('#pBody .idet');if(!host)return;
  let h='<div class="fmbox"><div class="fmh">🕊️ Thú Bay'+(eq?' · '+FM[eq-1].n+(ride?' (đang cưỡi)':' (đã trang bị)'):' · chưa trang bị')+'</div><div class="fmg">';
  FM.forEach((m,i)=>{const t=thumb[i];
    h+='<div class="fmc'+(eq===i+1?' on':'')+'">'+(t?'<img src="'+t+'" alt="">':'<div class="em">'+m.e+'</div>')+'<b>'+m.n+'</b><small>'+m.d+'</small>'
     +'<button class="btn'+(eq===i+1?' alt':'')+'" data-fm="'+(i+1)+'">'+(eq===i+1?'Tháo':'Trang bị')+'</button></div>'});
  h+='</div>'+(eq?'<div style="margin-top:6px;text-align:center"><button class="btn" data-fmride="1">'+(ride?'Xuống thú':'Cưỡi thú')+'</button></div>':'')+'</div>';
  host.insertAdjacentHTML('beforebegin',h)};
document.getElementById('pBody').addEventListener('click',e=>{
  const b=e.target.closest('[data-fm]');if(b){const i=+b.dataset.fm;equip(i===eq?0:i);renderPanel();return}
  if(e.target.closest('[data-fmride]')){setRide(!ride);renderPanel()}});
recalc();
})();

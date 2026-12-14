/* ===== BƯỚC 3: bản đồ mới, địa hình nhiều tầng (bục đứng), cổng dịch chuyển có tên + yêu cầu cấp ===== */
(function(){
/* ---------- Khu vực (zone) trong Địa Cầu ---------- */
const ZN={
  earth:{name:'Map Khủng Long',icon:'🦖'},
  z1:{name:'Rừng Cổ Thụ',icon:'🌲',world:4200},
  z2:{name:'Hẻm Núi Mây',icon:'⛰️',world:4600}
};
let zone='earth';window.getZone=()=>zone;
const planetNow=()=>window.getPlanet?window.getPlanet():0;

/* ---------- Bục đứng: {x, w, h} (h = độ cao so với mặt đất, nhảy tối đa ~115) ---------- */
const st=(x,w=170)=>[{x,w,h:70},{x:x+w+20,w,h:130},{x:x+(w+20)*2,w,h:70}];   // bậc thang 3 bục
const PLATS={
  village:[...st(1100),{x:2250,w:260,h:75},{x:3500,w:150,h:70}],
  earth:[...st(1000,150),{x:2150,w:260,h:90},...st(2850,140),{x:3900,w:300,h:100}],
  z1:[{x:480,w:180,h:70},{x:700,w:200,h:130},{x:1200,w:260,h:80},...st(1700,150),{x:2700,w:300,h:100},{x:3250,w:170,h:70},{x:3450,w:200,h:130},{x:3850,w:250,h:90}],
  z2:[...st(450,150),{x:1250,w:200,h:90},{x:1550,w:200,h:130},{x:1850,w:200,h:90},...st(2400,150),{x:3300,w:220,h:100},{x:3600,w:220,h:130},{x:3900,w:260,h:90}],
  p1:[...st(900,150),{x:1900,w:240,h:85},...st(2800,150),{x:3900,w:260,h:95}],
  p2:[{x:800,w:200,h:75},{x:1050,w:200,h:130},...st(1800,150),{x:2800,w:260,h:100},...st(3400,150)],
  p3:[...st(850,150),{x:1750,w:240,h:90},{x:2350,w:200,h:75},{x:2570,w:200,h:130},...st(3050,150),{x:4020,w:260,h:100}]
};
const THEME={
  village:['#d9c9a0','#8c7a58','#7fbf5a'], earth:['#9b6b43','#6b4429','#4f9b3a'],
  z1:['#7a5a3a','#4d3622','#2f8f4e'], z2:['#8d96b5','#555c7a','#d6dcff'],
  p1:['#3fb5a0','#1f6f78','#9bf0d2'], p2:['#7a3022','#3a1118','#ff8a1f'], p3:['#8a3a22','#4f1d14','#d9743a']
};
function areaKey(){
  if(window.inThap)return null;
  if(mapId==='village')return 'village';
  if(mapId!=='dino')return null;
  const p=planetNow();if(p)return 'p'+p;
  return zone;
}
/* trả về độ cao mặt đứng (y<=0) tại vị trí x; dùng cho vật lý trong js-11 */
window.groundAt=function(x,y,vy,grounded){
  const L=PLATS[areaKey()];if(!L)return 0;
  let best=0;
  for(const p of L){
    if(x<p.x-14||x>p.x+p.w+14)continue;
    const top=-p.h;
    if(y<=top+22&&(grounded||vy>=0)&&top<best)best=top;
  }
  return best;
};
/* sprite bục: PLAT_SHEET (data-platforms.js). Mỗi ô: [x,y,w,h,dòng mặt cỏ]; hàng = loại đất, cột = ngắn/vừa/dài */
const PLAT_IMG=new Image();PLAT_IMG.src=PLAT_SHEET;
const PCELL=[[0,0,166,124,18],[166,0,268,140,18],[435,0,447,146,20],[0,146,164,116,14],[166,146,269,131,17],[435,146,443,140,20],[0,286,158,112,9],[166,286,262,135,16],[435,286,434,140,19]];
const PROW={village:0,earth:0,z1:0,z2:1,p1:1,p2:2,p3:2};        // 0 = đất cỏ, 1 = đá lam, 2 = dung nham
function drawPlats(key){
  const L=PLATS[key],th=THEME[key];if(!L)return;
  for(const p of L){
    const x=p.x-cam;if(x>1000||x+p.w<-40)continue;
    const top=430-p.h,w=p.w;
    // thân vách đá, chân chạm đất
    ctx.fillStyle=th[0];ctx.beginPath();ctx.moveTo(x-6,top+6);ctx.lineTo(x+w+6,top+6);ctx.lineTo(x+w-2,top+p.h*.55);ctx.lineTo(x+w+10,436);ctx.lineTo(x-10,436);ctx.lineTo(x+2,top+p.h*.5);ctx.closePath();ctx.fill();
    // các khối đá xếp lớp
    for(let row=0,y=top+22;y<428;y+=20,row++)for(let i=8+(row%2)*18;i<w-24;i+=40){
      rounded(x+i,y,32,13,6,th[1]);rounded(x+i+3,y+1,22,4,2,'rgba(255,255,255,.22)')}
    // mặt cỏ và rễ rủ
    rounded(x-9,top-4,w+18,15,7,th[2]);ctx.fillStyle=th[2];
    for(let i=4;i<w;i+=22){ctx.beginPath();ctx.moveTo(x+i-7,top+9);ctx.lineTo(x+i,top+16+(i%3)*4);ctx.lineTo(x+i+7,top+9);ctx.fill()}
    rounded(x-5,top-2,w+10,4,2,'rgba(255,255,255,.3)');
  }
}
/* độ cao nền dưới chân quái mặt đất (quái đi lên bục thấp như bậc thang) */
function mobFloor(k,x,alt){
  const L=PLATS[k];let best=0;if(!L)return 0;
  for(const p of L)if(x>p.x+10&&x<p.x+p.w-10&&p.h<=alt+78&&p.h>best)best=p.h;
  return best;
}
const upd0=updateDrawMobs;
updateDrawMobs=function(dt){
  const k=areaKey();
  if(k)for(const m of mobs){
    if(m.T.fly||!aliveM(m))continue;
    const h=mobFloor(k,m.x,m.alt),tg=h?h+3:0;                 // +3: mặt đất quái vẽ ở y=433, người chơi ở y=430
    m.alt+=(tg-m.alt)*ease(.3,dt);if(Math.abs(tg-m.alt)<.6)m.alt=tg;
  }
  upd0(dt);
};

/* ---------- Cổng dịch chuyển ---------- */
const EARTH_PORTALS=[
  {x:700,name:'Rừng Cổ Thụ',req:5,to:'z1',col:['#9bffc0','#1fa86a'],back:230},
  {x:3750,name:'Hẻm Núi Mây',req:10,to:'z2',col:['#d6c8ff','#6a4cff'],back:230}
];
const PORTALS={
  earth:EARTH_PORTALS,
  z1:[{x:110,name:'Địa Cầu',req:0,to:'earth',col:['#9ff0ff','#5a7dff'],back:EARTH_PORTALS[0].x-120}],
  z2:[{x:110,name:'Địa Cầu',req:0,to:'earth',col:['#9ff0ff','#5a7dff'],back:EARTH_PORTALS[1].x-120}]
};
function portalsNow(){
  if(mapId!=='dino'||planetNow()||window.inThap)return null;
  return PORTALS[zone];
}
function drawPortal(p){
  const x=p.x-cam;if(x<-130||x>1090)return;
  const lock=level<p.req,ph=performance.now()/400;
  ctx.fillStyle='#6d6a62';ctx.fillRect(x-58,300,18,133);ctx.fillRect(x+40,300,18,133);
  ctx.fillStyle='#8a867b';ctx.fillRect(x-66,292,132,18);
  ctx.save();ctx.globalAlpha=lock?.5:.55+.15*Math.sin(ph);
  const g=ctx.createLinearGradient(0,310,0,433);g.addColorStop(0,lock?'#c9c9d6':p.col[0]);g.addColorStop(1,lock?'#6a6a7c':p.col[1]);
  ctx.fillStyle=g;ctx.fillRect(x-40,310,80,123);ctx.restore();
  rounded(x-72,258,144,30,8,lock?'#c8b89a':'#e3b95c');
  ctx.fillStyle='#3a2a10';ctx.font='800 15px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText(p.name,x,279);
  if(p.req>0){rounded(x-40,230,80,24,12,lock?'#ffd6d6':'#d9ffe6');ctx.fillStyle=lock?'#b02a2a':'#1c7a45';ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillText(lock?'🔒 Cần cấp '+p.req:'Cấp '+p.req+'+',x,247)}
  if(Math.abs(player.x-p.x)<170&&!fadeDir){const by=212+Math.sin(ph*2)*4;rounded(x-70,by-26,140,28,14,'#fff8e6');ctx.fillStyle='#b5531f';ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillText(lock?'Chưa đủ cấp':'👆 Chạm cổng để đi',x,by-7)}
  ctx.textAlign='left';
}

/* ---------- Nền cho map mới ---------- */
function sceneZ1(){
  const gr=ctx.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#6fcf9a');gr.addColorStop(.6,'#d7f2c0');gr.addColorStop(1,'#3f8f4a');ctx.fillStyle=gr;ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#fff6c0';ctx.beginPath();ctx.arc(780,90,40,0,7);ctx.fill();
  hill(-120,230,700,170,'#5fae7a');hill(380,220,760,180,'#4f9c6a');
  for(let i=0;i<10;i++){const x=((i*300-cam*.3)%3000+3000)%3000-200;ctx.fillStyle='#4d3622';ctx.fillRect(x,230,26,200);ctx.fillStyle=i%2?'#2f7d45':'#3a8f50';for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(x+13+(j-1)*38,225-(j%2)*18,52,0,7);ctx.fill()}}
  ctx.fillStyle='#3b7d3f';ctx.fillRect(0,405,960,135);ctx.fillStyle='#8a6a3f';ctx.fillRect(0,430,960,110);ctx.fillStyle='#a8844f';ctx.fillRect(0,430,960,7);
  ctx.fillStyle='#6b4f2c';for(let i=0;i<30;i++){const x=((i*83-cam)%1000+1000)%1000;ctx.beginPath();ctx.ellipse(x,470+(i%4)*15,10,3,0,0,7);ctx.fill()}
}
function sceneZ2(){
  const gr=ctx.createLinearGradient(0,0,0,540);gr.addColorStop(0,'#5a6fd0');gr.addColorStop(.6,'#e6d2f5');gr.addColorStop(1,'#a8a0c8');ctx.fillStyle=gr;ctx.fillRect(0,0,960,540);
  ctx.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<6;i++){const x=((i*260-cam*.1)%1560+1560)%1560-200;ctx.beginPath();ctx.ellipse(x,90+(i%3)*40,80,18,0,0,7);ctx.ellipse(x+50,80+(i%3)*40,50,14,0,0,7);ctx.fill()}
  for(let i=0;i<6;i++){const x=((i*330-cam*.25)%1980+1980)%1980-250,h=130+(i%3)*50;ctx.fillStyle=i%2?'#7d6f9e':'#6a5d8c';ctx.beginPath();ctx.moveTo(x,430);ctx.lineTo(x+40,430-h);ctx.lineTo(x+170,430-h);ctx.lineTo(x+215,430);ctx.fill();ctx.fillStyle='#8f82b0';ctx.fillRect(x+40,430-h,130,10)}
  ctx.fillStyle='#8c7fa8';ctx.fillRect(0,405,960,135);ctx.fillStyle='#a49ac0';ctx.fillRect(0,430,960,110);ctx.fillStyle='#bdb3d6';ctx.fillRect(0,430,960,7);
  ctx.fillStyle='#7a6e98';for(let i=0;i<26;i++){const x=((i*91-cam)%1000+1000)%1000;ctx.beginPath();ctx.ellipse(x,470+(i%4)*15,12,3,0,0,7);ctx.fill()}
}

/* ---------- Gắn vào các hàm vẽ có sẵn ---------- */
const bgDino=backgroundDino;
backgroundDino=function(){
  const p=planetNow();
  if(!p&&zone==='z1')sceneZ1();else if(!p&&zone==='z2')sceneZ2();else bgDino();
  const k=areaKey();if(k)drawPlats(k);
  const L=portalsNow();if(L)L.forEach(p=>window.drawGatePortal?drawGatePortal(p):drawPortal(p));
};
const khDraw=drawKameHouse;
drawKameHouse=function(){khDraw();drawPlats('village')};
const gateDraw=drawGate;
drawGate=function(...a){if(mapId==='dino'&&!planetNow()&&zone!=='earth')return;gateDraw(...a)};   // zone mới dùng cổng riêng

/* ---------- Vào map: giữ nguyên enterMap cũ, thêm xử lý zone ---------- */
const enter0=enterMap;
enterMap=function(to){
  let z='earth',sx=null;
  const m=typeof to==='string'&&/^dino:(\w+)@(\d+)$/.exec(to);
  if(m){z=m[1];sx=+m[2];to='dino'}
  else if(to==='dino'&&mapId==='dino')z=planetNow()?'earth':zone;      // chết -> hồi sinh trong cùng khu
  enter0(to);
  zone=(to==='dino'&&!planetNow())?z:'earth';
  if(to==='dino'&&zone!=='earth'){
    const info=ZN[zone];world=info.world;
    const T=zone==='z1'
      ?[['rex',800],['rex',1100],['ptero',1400],['rex',1800],['wyv',2200],['ptero',2600],['rex',3000],['wyv',3300],['elite',3800],['nappa',4100]]
      :[['ptero',700],['wyv',1000],['ptero',1400],['rex',1800],['wyv',2200],['ptero',2600],['elite',3000],['wyv',3400],['elite',3900],['nappa',4450]];
    mobs=T.map(([ty,x])=>makeMob(ty,x));
    player.x=sx==null?230:sx;
  }else if(to==='dino'&&sx!=null)player.x=sx;
  if(to==='dino'){cam=Math.max(0,Math.min(world-960,player.x-420));
    if(zone!=='earth'){questLine.textContent=ZN[zone].icon+' Đã đến '+ZN[zone].name+'!';dialogueTicks=200}}
};

/* ---------- Chạm cổng để dịch chuyển (chạy trước trình xử lý cũ) ---------- */
c.addEventListener('pointerdown',e=>{
  const L=portalsNow();if(!L||fadeDir||panelOpen)return;
  const r=c.getBoundingClientRect(),gx=(e.clientX-r.left)*960/r.width,gy=(e.clientY-r.top)*540/r.height;
  for(const p of L){
    if(zone==='earth'&&Math.abs(gx-(p.x-cam))>=80)continue;
    if(zone!=='earth'&&Math.abs(gx-(p.x-cam))>=80)continue;
    if(gy<210||gy>450)continue;
    e.stopImmediatePropagation();
    if(Math.abs(player.x-p.x)>=170){noteMsg('Hãy chạy lại gần cổng '+p.name+' rồi chạm để đi.');return}
    if(level<p.req){noteMsg('🔒 Cần đạt cấp '+p.req+' để vào '+p.name+' (bạn đang cấp '+level+').');tone(160,.2,'square',.04,-40);return}
    fadeDir=1;fadeTarget='dino:'+p.to+'@'+p.back;tone(330,.25,'sine',.05,300);
    return;
  }
},true);

/* ---------- Dòng nhiệm vụ + tên map trên HUD ---------- */
let lastZone='';
const fr0=frame;
frame=function(now){
  fr0(now);
  const inZone=mapId==='dino'&&!planetNow()&&zone!=='earth';
  if(inZone&&dialogueTicks<=0)questLine.textContent=ZN[zone].icon+' '+ZN[zone].name+' · Đã hạ '+kills+' quái';
  const key=mapId==='dino'&&!planetNow()?zone:'';
  if(key!==lastZone){lastZone=key;const el=document.getElementById('h2MapName');
    if(el&&mapId==='dino'&&!planetNow())el.textContent=ZN[zone].icon+' '+ZN[zone].name}
};
})();

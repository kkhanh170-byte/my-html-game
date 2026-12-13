/* ===== js-32: HÀNH TINH XAYDA (cấp 50+) – quái thường, tinh anh, boss Vegeta =====
   Ảnh: xayda-atlas.webp (quái + chiêu thức). Hạ Vegeta lần đầu -> ssjUnlock(4).
   Gắn vào js-12 qua PL_API / PL_SCENE; js-17 có sẵn bục p3. */
(function(){
if(!window.PL_API)return;
const {PL,NEED,TYPES}=PL_API,PN=3;

/* ---------- 1) khung ảnh trong atlas: [x,y,w,h,ax,ay] (ax,ay = điểm chân) ---------- */
const M={cap_a:[0,0,219,243,122.1,243],brt_a:[221,0,218,242,126.9,242],veg_a:[441,0,128,240,52.3,240],fx_mush:[571,0,288,239,144,119.5],
veg_b:[861,0,166,233,93.1,233],grk_a:[1029,0,288,227,172.8,227],grk_i:[0,245,200,227,84.8,227],veg_c:[202,245,201,226,123,226],
sol_a:[405,245,227,212,128.7,212],fx_star:[634,245,241,211,120.5,105.5],veg_d:[877,245,234,204,191.6,204],sai_a:[1113,245,179,194,120.7,194],
bea_a:[0,474,286,194,130.3,194],fx_pball:[288,474,209,186,104.5,93],fx_pbeam:[499,474,391,180,195.5,90],pod_a:[892,474,157,167,82.8,167],
fx_comet:[1051,474,272,122,136,61]};
const IM=new Image(),pend=[];
IM.onload=()=>pend.forEach(f=>f());IM.src='xayda-atlas.webp';
const ready=()=>IM.complete&&IM.naturalWidth>0;

/* ---------- 2) sprite quái: canvas rỗng tạo ngay, vẽ vào khi atlas tải xong ---------- */
function spr(key,name,sc,K,o={}){
 const m=M[name],rot=!!o.rot,w=rot?m[3]:m[2],h=rot?m[2]:m[3],cv=document.createElement('canvas');
 cv.width=w;cv.height=h;cv.naturalWidth=w;cv.naturalHeight=h;
 let ax=rot?w/2:m[4],ay=rot?h:m[5];if(o.up)ay+=o.up;if(o.mid)ay=h/2;
 const s={im:cv,w:w*sc/K,h:h*sc/K,ax:ax*sc/K,ay:ay*sc/K,f:-1,wh:null};SPR[key]=s;
 pend.push(()=>{const g=cv.getContext('2d');
  if(rot){g.translate(w,0);g.rotate(Math.PI/2);g.drawImage(IM,m[0],m[1],m[2],m[3],0,0,m[2],m[3])}
  else g.drawImage(IM,m[0],m[1],m[2],m[3],0,0,w,h);whiten(s)});
 return s}

/* quái: id, tên, nền chỉ số, ảnh đứng/ảnh đánh, tỉ lệ, chỉ số riêng */
function mob(id,name,base,im,ia,sc,o){
 const elite=!!o.elite,boss=!!o.boss,K=boss?.55:elite?.5:.55,b=MT[base];
 SPR[id+'idle']=spr(id+'idle',im,sc,K,o.sp);
 SPR[id+'atk']=ia===im?SPR[id+'idle']:spr(id+'atk',ia,sc,K,o.sp);
 SPR[id+'hit']=SPR[id+'idle'];
 spr(id+'dead',im,sc,K,{rot:!o.fly,up:0});
 if(o.fly){const d=SPR[id+'dead'];d.ay=d.h}
 const disp=M[im][3]*sc;
 MT[id]={...b,lv:99,name,elite,boss,fly:!!o.fly,hh:Math.round(disp*.92),exp:o.hp/10|0,gold:[o.hp/20|0,o.hp/12|0],...o,
  atk:o.atk.map(a=>({k:id+'atk',...a})),spr:{idle:id+'idle',hit:id+'hit',dead:id+'dead'}};
 TYPES.push([id,name,PN])}

/* chỉ số gợi ý cho cấp 50: hơn Hỏa Nham (35–60) một bậc; thường 6–11k máu, tinh anh 24–30k, boss 90k */
mob('xsai','Saibaman','rex','sai_a','sai_a',.49,{hp:7000,def:190,spd:2.3,aggro:650,cd:65,t:[3,3],atk:[{range:170,dmg:380}]});
mob('xsol','Lính Tàu Vũ Trụ','rex','sol_a','sol_a',.52,{hp:6500,def:170,spd:1.5,aggro:720,wind:24,cd:90,hitAt:8,t:[3,3],atk:[{range:400,dmg:360,shot:1}]});
mob('xbea','Thú Giáp Xayda','rex','bea_a','bea_a',.47,{hp:11000,def:240,spd:1.9,aggro:640,wind:20,cd:80,t:[3,3],atk:[{range:200,dmg:480}]});
mob('xpod','Máy Do Thám','ptero','pod_a','pod_a',.42,{hp:5500,def:160,spd:2.8,alt:200,fly:1,t:[3,3],atk:[{dmg:320}]});
mob('xbrt','Lực Sĩ Sừng Trâu','elite','brt_a','brt_a',.58,{elite:1,hp:30000,def:360,spd:1.2,t:[3,4],atk:[{range:260,dmg:800},{range:190,dmg:600}]});
mob('xcap','Tướng Áo Choàng','elite','cap_a','cap_a',.6,{elite:1,hp:24000,def:330,spd:1.6,t:[3,4],atk:[{range:320,dmg:720},{range:190,dmg:520}]});
mob('xgrk','Chiến Binh Giáp Xám','elite','grk_i','grk_a',.6,{elite:1,hp:26000,def:340,spd:1.3,aggro:760,wind:26,t:[3,4],atk:[{range:520,dmg:780,shot:1},{range:240,dmg:560}]});

/* Vegeta: 4 tư thế. Đòn: lao tới (dash), chưởng (ball), Galick (beam) – mỗi đòn có thời gian báo trước riêng */
const VK=.55,VS=.625;
spr('xvegidle','veg_a',VS,VK);spr('xvegdash','veg_d',VS,VK,{up:34});spr('xvegcharge','veg_c',VS,VK);spr('xvegbeam','veg_b',VS,VK);
SPR.xveghit=SPR.xvegidle;spr('xvegdead','veg_a',VS,VK,{rot:1});
const VATK=[
 {k:'xvegdash',kind:'dash',range:560,dmg:950,wind:34,hitAt:6,atkLen:26},
 {k:'xvegcharge',kind:'ball',range:700,dmg:720,n:1,wind:30,hitAt:8,atkLen:30},
 {k:'xvegdash',kind:'dash',range:560,dmg:950,wind:34,hitAt:6,atkLen:26},
 {k:'xvegcharge',kind:'beam',range:780,dmg:1400,wind:64,hitAt:6,atkLen:46}];
MT.xveg={...MT.nappa,lv:99,vegeta:1,name:'Vegeta',elite:true,boss:true,fly:false,hp:90000,def:520,spd:1.5,aggro:900,cd:70,wind:34,hitAt:6,atkLen:26,hitLen:10,armor:.75,
 hh:140,exp:9000,gold:[4500,7500],t:[4,4],o:[5,7],atk:VATK,spr:{idle:'xvegidle',hit:'xveghit',dead:'xvegdead'}};
TYPES.push(['xveg','Vegeta',PN]);

/* hành tinh vào danh sách chọn */
PL.push({n:'Xayda',lv:'50–80',d:'Saibaman, lính tinh anh, boss Vegeta',c:'#e8703a,#4a1a14'});NEED.push(50);

/* ---------- 3) bố trí quái trên map ---------- */
const LAYOUT=[['xsai',1200],['xsol',1450],['xbea',1700],['xpod',1950],['xsai',2200],['xsol',2450],['xbrt',2750],['xbea',3000],['xpod',3250],
 ['xcap',3500],['xsai',3750],['xgrk',4050],['xveg',4500]];
let FX=[];
const em=enterMap;enterMap=function(to){em(to);FX=[];
 if(to==='dino'&&getPlanet()===PN){world=4800;mobs=LAYOUT.map(([t,x])=>makeMob(t,x))}};
const mk=makeMob;makeMob=function(t,x){const m=mk(t,x);if(t==='xveg')m.T={...m.T};return m};   /* mỗi Vegeta có T riêng (đổi pha, đổi thời gian đòn) */
const rs=respawnMob;respawnMob=function(m){delete m.v2;delete m.xk;rs(m)};

/* ---------- 4) hiệu ứng chiêu thức ---------- */
const GY=433;
function fx(n,x,y,s,a=1,rot=0,fl=1){if(!ready())return;const q=M[n];ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);ctx.scale(fl*s,s);
 ctx.drawImage(IM,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);ctx.restore()}
function beamDraw(x,y,dir,len,th,a){if(!ready())return;const q=M.fx_pbeam,sc=th/q[3],hw=(q[2]-230)*sc,bl=Math.max(10,len-hw);
 ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.scale(dir,1);
 ctx.drawImage(IM,q[0],q[1],60,q[3],-60*sc,-th/2,60*sc,th);
 ctx.drawImage(IM,q[0]+60,q[1],170,q[3],0,-th/2,bl,th);
 ctx.drawImage(IM,q[0]+230,q[1],q[2]-230,q[3],bl,-th/2,hw,th);ctx.restore()}
const boom=(x,y,s)=>FX.push({k:'boom',x,y,s,t:0,life:16});
function ball(m,dir,delay,dmg){FX.push({k:'ball',x:m.x+dir*46,dir,y:62,v:8,t:-delay,dmg,d:0})}

/* quái bắn tia (chỉ để nhìn): sát thương vẫn tính ngay như đánh gần, tia bay tới chỗ người chơi */
const um=updateMob;
updateMob=function(m,dt){const T=m.T,was=m.did;um(m,dt);
 if(T.vegeta&&m.atkA){const a=m.atkA;T.wind=a.wind;T.hitAt=a.hitAt;T.atkLen=a.atkLen}
 if(m.state==='attack'&&m.did&&!was&&m.atkA&&m.atkA.shot)FX.push({k:'tr',x:m.x+m.dir*50,y:T.hh*.6,dir:m.dir,tx:player.x,t:0})};

/* đòn của Vegeta */
const bb=bossBlast;
bossBlast=function(m,a){if(!m.T.vegeta)return bb(m,a);
 const bx=m.bx==null?player.x:m.bx;m.bx=null;
 if(a.kind==='dash'){FX.push({k:'dash',m,x0:m.x,x1:bx,t:0,dur:8,dmg:a.dmg});tone(300,.2,'sawtooth',.05,500)}
 else if(a.kind==='ball'){for(let i=0;i<(a.n||1);i++)ball(m,m.dir,i*12,a.dmg);tone(420,.25,'sine',.06,-150)}
 else{FX.push({k:'beam',x:m.x+m.dir*44,dir:m.dir,t:0,life:38});
  if((player.x-m.x)*m.dir>0&&player.y>-105)hurtPlayer(a.dmg,m.x);tone(120,.5,'sawtooth',.08,-60);noise(.35,.08,900)}};
const msk=mobSprKey;mobSprKey=function(m){if(m.T.vegeta&&m.state==='attack'&&m.atkA&&m.atkA.kind==='beam')return 'xvegbeam';return msk(m)};

/* vạch báo trước để né */
const dbt=drawBossTele;
drawBossTele=function(m){if(!m.T.vegeta)return dbt(m);const a=m.atkA;if(!a)return;
 const k=Math.min(1,m.st/(m.T.wind||30)),pul=.55+.45*Math.sin(m.st*.6),hx=m.x+m.dir*46-cam;
 ctx.save();
 if(a.kind==='dash'){const bx=m.bx==null?player.x:m.bx;teleDraw(bx-cam,m.st);
  ctx.globalAlpha=.25+.3*pul;ctx.strokeStyle='#ff5a3a';ctx.lineWidth=6;ctx.setLineDash([14,10]);ctx.beginPath();ctx.moveTo(m.x-cam,GY-40);ctx.lineTo(bx-cam,GY-40);ctx.stroke()}
 else if(a.kind==='ball'){ctx.globalAlpha=.2+.3*pul;ctx.strokeStyle='#d58bff';ctx.lineWidth=5;ctx.setLineDash([16,12]);ctx.beginPath();ctx.moveTo(hx,GY-62);ctx.lineTo(hx+m.dir*800,GY-62);ctx.stroke();
  ctx.setLineDash([]);fx('fx_pball',hx,GY-62,.14+.22*k,.9,m.st*.15)}
 else{ctx.globalAlpha=(.12+.3*k)*(.7+.3*pul);ctx.fillStyle='#ff3a5a';ctx.fillRect(m.x-cam+m.dir*30,GY-118,m.dir*1000,118);
  ctx.globalAlpha=.7;ctx.strokeStyle='#ffd0e0';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.strokeRect(m.x-cam+m.dir*30,GY-118,m.dir*1000,118);
  ctx.setLineDash([]);fx('fx_pball',hx,GY-62,.12+.38*k,.95,m.st*.18)}
 ctx.restore()};

/* cập nhật + vẽ hiệu ứng (sau khi vẽ quái) */
const dp=drawPillars;
drawPillars=function(dt){dp(dt);
 for(let i=FX.length-1;i>=0;i--){const o=FX[i];o.t+=dt;let dead=false;
  if(o.k==='ball'){if(o.t<0)continue;o.x+=o.dir*o.v*dt;o.d+=o.v*dt;const sx=o.x-cam;
   if(Math.abs(player.x-o.x)<46&&player.y>-100){hurtPlayer(o.dmg,o.x);boom(o.x,o.y,.4);dead=true}
   else if(o.d>1100||o.x<60||o.x>world-60)dead=true;
   else fx('fx_pball',sx,GY-o.y,.4,1,o.t*.12)}
  else if(o.k==='tr'){o.x+=o.dir*16*dt;if((o.tx-o.x)*o.dir<20||o.t>40)dead=true;else fx('fx_comet',o.x-cam,GY-o.y,.3,1,0,-o.dir)}
  else if(o.k==='beam'){const g=Math.min(1,o.t/6),f=o.t>o.life-12?Math.max(0,(o.life-o.t)/12):1;
   beamDraw(o.x-cam,GY-62,o.dir,1100,(100+Math.sin(o.t*.9)*8)*g,f);if(o.t>=o.life)dead=true}
  else if(o.k==='boom'){const k=o.t/o.life;fx('fx_star',o.x-cam,GY-o.y,o.s*(.5+k*.7),1-k*k);if(o.t>=o.life)dead=true}
  else if(o.k==='mush'){const k=o.t/o.life;fx('fx_mush',o.x-cam,GY+12-M.fx_mush[5]*(.75+k*.15),.75+k*.15,k<.7?1:1-(k-.7)/.3);if(o.t>=o.life)dead=true}
  else if(o.k==='dash'){const m=o.m,k=Math.min(1,o.t/o.dur);
   if(!aliveM(m)){dead=true}else{const e=1-(1-k)*(1-k);m.x=o.x0+(o.x1-o.x0)*e;
    ctx.save();ctx.globalAlpha=.3*(1-k*.5);ctx.fillStyle='#e6d2ff';ctx.fillRect(Math.min(o.x0,m.x)-cam,GY-110,Math.abs(m.x-o.x0),70);ctx.restore();
    if(o.t>=o.dur){if(Math.abs(player.x-m.x)<95&&player.y>-90)hurtPlayer(o.dmg,m.x);boom(m.x+m.dir*40,60,.55);noise(.2,.08,500);dead=true}}}
  if(dead)FX.splice(i,1)}};

/* ---------- 5) Vegeta: pha 2, mở khóa SSJ4 ---------- */
const dg=damageMob;
damageMob=function(m,d,c){const V=m.T&&m.T.vegeta,sp=m.p2;if(V)m.p2=true;   /* chặn pha 2 chung kiểu Nappa của js-19 */
 dg(m,d,c);
 if(!V)return;if(!sp)delete m.p2;
 floats.forEach(f=>{if(typeof f.text==='string')f.text=f.text.replace('Nappa','Vegeta')});
 if(!m.v2&&m.hp>0&&m.hp<=m.max/2){m.v2=true;
  m.T={...m.T,spd:2.1,cd:46,atk:VATK.map(a=>({...a,dmg:Math.round(a.dmg*1.25),wind:Math.round(a.wind*.8),n:a.kind==='ball'?3:a.n}))};
  addFx(m.x,-90,'ring');noteMsg('💢 Vegeta nổi giận! Chưởng tím bắn 3 quả, nhanh hơn – coi chừng!');tone(90,.6,'sawtooth',.08,120)}
 if(m.hp<=0&&!m.xk){m.xk=1;FX.push({k:'mush',x:m.x,t:0,life:50});tone(70,.9,'sawtooth',.09,-40);noise(.6,.1,400);
  if(window.ssjUnlock)ssjUnlock(4);noteMsg('🏆 Đã hạ Vegeta!')}};
const dm=drawMob;
drawMob=function(m){if(m.v2&&aliveM(m)){const x=m.x-cam,r=85+Math.sin(performance.now()/90)*7,q=ctx.createRadialGradient(x,360,10,x,360,r);
  q.addColorStop(0,'#b36bffcc');q.addColorStop(1,'#b36bff00');ctx.fillStyle=q;ctx.fillRect(x-r,360-r,r*2,r*2)}
 dm(m)};

/* ---------- 6) nền Xayda: trời đỏ cam, trăng lớn, núi đá, tàn tích thành phố ---------- */
function ridge(k,base,amp,col,seed){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-10,430);
 for(let x=-10;x<=980;x+=30){const w=x+cam*k,h=amp*(.55+.3*Math.sin(w*.011+seed)+.25*Math.sin(w*.031+seed*2)+.15*Math.sin(w*.083+seed*3));ctx.lineTo(x,base-h)}
 ctx.lineTo(980,430);ctx.closePath();ctx.fill()}
PL_SCENE[PN]=function(){const g=ctx,t=performance.now();
 let q=g.createLinearGradient(0,0,0,430);q.addColorStop(0,'#1a0610');q.addColorStop(.5,'#8c2a1c');q.addColorStop(1,'#f59a48');g.fillStyle=q;g.fillRect(0,0,960,540);
 g.fillStyle='rgba(255,225,200,.75)';for(let i=0;i<36;i++)g.fillRect((i*197+i*i*13)%960,(i*53)%160,i%5?1.5:2.5,i%5?1.5:2.5);
 /* trăng */
 q=g.createRadialGradient(735,105,6,740,110,78);q.addColorStop(0,'#fff4e0');q.addColorStop(1,'#d9a98a');g.fillStyle=q;g.beginPath();g.arc(740,110,72,0,7);g.fill();
 g.fillStyle='rgba(120,60,50,.28)';[[715,90,16],[765,128,12],[748,80,8],[720,135,10]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});
 ridge(.1,300,150,'#5a1a1c',1);ridge(.25,345,140,'#431218',2);
 /* tàn tích thành phố */
 for(let i=0;i<8;i++){const x=((i*240-cam*.45)%1920+1920)%1920-260,h=90+(i*47)%90,w=44+(i*13)%30;
  g.fillStyle='#2e0c12';g.fillRect(x,430-h,w,h);g.beginPath();g.arc(x+w/2,430-h,w/2,Math.PI,0);g.fill();
  if(i%3===0){g.fillRect(x+w+8,430-h*.6,26,h*.6);g.beginPath();g.moveTo(x+w+8,430-h*.6);g.lineTo(x+w+21,430-h*.6-30);g.lineTo(x+w+34,430-h*.6);g.fill()}
  g.fillStyle='rgba(255,170,70,.65)';for(let j=0;j<3;j++)g.fillRect(x+8+j*12,430-h+22+(j*17+i*5)%(h-40),5,8)}
 ridge(.5,415,70,'#35101a',4);
 /* mặt đất */
 g.fillStyle='#6b2b1c';g.fillRect(0,425,960,115);g.fillStyle='#9d4e35';g.fillRect(0,430,960,7);
 g.strokeStyle='#42170f';g.lineWidth=2;g.lineCap='round';
 for(let i=-1;i<7;i++){const x=i*170-cam%170;g.beginPath();g.moveTo(x,450);g.lineTo(x+30,462);g.lineTo(x+18,478);g.lineTo(x+60,492);g.moveTo(x+90,444);g.lineTo(x+110,470);g.stroke();
  g.fillStyle='#4a1c12';g.beginPath();g.ellipse(x+130,500+(i&1)*14,16,5,0,0,7);g.fill()}
 /* tàn lửa bay */
 g.fillStyle='rgba(255,170,80,.8)';for(let i=0;i<14;i++){const x=((i*83+t*.02*(1+i%3)-cam*.7)%1000+1000)%1000-20,y=430-((t*.03*(1+i%4)+i*60)%360);g.fillRect(x,y,2,2)}};
})();

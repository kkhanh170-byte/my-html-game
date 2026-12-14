(()=>{
const PL=[{n:'Địa Cầu',lv:'1–15',d:'Khủng long, tinh anh, boss khu vực',c:'#3c9be0,#58b957'},
{n:'Thủy Lam',lv:'15–35',d:'Sứa Đèn, Cua Pha Lê, boss Hải Long Vương',c:'#a8f0cf,#14807c'},
{n:'Hỏa Nham',lv:'35–60',d:'Bọ Dung Nham, Người Đá, boss Phượng Hoàng Tro',c:'#c2371f,#2b0b12'}];
let planet=0,cut=null,armed=true,orbs=[];window.getPlanet=()=>planet;const NEED=[1,15,35];
try{orbs=JSON.parse(localStorage.getItem('orbs7')||'[]')}catch(e){}
window.giveOrb=()=>{const L=[1,2,3,4,5,6,7].filter(n=>!orbs.includes(n));if(!L.length)return 0;const n=L[Math.random()*L.length|0];orbs.push(n);try{localStorage.setItem('orbs7',JSON.stringify(orbs))}catch(e){}return n};
let g;
const P=(pts,fill,line='#1b1224')=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=3;g.lineJoin='round';g.stroke()}};
const O=(x,y,a,b,fill,line='#1b1224',r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=3;g.stroke()}};
const S=(d,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))};
const G=(x,y,r,a,b)=>{const q=g.createRadialGradient(x-r*.35,y-r*.4,2,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const eye=(x,y,r,col,dead)=>{if(dead)return S(`M${x-r} ${y-r}l${2*r} ${2*r}M${x+r} ${y-r}l${-2*r} ${2*r}`,'#1b1224',3);O(x,y,r,r,'#fff');O(x+r*.25,y,r*.6,r*.7,col,null);O(x,y-r*.35,r*.22,r*.22,'#fff',null)};
const limb=(d,col,w)=>{S(d,'#1b1224',w+6);S(d,col,w)};
const ART={
jelly(a,x){for(let i=0;i<5;i++){const u=60+i*20;limb(`M${u} 95q${a?30:-14} 28 0 48t${a?24:6} 36`,'#6fd9e8',6)}
 g.beginPath();g.moveTo(40,100);g.bezierCurveTo(35,10,165,10,160,100);g.quadraticCurveTo(100,122,40,100);g.fillStyle=G(100,65,75,'#e6ffff','#3b8fd0');g.fill();g.strokeStyle='#1b1224';g.lineWidth=3;g.stroke();
 O(100,48,20,13,G(100,48,20,'#fff7b0','#ff9fd0'),null);eye(82,82,11,'#27306b',x);eye(122,82,11,'#27306b',x);S(a?'M92 98q10 14 20 0':'M94 100q8 6 16 0','#1b1224',3)},
crab(a,x){[-1,1].forEach(s=>{for(let i=0;i<3;i++)limb(`M${100+s*40} ${125+i*8}l${s*(30+i*8)} ${8}l${s*8} ${35-i*8}`,'#2c7f9e',9);
 const u=100+s*78,v=a&&s>0?55:88;limb(`M${100+s*45} 112L${u} ${v+20}`,'#2c7f9e',13);P([[u-22,v+20],[u-26,v-18],[u-4,v-38],[u-2,v-6],[u+14,v-34],[u+28,v-8],[u+18,v+22]],G(u,v,40,'#bff8ff','#2c7f9e'))});
 O(100,125,62,40,G(100,125,64,'#8ae6e0','#1d5878'));[[70,95,42],[100,90,12],[130,95,45]].forEach(([u,v,t])=>P([[u-15,v+8],[u-3,t],[u+15,v+8]],G(u,70,35,'#fff','#b274e8')));
 eye(84,122,10,'#c0245a',x);eye(116,122,10,'#c0245a',x);S('M78 145l11 8 11-8 11 8 11-8','#1b1224',3)},
serpent(a,x){limb('M25 170C20 120 90 190 110 145S50 105 85 70S120 50 125 60','#176b8f',34);S('M25 170C20 120 90 190 110 145S50 105 85 70S120 50 125 60','#7fe3c6',10);
 [[55,142],[100,170],[92,115],[66,82]].forEach(([u,v])=>P([[u-12,v],[u-22,v-30],[u+8,v-10]],'#f0b83c'));
 P([[105,35],[78,4],[122,26]],'#ffe9a8');P([[128,30],[130,0],[148,30]],'#ffe9a8');O(134,55,38,29,G(134,55,42,'#74dcc4','#145575'));
 P(a?[[135,60],[190,45],[168,66],[192,90],[138,78]]:[[135,60],[188,62],[178,80],[135,78]],'#2a9d9a');if(a)O(176,67,9,9,G(176,67,9,'#fff','#35d6ff'),null);
 eye(142,45,9,'#e04b18',x);S('M165 70q25 5 20 35M150 76q10 20-5 34','#f0b83c',4)},
beetle(a,x){[55,95,135].forEach((u,i)=>limb(`M${u} 135l${i*8-14} 22l${a?16:4} 20`,'#47202a',9));
 O(88,112,62,48,G(88,112,66,'#a2463a','#26101a'));S('M52 92l20 18-8 22 20 20M92 66l8 28 24 8-6 26','#ff8a1f',5);S('M52 92l20 18-8 22M92 66l8 28 24 8','#ffe46b',2);
 O(148,125,30,28,G(148,125,32,'#7c3138','#1f0d15'));P([[155,104],[a?195:180,62],[170,108]],'#f4c47a');P([[170,135],[195,a?112:132],[190,150],[a?196:182,168],[166,148]],'#c85a2a');eye(156,119,9,'#ff7a00',x)},
golem(a,x){const rk=(u,v,r)=>P([[u-r,v-r*.4],[u-r*.4,v-r],[u+r*.7,v-r*.8],[u+r,v+r*.2],[u+r*.4,v+r],[u-r*.8,v+r*.7]],G(u,v,r*1.3,'#9a6a62','#2a141c'));
 rk(72,160,22);rk(128,160,22);rk(100,95,58);rk(40,95,26);rk(28,a?135:145,29);rk(160,a?70:95,26);rk(a?180:172,a?55:145,29);
 O(100,108,18,18,G(100,108,20,'#fffbd0','#ff5a14'),null);S('M100 90l-8-22M118 108l30-6M88 120l-22 18M110 124l10 25M82 106l-30-14','#ff8a1f',5);
 rk(100,45,29);P([[80,25],[70,2],[96,18]],'#f4c47a');P([[120,25],[132,2],[106,18]],'#f4c47a');eye(90,45,7,'#ff3d00',x);eye(112,45,7,'#ff3d00',x)},
phoenix(a,x){[-1,1].forEach(s=>{for(let i=0;i<5;i++)P([[100+s*10,100],[100+s*(98-i*7),(a?5:25)+i*27],[100+s*(52-i*5),90+i*14]],['#7a1028','#b51e22','#e8461c','#ff861f','#ffc23c'][i])});
 for(let i=-2;i<3;i++)limb(`M100 135q${i*14} 25 ${i*26} 45`,i%2?'#ffc23c':'#e8461c',7);
 O(100,112,28,45,G(100,112,46,'#ffd45a','#a51c22'));limb('M102 85q-5-30 18-35','#d93a1e',16);O(124,48,22,19,G(124,48,24,'#ffe27a','#c9301f'));
 P([[110,34],[80,5],[116,24],[106,0],[132,30]],'#ffb52e');P(a?[[140,40],[180,40],[146,52],[172,70],[136,60]]:[[140,40],[176,54],[142,60]],'#f4d58d');eye(130,44,7,'#6a00a8',x)}};
const TYPES=[
['jelly','Sứa Đèn',1,'jelly',.75,{fly:1,hp:1500,def:50,dmg:110,t:[2,3]}],
['crab','Cua Pha Lê',1,'crab',1,{elite:1,hp:5500,def:130,dmg:260,t:[3,3],o:[3,5]}],
['serp','Hải Long Vương',1,'serpent',1.35,{elite:1,boss:1,beam:'#35d6ff',hp:18000,def:200,dmg:450,t:[3,4],o:[4,5]}],
['beet','Bọ Dung Nham',2,'beetle',.8,{hp:4800,def:140,dmg:290,t:[3,3]}],
['golem','Người Đá Magma',2,'golem',1.12,{elite:1,hp:16000,def:280,dmg:580,t:[3,4],o:[5,6]}],
['phx','Phượng Hoàng Tro',2,'phoenix',1.35,{elite:1,boss:1,beam:'#ff5ad0',hp:55000,def:400,dmg:950,t:[4,4],o:[6,7]}]];
window.PL_API={PL,NEED,TYPES};window.PL_SCENE={};   /* js-32 gắn hành tinh Xayda vào đây */
for(const [id,name,p,art,sc,o] of TYPES){const spr={},w=200*sc,h=185*sc;
 for(const pose of ['idle','atk','hit','dead']){const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;g=cv.getContext('2d');g.scale(sc*2,sc*2);
  if(pose==='dead'){g.translate(0,95);g.scale(1,.5)}if(pose==='hit'){g.translate(100,100);g.rotate(-.2);g.translate(-100,-100)}
  ART[art](pose==='atk',pose==='dead'||pose==='hit');if(pose==='hit')P([[100,70],[110,92],[135,95],[114,108],[120,135],[100,115],[78,130],[86,106],[65,92],[90,92]],'#fff7a0','#ff9d1f');
  cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;const s={im:cv,w,h,ax:w/2,ay:o.fly?h/2:h*.97,f:1,wh:null};whiten(s);SPR[id+pose]=s;spr[pose==='atk'?'atk':pose]=id+pose}
 const base=o.fly?MT.ptero:o.boss?MT.nappa:o.elite?MT.elite:MT.rex;
 MT[id]={...base,...o,name,fly:!!o.fly,spr,hh:h*.45,exp:o.hp/10|0,gold:[o.hp/20|0,o.hp/12|0],atk:[{k:id+'atk',range:o.boss?520:170,dmg:o.dmg,n:1}]}}

const sd=spawnDrops;spawnDrops=m=>{const T=m.T,keep=T.t;
 const o=T.o||({elite:[1,2],wyv:[1,2],nappa:[3,3]})[m.type];
 if(o&&Math.random()<(T.boss?1:.35)){const n=rnd(o[0],o[1]);if(!orbs.includes(n)){orbs.push(n);try{localStorage.setItem('orbs7',JSON.stringify(orbs))}catch(e){}}addFloat(m.x,-230,'Tinh Thạch '+n+'★ ('+orbs.length+'/7)','#ffcf3a')}
 if(!keep)return sd(m);
 const L=[{k:'coin',amt:rnd(...T.gold)}],SL=['gloves','armor','pants','boots','ring'];
 if(T.boss||Math.random()<(T.elite?.6:.2))L.push({k:SL[rnd(0,4)]+rnd(...keep)});
 if(planet>=2)L.push({k:'crystal'});if(Math.random()<.3)L.push({k:Math.random()<.5?'potion':'mp_m'});
 L.forEach((d,i)=>drops.push({k:d.k,amt:d.amt||0,x:m.x+i*22,alt:60,vx:i-1,vy:8,age:0,life:1800,rest:false,mag:false}))};
const dm0=damageMob;damageMob=(m,d,c)=>{dm0(m,m.T.def?Math.max(1,Math.round(d*100/(100+m.T.def))):d,c);if(m.T.beam)floats.forEach(f=>f.text=f.text.replace('Nappa',m.T.name))};
let beams=[];
const bb=bossBlast;bossBlast=(m,a)=>{if(!m.T.beam)return bb(m,a);beams.push({x:m.x,d:m.dir,c:m.T.beam,t:30});if((player.x-m.x)*m.dir>0&&player.y>-110)hurtPlayer(a.dmg,m.x)};
const bt=drawBossTele;drawBossTele=m=>{if(!m.T.beam)return bt(m);ctx.fillStyle='rgba(255,60,40,.25)';ctx.fillRect(m.x-cam,340,m.dir*1000,80)};

function scene(p){if(PL_SCENE[p])return PL_SCENE[p](ctx);const q=ctx.createLinearGradient(0,0,0,430),c=p===1?['#4fbf9c','#d9f7c4']:p===2?['#240814','#d4482a']:['#3c9be0','#d8f0ff'];q.addColorStop(0,c[0]);q.addColorStop(1,c[1]);ctx.fillStyle=q;ctx.fillRect(0,0,960,540);g=ctx;
 if(p===1)[[600,70,24],[700,110,15],[820,60,19]].forEach(s=>O(...s,s[2],'#fffbd0',null));
 if(p===2){O(720,105,62,62,G(720,105,66,'#fff','#a9b8cf'),null);O(700,90,13,10,'#b8c4d655',null);O(742,130,18,14,'#b8c4d655',null)}
 [[.15,p===2?'#6b2030':'#7ab0a0',250],[.4,p===2?'#3c1220':'#4b8f7c',310]].forEach(([k,col,y])=>{for(let i=-1;i<6;i++){const x=i*260-(cam*k)%260;P([[x,430],[x+55,y+35],[x+85,y],[x+140,y+15],[x+175,y+70],[x+270,430]],col,null)}});
 ctx.fillStyle=p===1?'#2c8f9c':p===2?'#7a3022':'#5c9c45';ctx.fillRect(0,425,960,115);
 for(let i=-1;i<7;i++){const x=i*220-cam%220;
  if(p===1){ctx.fillStyle='#35a98e';ctx.fillRect(x,425,170,22);limb(`M${x+60} 425v-95`,'#8a7650',6);O(x+60,315,25,25,G(x+60,315,27,'#7fd8c4','#12606a'));if(i%3===0){O(x+160,425,45,40,G(x+160,410,50,'#fff','#b9cdd2'));O(x+160,412,9,9,'#31566b')}}
  if(p===2){S(`M${x} 450l45 18-20 22 65 30M${x+110} 440l40 12 35-8`,'#ff8a1f',6);S(`M${x} 450l45 18-20 22 65 30`,'#ffe46b',2)}}}
const SX=()=>mapId==='station'?480:360,NX=()=>SX()+190,SG=4100;
function station(){if(mapId==='village')return;const x=SX()-cam,n=NX()-cam;if(x<-400||x>1300)return;g=ctx;
 O(x,432,145,22,'#5d6b80');O(x,424,140,20,G(x,415,150,'#eef4fa','#8492a8'));for(let i=-4;i<5;i++)O(x+i*29,436-Math.abs(i),5,3,(i+Math.floor(performance.now()/300))%2?'#46e0ff':'#27506b',null);
 limb(`M${x-105} 420V215M${x-105} 240h55M${x-105} 300h60`,'#c9702f',9);S(`M${x-105} 420l-0-40 20-30-20-30 20-30-20-30`,'#ffd08a',3);O(x-105,208,8,8,'#ff5a4a');
 limb(`M${x-35} 385l-30 35M${x+35} 385l30 35`,'#aab8cc',10);ship(x,340,1.55,0);
 P([[x+92,420],[x+96,375],[x+130,375],[x+134,420]],'#76859c');P([[x+90,375],[x+96,350],[x+134,350],[x+136,375]],'#12324a');S(`M${x+100} 358h26M${x+100} 366h16`,'#5ff0ff',3);
 const y=433+Math.sin(performance.now()/400)*2.5;
 [-10,10].forEach(d=>{limb(`M${n+d} ${y-52}v34`,'#3b4766',13);P([[n+d-9,y-22],[n+d+8,y-22],[n+d+13,y],[n+d-10,y]],'#6b4128')});
 P([[n-20,y-96],[n+20,y-96],[n+17,y-46],[n-17,y-46]],G(n,y-80,45,'#ffb45c','#d4631c'));P([[n-11,y-96],[n,y-80],[n+11,y-96]],'#fff4df');S(`M${n-17} ${y-56}h34`,'#4a2f20',7);O(n,y-56,4,4,'#ffd45a');O(n+10,y-76,5,5,'#46e0ff');
 limb(`M${n-20} ${y-90}l-12 22 8 14`,'#d4631c',9);limb(`M${n+20} ${y-90}l16 18 12-18`,'#d4631c',9);O(n-24,y-52,6,6,'#f4c29c');O(n+49,y-92,6,6,'#f4c29c');P([[n-36,y-70],[n-14,y-66],[n-18,y-40],[n-40,y-44]],'#dbe7f2');
 O(n,y-118,26,27,G(n,y-125,30,'#5a4668','#211829'));O(n,y-111,19,20,G(n,y-116,24,'#ffe0c4','#e8a882'));P([[n-21,y-116],[n-17,y-137],[n+18,y-137],[n+21,y-115],[n+4,y-129],[n-3,y-120]],'#2f2339',null);
 eye(n-8,y-111,5,'#7a431d');eye(n+8,y-111,5,'#7a431d');O(n-13,y-102,4,2,'#f08a8a88',null);O(n+13,y-102,4,2,'#f08a8a88',null);S(`M${n-5} ${y-100}q5 6 10 0`,'#8a3030',2);
 S(`M${n-23} ${y-132}q23-10 46 0`,'#3b4766',5);[-9,9].forEach(d=>O(n+d,y-136,9,7,G(n+d,y-136,10,'#e8fdff','#2a9fd0')));
 ctx.font='800 13px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#123';ctx.strokeText('Kỹ sư Linh',n,y-154);ctx.fillStyle='#fff';ctx.fillText('Kỹ sư Linh',n,y-154);ctx.textAlign='left'}
function ship(x,y,s,fire){g=ctx;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 if(fire)P([[-20,48],[0,100+Math.random()*30],[20,48]],'#46cfff',null);
 P([[-35,15],[-65,55],[-25,45]],'#e8503a');P([[35,15],[65,55],[25,45]],'#e8503a');
 g.beginPath();g.moveTo(0,-80);g.bezierCurveTo(55,-40,45,25,28,50);g.lineTo(-28,50);g.bezierCurveTo(-45,25,-55,-40,0,-80);g.fillStyle=G(0,-15,70,'#fff','#8ea2bd');g.fill();g.strokeStyle='#1b1224';g.lineWidth=3;g.stroke();
 O(0,-18,18,18,G(0,-18,19,'#c9f6ff','#1d6aa8'));ctx.restore()}
const bd=backgroundDino;backgroundDino=()=>{planet?scene(planet):mapId==='station'?scene(0):bd();station()};
const kh=drawKameHouse;drawKameHouse=()=>{world=4300;kh();(window.drawTimeGate||dg)(SG,'🚀 Trạm Tàu Vũ Trụ')};
const dg=drawGate;drawGate=(...a)=>{if(!planet)dg(...a)};
const sw=switchMap;switchMap=to=>{if(!planet)sw(to)};
const em=enterMap;enterMap=to=>{if(to!=='dino')planet=0;const from=mapId;em(to);if(to==='station'){world=960;player.x=230;cam=0}if(to==='village'&&from==='station'){world=4300;player.x=SG-120;cam=world-960}beams=[];armed=false;
 if(planet){const [a,b,c]=TYPES.filter(t=>t[2]===planet).map(t=>t[0]);world=4800;mobs=[900,1250,1650,2100,2550,3000,3500].map((x,i)=>makeMob(i===3||i===5?b:a,x+300));mobs.push(makeMob(c,4500))}};

const ui=document.createElement('div');ui.style.cssText='position:fixed;inset:0;z-index:999;display:none;align-items:center;justify-content:center;background:#050a18cc;color:#fff;font-family:sans-serif;touch-action:none';document.body.appendChild(ui);
const close=()=>{ui.style.display='none';panelOpen=false};
function open(){if(cut||panelOpen)return;resetStick();panelOpen=true;armed=false;ui.style.display='flex';
 ui.innerHTML='<div style="width:min(440px,92vw);max-height:92vh;overflow:auto"><h3 style="text-align:center">CHỌN HÀNH TINH DU HÀNH</h3>'+'<div style="display:flex;gap:8px">'+PL.map((p,i)=>`<button data-p="${i}" ${i===planet?'disabled':''} style="flex:1;min-width:0;padding:8px 4px;border-radius:12px;border:2px solid #6cc7ff;background:#14233f;color:#fff;opacity:${i===planet?.5:1}"><i style="display:block;width:48px;height:48px;margin:auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,${p.c})"></i><b style="display:block;font-size:13px">${p.n}</b><small style="color:${level<NEED[i]?'#ff8a8a':'inherit'}">${level<NEED[i]?'🔒 ':''}Cấp ${p.lv}</small></button>`).join('')+'</div>'+`<p style="text-align:center">Tinh Thạch: ${orbs.length}/7</p>${orbs.length>=7?'<button id="wish">Triệu hồi Thần Kình Tinh Tú</button> ':''}<button id="x">Đóng</button></div>`}
ui.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='x')return close();
 if(b.id==='wish'){orbs=[];try{localStorage.removeItem('orbs7')}catch(e){}gold+=100000;hp=maxHp;mana=maxMana;saveGame();close();noteMsg('🐋 Thần Kình Tinh Tú ban 100.000 vàng!');return}
 if(b.dataset.p){if(level<NEED[+b.dataset.p]){b.querySelector('small').textContent='🔒 Cần cấp '+NEED[+b.dataset.p];return}cut={to:+b.dataset.p,from:planet,fm:mapId,start:performance.now(),done:false};ui.innerHTML='';ui.style.background='transparent'}};
c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width+cam,n=NX();if(mapId==='village'){if(Math.abs(x-SG)<90&&Math.abs(player.x-SG)<170)sw('station');return}if(Math.abs(x-n)<45&&(e.clientY-r.top)*540/r.height>260)open()});

function drawCut(now){const s=(now-cut.start)/1000;g=ctx;
 if(s<.8){cut.from||cut.fm==='station'?scene(cut.from):bd();const k=s/.8;for(let i=0;i<14;i++)O(480+(i-7)*22*k,430-(i%3)*10,18+30*k,16+22*k,'#ffffffcc',null);ship(480,370-k*k*560,1.2,k>.25)}
 else if(s<1.7){ctx.fillStyle='#000';ctx.fillRect(0,0,960,540);for(let i=0;i<80;i++){const x=960-((i*137+s*(500+i%7*180))%960),y=i*71%540;S(`M${x} ${y}h${6+i%7*9}`,i%5?'#fff':'#8fd8ff',1+i%2)}
  ctx.save();ctx.translate(-80+(s-.8)/.9*1120,270+Math.sin(s*60)*4);ctx.rotate(Math.PI/2);ship(0,0,1.2,true);ctx.restore()}
 else{if(!cut.done){cut.done=true;planet=cut.to;if(planet)enterMap('dino');else enterMap('station');player.x=NX();cam=0}
  planet?scene(planet):bd();const k=Math.min(1,(s-1.7)/.8);ship(SX(),-100+470*(1-(1-k)**2),1,k<.9)}
 if(s>=2.5){cut=null;ui.style.background='#050a18cc';close()}}
const fr=frame;frame=now=>{if(cut){drawCut(now);lastFrame=now;requestAnimationFrame(frame);return}
 fr(now);
 const d=mapId==='village'?999:Math.abs(player.x-NX());if(d>150)armed=true;
 for(const b of beams){b.t--;ctx.globalAlpha=Math.max(0,b.t/30);ctx.shadowColor=b.c;ctx.shadowBlur=30;ctx.fillStyle=b.c;ctx.fillRect(b.x-cam,355,b.d*1100,50);ctx.fillStyle='#fff';ctx.fillRect(b.x-cam,370,b.d*1100,18);ctx.shadowBlur=0;ctx.globalAlpha=1}beams=beams.filter(b=>b.t>0);
 if(mapId==='station'&&dialogueTicks<=0)questLine.textContent='🚀 Trạm Tàu Vũ Trụ · Đến gặp Kỹ sư Linh';
 if(planet&&dialogueTicks<=0)questLine.textContent='🪐 '+PL[planet].n+' · Đã hạ '+kills+' quái'};
})();

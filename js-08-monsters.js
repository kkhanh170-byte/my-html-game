/* ====== QUÁI VẬT: loại, trạng thái, AI ====== */
const MT={
 rex:{name:'Khủng long',hp:70,spd:1.7,fly:false,aggro:620,wind:16,hitAt:8,atkLen:34,cd:75,exp:30,hh:87,hitLen:18,gold:[6,14],
  atk:[{k:'rex_atk',range:150,dmg:9}],spr:{idle:'rex_idle',hit:'rex_hit',dead:'rex_dead'}},
 ptero:{name:'Khủng long bay',hp:55,spd:2.4,fly:true,alt:175,aggro:640,wind:22,cd:110,exp:38,hh:70,hitLen:16,dive:7.5,hit:85,gold:[8,18],
  atk:[{k:'ptero_atk',dmg:8}],spr:{idle:'ptero_idle',hit:'ptero_hit',dead:'ptero_dead'}},
 elite:{name:'Tinh anh',elite:true,hp:260,spd:1.1,fly:false,aggro:700,wind:22,hitAt:10,atkLen:42,cd:95,exp:150,hh:125,hitLen:12,armor:.6,gold:[60,110],
  atk:[{k:'elite_atk',range:310,dmg:22},{k:'elite_atk2',range:190,dmg:15}],spr:{idle:'elite_idle',hit:'elite_hit',dead:'elite_dead'}},
 wyv:{name:'Tinh anh bay',elite:true,hp:210,spd:2.0,fly:true,alt:215,aggro:700,wind:26,cd:120,exp:180,hh:116,hitLen:12,armor:.5,dive:8.5,hit:105,gold:[70,120],
  atk:[{k:'wyv_hit',dmg:16}],spr:{idle:'wyv_hit',hit:'wyv_hit',dead:'wyv_dead'}},
  nappa:{name:'Nappa',elite:true,boss:true,hp:2400,spd:1.35,fly:false,aggro:560,wind:36,hitAt:16,atkLen:56,cd:100,exp:700,hh:130,hitLen:10,armor:.7,gold:[400,600],
   atk:[{k:'nappa_atk',range:470,dmg:34,n:1},{k:'nappa_atk',range:470,dmg:26,n:3}],spr:{idle:'nappa_idle',hit:'nappa_hit',dead:'nappa_dead'}}
};
function makeMob(type,x){const T=MT[type];return{type,T,x,home:x,hp:T.hp,max:T.hp,state:'move',st:0,dir:-1,alt:T.fly?T.alt:0,vy:0,vx:0,cd:40+Math.random()*60,flash:0,shake:0,dead:0,ph:Math.random()*6,cur:T.spr.idle,prev:null,blend:1,combo:0,atkA:null,did:false,tx:0,ty:0,rot:0}}
function aliveM(m){return m.state!=='dead'&&m.state!=='die'&&m.state!=='fall'}
function mobCY(m){return m.T.fly?m.alt:m.T.hh+m.alt}
function hitMobs(range,dmg,pierce,vr,isSkill){
 if(mapId!=='dino')return;vr=vr||110;const pcy=-player.y+85,mul=1+atkBonus/100;
 let list=mobs.filter(m=>aliveM(m)&&(m.x-player.x)*player.dir>-40&&(m.x-player.x)*player.dir<range&&Math.abs(mobCY(m)-pcy)<vr+m.T.hh*.5);
 list.sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x));if(!pierce)list=list.slice(0,1);
 for(const m of list){let v=(dmg+(isSkill?kiAtk:0))*mul*(.9+Math.random()*.2);if(isSkill&&setTier>=2)v*=1.2;const crit=Math.random()*100<critRate+8;if(crit)v*=(150+critDmg)/100;damageMob(m,Math.round(v),crit)}
 if(list.length)noise(.08,.05,1800);
}
function damageMob(m,dm,crit){const T=m.T,kb=player.dir*(T.boss?1.5:T.elite?5:11),top=-(mobCY(m)+T.hh*.7);
 m.hp-=dm;m.flash=10;m.shake=10;addFloat(m.x,top,(crit?'CHÍ MẠNG! ':'')+'-'+dm,crit?'#ff7a3d':'#fff1a8');addFx(m.x,-mobCY(m),'star');
 if(m.hp<=0){m.hp=0;m.vx=kb*1.3;m.dir=player.x>m.x?1:-1;kills++;totalKills++;if(T.elite)eliteKills++;
  mana=Math.min(maxMana,mana+(T.elite?40:12));addFloat(m.x,top-28,T.boss?'Hạ BOSS Nappa! +40 mana':T.elite?'Hạ Tinh anh! +40 mana':'+12 mana','#8fe0ff');gainExp(T.exp,m.x);
  tone(T.elite?180:240,.3,'triangle',.06,-120);
  if(T.fly){m.state='fall';m.vy=-3;m.st=0}else{m.state='die';m.st=0}return}
 if(m.state==='hit'||m.state==='move'||!T.armor||Math.random()>T.armor){m.state='hit';m.st=0;m.vx=kb;m.dir=player.x>m.x?1:-1;if(T.fly)m.vy=0}else m.vx=kb*.35}
function mobSprKey(m){const s=m.T.spr;switch(m.state){case 'hit':case 'die':case 'fall':return s.hit;case 'dead':return s.dead;case 'attack':return m.atkA?m.atkA.k:s.idle;case 'wind':return (m.T.boss&&m.atkA&&m.st>m.T.wind*.6)?m.atkA.k:s.idle;default:return s.idle}}
function updateMob(m,dt){
 const T=m.T;m.ph+=dt*.12;if(m.flash>0)m.flash-=dt;if(m.shake>0)m.shake-=dt;if(m.cd>0)m.cd-=dt;
 m.x+=m.vx*dt;m.vx*=Math.pow(.86,dt);
 const d=player.x-m.x,ad=Math.abs(d),pcy=Math.max(40,-player.y+85),S=m.state;
 if(S==='dead'){m.dead+=dt;return}
 if(S==='die'){m.st+=dt;if(m.st>=16){m.state='dead';m.dead=0;spawnDrops(m);for(let i=0;i<8;i++)makeDust(m.x-cam+(Math.random()-.5)*60,430)}return}
 if(S==='fall'){m.vy+=.55*dt;m.alt-=m.vy*dt;m.rot+=dt*.07*(m.dir||1);if(m.alt<=T.hh*.45){m.alt=0;m.state='dead';m.dead=0;m.rot=0;spawnDrops(m);for(let i=0;i<10;i++)makeDust(m.x-cam+(Math.random()-.5)*80,430)}return}
 if(S==='hit'){m.st+=dt;if(m.st>=T.hitLen){m.state='move';m.cd=Math.max(m.cd,18)}return}
 if(S==='move'){
  const a=T.atk[m.combo%T.atk.length];
  if(ad<T.aggro||m.hunt){m.dir=d>0?1:-1;
   if(!T.fly){if(ad>a.range*.8)m.x+=m.dir*T.spd*dt;if(m.cd<=0&&ad<=a.range&&(player.y>-200||T.boss)){m.state='wind';m.st=0;m.atkA=a;m.combo++}}
   else{const want=T.alt+Math.sin(m.ph*.8)*16;m.alt+=(want-m.alt)*ease(.06,dt);if(ad>230)m.x+=m.dir*T.spd*dt;else if(ad<150)m.x-=m.dir*T.spd*.6*dt;m.x+=Math.sin(m.ph*.9)*.6*dt;
    if(m.cd<=0&&ad<420){m.state='wind';m.st=0;m.atkA=a;m.combo++}}
  }else if(T.fly){m.alt+=(T.alt+Math.sin(m.ph*.8)*16-m.alt)*ease(.06,dt)}
  return}
 if(S==='wind'){m.st+=dt;if(T.boss&&(m.st<T.wind*.55||m.bx==null))m.bx=player.x;if(!T.fly)m.dir=d>0?1:-1;else{m.dir=d>0?1:-1;m.alt+=.7*dt}
  if(m.st>=T.wind){m.state='attack';m.st=0;m.did=false;if(T.fly){m.tx=player.x;m.ty=pcy}}return}
 if(S==='attack'){m.st+=dt;
  if(!T.fly){if(!m.did&&m.st>=T.hitAt){m.did=true;const a=m.atkA;if(T.boss)bossBlast(m,a);else if((ad<=a.range+20&&Math.sign(d)===m.dir||ad<50)&&player.y>-200)hurtPlayer(a.dmg,m.x)}
   if(m.st>=T.atkLen){m.state='move';m.cd=T.cd*(.8+Math.random()*.5)}}
  else{const dx=m.tx-m.x,dy=m.ty-m.alt,dl=Math.hypot(dx,dy)||1,mv=Math.min(T.dive*dt,dl);m.x+=dx/dl*mv;m.alt+=dy/dl*mv;if(Math.abs(dx)>4)m.dir=dx>0?1:-1;
   if(!m.did&&Math.hypot(player.x-m.x,pcy-m.alt)<T.hit){m.did=true;hurtPlayer(m.atkA.dmg,m.x)}
   if(dl<12||m.st>40){m.state='recover';m.st=0}}
  return}
 if(S==='recover'){m.st+=dt;m.alt+=(T.alt-m.alt)*ease(.07,dt);if(m.st>=42){m.state='move';m.cd=T.cd*(.8+Math.random()*.6)}return}
}
function mobK(T){return T.boss?.55:T.elite?.5:.55}
function drawMobSprite(m,s,alpha,sx,gy,flashOn,altAdd){
 const T=m.T,st=m.state;let ox=0,oy=0,rot=m.rot,sy=1,sxs=1;
 if(st==='move'){if(T.fly){oy=Math.sin(m.ph*2)*4;sy=1+Math.sin(m.ph*3.2)*.045;rot=Math.sin(m.ph*1.2)*.05}
  else if(Math.abs(player.x-m.x)<T.aggro){oy=-Math.abs(Math.sin(m.ph*1.6))*4;rot=Math.sin(m.ph*1.6)*.035*m.dir}else sy=1+Math.sin(m.ph*.5)*.012}
 else if(st==='wind'){const k=Math.min(1,m.st/T.wind);if(T.fly){oy=-8*k;ox=Math.sin(m.st*2.2)*2.5;sy=1+.06*k;rot=-m.dir*.18*k}else{rot=-m.dir*.13*k;sy=1-.05*k;ox=-m.dir*7*k+Math.sin(m.st*2.4)*1.5}}
 else if(st==='attack'){if(T.fly){rot=m.dir*.28;sxs=1.05}else{ox=m.dir*Math.sin(Math.min(1,m.st/T.atkLen)*Math.PI)*14;sxs=1.03}}
 else if(st==='hit'){ox=Math.sin(m.shake*2.4)*4;sy=1+Math.sin(m.shake*1.2)*.04;rot=-m.dir*.08}
 else if(st==='die'){rot=-m.dir*.2*Math.min(1,m.st/16);ox=Math.sin(m.shake*2.4)*3}
 else if(st==='recover'){oy=Math.sin(m.st*.3)*3;rot=m.dir*.08*(1-m.st/42)}
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(sx+ox,gy-m.alt-(altAdd||0)+oy);ctx.rotate(rot);const K=mobK(T);ctx.scale(m.dir*s.f*sxs*K,sy*K);ctx.drawImage(s.im,-s.ax,-s.ay,s.w,s.h);
 if(flashOn&&m.flash>0&&s.wh){ctx.globalAlpha=alpha*Math.min(.75,m.flash/10);ctx.drawImage(s.wh,-s.ax,-s.ay,s.w,s.h)}
 ctx.restore()}
function drawMob(m){
 const T=m.T,sx=m.x-cam;if(sx<-340||sx>1300)return;
 let alpha=1;if(m.state==='dead'&&m.dead>200)alpha=Math.max(0,1-(m.dead-200)/60);if(alpha<=0)return;
 const gy=433,is=SPR[T.spr.idle],lie=m.state==='dead';
 ctx.save();ctx.globalAlpha=alpha*(T.fly&&!lie?Math.max(.12,.32-m.alt/900):.3);ctx.fillStyle='rgb(40,20,10)';ctx.beginPath();ctx.ellipse(sx,gy,(lie?SPR[T.spr.dead].w:is.w)*mobK(T)*.36*(1-Math.min(.5,m.alt/600)),9,0,0,7);ctx.fill();ctx.restore();
 if(m.blend<1&&m.prev){drawMobSprite(m,SPR[m.prev],alpha*(1-Math.max(0,(m.blend-.45)*1.8)),sx,gy,false,m.state==='dead'&&T.fly?T.hh*.45:0)}
 drawMobSprite(m,SPR[m.cur],alpha*(m.prev&&m.blend<1?m.blend:1),sx,gy,true,0);
 if(aliveM(m)){const top=Math.max(26,T.fly?gy-m.alt-is.h*mobK(T)*.5-20:gy-m.alt-is.h*mobK(T)-18),bw=T.boss?210:T.elite?132:86;
  rounded(sx-bw/2-2,top-2,bw+4,14,7,'#1d1414dd');if(m.hp>0)rounded(sx-bw/2,top,bw*Math.max(0,m.hp/m.max),10,5,T.elite?'#ff5a3c':'#7fdc5a');
  ctx.font='800 9px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.lineWidth=2.4;ctx.strokeStyle='rgba(0,0,0,.8)';const tx=Math.ceil(m.hp)+'/'+m.max;ctx.strokeText(tx,sx,top+8.5);ctx.fillStyle='#fff';ctx.fillText(tx,sx,top+8.5);
  ctx.font='800 12px "Baloo 2",sans-serif';ctx.fillStyle=T.elite?'#ffd27b':'#e9f6dc';const nm=(T.boss?'💀 BOSS ':T.elite?'👑 ':'')+T.name;ctx.strokeText(nm,sx,top-6);ctx.fillText(nm,sx,top-6);ctx.textAlign='left'}
}
function respawnMob(m){
 let x=m.home;
 if(Math.abs(player.x-x)<350)x=player.x+450<world-150?player.x+450:player.x-450;   // không hiện đè lên người chơi
 delete m.p2;delete m.tint;m._skip=0;
 Object.assign(m,makeMob(m.type,x),{home:m.home,hunt:!m.T.boss});
 addFx(m.x,-mobCY(m),'ring')}
function updateDrawMobs(dt){
 for(const m of mobs){updateMob(m,dt);m.x=Math.max(130,Math.min(world-150,m.x));
  const k=mobSprKey(m);if(k!==m.cur){m.prev=m.cur;m.cur=k;m.blend=0}
  if(m.blend<1){m.blend=Math.min(1,m.blend+dt/7);if(m.blend>=1)m.prev=null}
  /* hồi sinh: thường 8s, tinh anh 30s, boss 3 phút; quái hồi sinh tự tìm đến người chơi (boss thì đứng chờ) */
  if(m.state==='dead'&&!m.realm&&!m.extra&&!m.once&&m.dead>(m.T.boss?10800:m.T.elite?1800:480))respawnMob(m)}
 for(const m of mobs){if(m.T.boss&&(m.state==='wind'||(m.state==='attack'&&!m.did)))drawBossTele(m);drawMob(m)}drawPillars(dt)}


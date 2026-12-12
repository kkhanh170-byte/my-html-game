/* ====== HIỆU ỨNG, VẬT PHẨM RƠI, THANH MÁU TRÊN ĐẦU ====== */
function addFloat(x,y,text,col){floats.push({x,y,text,col,age:0});}
function addFx(x,y,kind){fxs.push({x,y,kind,age:0});}
function drawFxs(dt){for(let i=fxs.length-1;i>=0;i--){const f=fxs[i];f.age+=dt;const life=f.kind==='ring'?34:16;if(f.age>=life){fxs.splice(i,1);continue}
 const k=f.age/life,x=f.x-cam,y=433+f.y;ctx.save();ctx.globalAlpha=1-k;
 if(f.kind==='ring'){ctx.strokeStyle='#ffd45a';ctx.lineWidth=7*(1-k)+1;ctx.shadowColor='#ffd45a';ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(x,y+60,30+k*95,12+k*34,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(x,y,22+k*70,50+k*70,0,0,7);ctx.stroke()}
 else{const r=10+k*34;ctx.translate(x,y);ctx.rotate(f.age*.12);ctx.fillStyle='#fff7c0';ctx.strokeStyle='#ff9a36';ctx.lineWidth=2;ctx.beginPath();for(let a=0;a<16;a++){const rr=a%2?r*.38:r;const an=a*Math.PI/8;ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore()}}
function miniBar(cx,y,w,h,v,max,c1,c2,label){rounded(cx-w/2-1.5,y-1.5,w+3,h+3,(h+3)/2,'rgba(12,20,24,.88)');const fw=w*Math.max(0,Math.min(1,v/max));
 if(fw>0){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(cx-w/2,y,fw,h,h/2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();ctx.roundRect(cx-w/2+2,y+1,Math.max(0,fw-4),2.2,1);ctx.fill()}
 ctx.font='800 8.5px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(label,cx,y+h-1.7);ctx.fillStyle='#fff';ctx.fillText(label,cx,y+h-1.7);ctx.textAlign='left'}
function drawHeadBars(cx,top){miniBar(cx,top-27,74,11,hp,maxHp,'#ff7b7b','#cf2f43','HP '+Math.ceil(hp)+'/'+maxHp);miniBar(cx,top-13,74,11,mana,maxMana,'#7fd2ff','#2670e0','MP '+Math.ceil(mana)+'/'+maxMana)}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function spawnDrops(m){const T=m.T,list=[{k:'coin',amt:rnd(T.gold[0],T.gold[1])}],r=Math.random;
  const SL=['gloves','armor','pants','boots','ring'],gear=t=>({k:SL[rnd(0,4)]+t});
  if(T.boss){list.push({k:'hp_l'},{k:'mp_l'},{k:'potion'},{k:'mp_m'},{k:'crystal'},{k:'ball'});if(r()<.5)list.push({k:'meat'});if(r()<.01)list.push(gear(4));else noteMsg('Nappa không rơi trang bị Bậc 4 lần này (tỷ lệ 1%).')}
  else if(T.elite){list.push({k:'potion'},{k:'mp_m'},{k:'crystal'});if(r()<.3)list.push({k:'hp_l'});if(r()<.3)list.push({k:'mp_l'});if(r()<.5)list.push({k:'meat'});if(r()<.5)list.push({k:'ball'});if(r()<.05)list.push(gear(3))}
  else{if(r()<.45)list.push({k:'meat'});if(r()<.2)list.push({k:'hp_s'});if(r()<.1)list.push({k:'potion'});if(r()<.2)list.push({k:'mp_s'});if(r()<.08)list.push({k:'mp_m'});if(r()<.1)list.push({k:'crystal'});if(r()<.03)list.push({k:'ball'});if(r()<.25)list.push(gear(1));if(r()<.12)list.push(gear(2))}
 const n=list.length;list.forEach((d,i)=>{const o=i-(n-1)/2;drops.push({k:d.k,amt:d.amt||0,x:m.x+o*16,alt:30+(T.fly?0:T.hh*.5),vx:o*1.5+(Math.random()-.5)*2.5,vy:7+Math.random()*3,age:0,life:1800,rest:false,mag:false})});
 tone(T.elite?330:420,.18,'triangle',.05,160)}
let lastFull=-999;
function drawDrops(dt){const chest=-player.y+60;
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.age+=dt;if(d.age>d.life){drops.splice(i,1);continue}
  const dist=Math.hypot(d.x-player.x,d.alt-chest),full=d.k!=='coin'&&!ITEMS[d.k].slot&&!bag.find(b=>b.k===d.k)&&bag.length>=BAG_MAX||(ITEMS[d.k]&&ITEMS[d.k].slot&&bag.length>=BAG_MAX);
  if(d.age>22&&dist<150&&!full)d.mag=true;
  if(d.mag){const sp=Math.min(dist,8*dt);if(dist>1){d.x+=(player.x-d.x)/dist*sp;d.alt+=(chest-d.alt)/dist*sp}}
  else if(!d.rest){d.vy-=.45*dt;d.alt+=d.vy*dt;d.x+=d.vx*dt;d.vx*=Math.pow(.985,dt);if(d.alt<=0){d.alt=0;if(Math.abs(d.vy)>2.6)d.vy=-d.vy*.45;else{d.rest=true;d.vy=0}}}
  if(d.age>16&&dist<46){
   if(d.k==='coin'){gold+=d.amt;addFloat(player.x,-215,'+'+d.amt+' vàng','#ffd45a');tone(880,.08,'sine',.05,300);setTimeout(()=>tone(1180,.1,'sine',.04,200),60);drops.splice(i,1);saveGame();continue}
   if(addItem(d.k)){addFloat(player.x,-215,'+ '+ITEMS[d.k].n,'#fff1a8');tone(660,.1,'triangle',.05,240);drops.splice(i,1);saveGame();continue}
   else if(t-lastFull>90){lastFull=t;addFloat(player.x,-215,'Túi đầy!','#ff8a8a')}
  }
  const sx=d.x-cam;if(sx<-60||sx>1020)continue;
  const bob=d.rest&&!d.mag?Math.sin(d.age*.08+i)*3:0,y=433-d.alt-bob,rare=d.k==='ball'||d.k==='crystal'||ITEMS[d.k]&&ITEMS[d.k].slot;
  ctx.save();ctx.globalAlpha=1;
  ctx.fillStyle='rgba(40,20,10,'+(.28*Math.max(0,1-d.alt/220))+')';ctx.beginPath();ctx.ellipse(sx,433,15*(1-Math.min(.5,d.alt/300)),4,0,0,7);ctx.fill();
  if(d.age>d.life-300&&Math.floor(d.age/8)%2)ctx.globalAlpha=.35;
  if(rare||d.k==='coin'){const g=ctx.createRadialGradient(sx,y-14,2,sx,y-14,34);g.addColorStop(0,d.k==='coin'?'rgba(255,220,90,.55)':'rgba(255,240,160,.6)');g.addColorStop(1,'rgba(255,240,160,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,y-14,34,0,7);ctx.fill()}
  if(d.k==='coin'){const s=SPR.it_coin;ctx.drawImage(s.im,sx-s.w/2,y-s.h,s.w,s.h)}
  else{const it=ITEMS[d.k];if(it.ic){const s=SPR[it.ic];ctx.drawImage(s.im,sx-s.w/2,y-s.h,s.w,s.h)}else{ctx.font='30px serif';ctx.textAlign='center';ctx.fillText(it.em,sx,y-4);ctx.textAlign='left'}}
  ctx.restore()}}
function hurtPlayer(dmg,fromX){if(hurtT>0||pendingDeath)return false;dmg=Math.max(1,Math.round(dmg*100/(100+defv)));hp=Math.max(0,hp-dmg);hurtT=40;const dir=player.x>=fromX?1:-1;player.vx+=dir*7;if(!flyMode){player.vy=player.ground?-4:player.vy;player.ground=false}
 addFloat(player.x,-200,'-'+dmg,'#ff8a8a');addFx(player.x,player.y-90,'star');tone(140,.15,'square',.05,-60);if(hp<=0)pendingDeath=true;return true}

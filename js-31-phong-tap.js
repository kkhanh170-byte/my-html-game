/* ===== PHÒNG TRỌNG LỰC + PHÒNG TINH THẦN & THỜI GIAN ===== */
(function(){
const KEY='lq_train';let S={hp:0,df:0,sp:0,ki:0,g100:0,nappa:0,day:'',n:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const rc=recalc;recalc=function(){rc();maxHp+=S.hp;defv+=S.df;spdPct+=S.sp;kiAtk+=S.ki};recalc();hp=maxHp;
const G10={10:{cost:1000,exp:.1,hp:0,df:0,sp:0,gap:1.8},50:{cost:5000,exp:.2,hp:5,df:1,sp:0,gap:1.35},100:{cost:15000,exp:.35,hp:10,df:3,sp:2,gap:1}};
const bg={g:new Image(),t:new Image()};bg.g.src='phong-trongluc.jpg';bg.t.src='phong-thoigian.jpg';
const UIB='position:fixed;inset:0;z-index:1000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#050a18ee;color:#fff;font:700 14px sans-serif;touch-action:none;user-select:none;-webkit-user-select:none';const ui=document.createElement('div');ui.style.cssText=UIB;document.body.appendChild(ui);const cvG=document.getElementById('game');
function fitRoom(){const b=cvG.getBoundingClientRect();ui.style.cssText=UIB+';inset:auto;left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px;background:#050a18;pointer-events:none;justify-content:flex-start;gap:0';ui.style.display='flex'}
addEventListener('resize',()=>{if(R)fitRoom()});
const btn=(k,t)=>`<button data-k="${k}" style="padding:14px 16px;margin:3px;border:0;border-radius:12px;background:#ffd93b;color:#222;font-weight:800;touch-action:none">${t}</button>`;
let R=null,keys={},hold={j:0,k:0};
const close=()=>{R=null;keys={};hold.j=hold.k=0;ui.style.cssText=UIB;ui.style.display='none';panelOpen=false};
const show=h=>{panelOpen=true;resetStick();ui.style.cssText=UIB;ui.style.display='flex';ui.innerHTML=h};
const end=msg=>{R=null;keys={};hold.j=hold.k=0;saveGame();show(`<div style="text-align:center;padding:16px">${msg}<br>${btn('x','Đóng')}</div>`)};
function menuG(){if(panelOpen)return;show('<h3>🛸 Bulma: Phòng Trọng Lực</h3><div>Sống 60 giây, né laser. Mất 2% HP mỗi giây, ăn 🫘 để hồi.</div>'+Object.entries(G10).map(([k,v])=>btn('g'+k,`x${k} · ${v.cost} vàng`)).join('')+btn('x','Thoát'))}
const today=()=>new Date().toLocaleDateString('vi-VN');
function menuT(){if(panelOpen)return;if(level<25&&!S.nappa)return noteMsg('🔒 Thần Điện: cần cấp 25 hoặc đã hạ Nappa');
 const left=10-(S.day===today()?S.n:0);show(`<h3>⛩️ Phòng Tinh Thần & Thời Gian</h3><div>Còn ${left}/10 lượt hôm nay</div>`+(left>0?btn('f','⚔️ Đấu Ảo Ảnh')+btn('m','🧘 Ngồi thiền (60 giây)'):'')+btn('x','Thoát'))}
function enter(mode,lv){
 show('');fitRoom();ui.innerHTML=`<canvas width="960" height="378" style="width:100%;height:100%;object-fit:contain;display:block;background:#050a18"></canvas><button data-k="x" style="position:absolute;top:6px;right:6px;pointer-events:auto;padding:6px 12px;border:0;border-radius:10px;background:#ffd93bdd;color:#222;font-weight:800">✕ Thoát</button><div style="position:absolute;bottom:4px;left:0;right:0;text-align:center;font:700 12px sans-serif;color:#fff9;pointer-events:none">${mode==='m'?'Giữ nút ĐẤM để gồng ki · ':''}Dùng vòng tròn + nút Nhảy</div>`;
 R={mode,lv,c:ui.querySelector('canvas').getContext('2d'),x:250,y:0,vy:0,dir:1,hp:maxHp,t:0,las:[],next:1,bean:null,nb:12,hit:0,pc:0,bc:0,shot:[],exp:0,
  e:{x:720,hp:maxHp*1.1,cd:1.5,wind:0},last:performance.now()};requestAnimationFrame(run)}
ui.addEventListener('pointerdown',ev=>{const b=ev.target.closest('button');if(!b)return;const k=b.dataset.k;
 if(k==='x')return close();
 if(!R){if(k[0]==='g'){const v=G10[k.slice(1)];if(gold<v.cost)return b.textContent='Không đủ vàng';gold-=v.cost;saveGame();enter('g',+k.slice(1))}
  else if(k==='f'||k==='m'){if(S.day!==today()){S.day=today();S.n=0}if(S.n>=10)return;S.n++;save();if(k==='f'){close();arena()}else enter(k)}return}
 keys[k]=1;b.setPointerCapture(ev.pointerId);b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[k]=0});
const jBtn=document.getElementById('jumpBtn'),pBtn=document.querySelector('.punch-button');
const hook=(el,k)=>el&&el.addEventListener('pointerdown',e=>{if(!R)return;e.stopImmediatePropagation();e.preventDefault();hold[k]=1;const f=()=>{hold[k]=0;removeEventListener('pointerup',f);removeEventListener('pointercancel',f)};addEventListener('pointerup',f);addEventListener('pointercancel',f)},true);
hook(jBtn,'j');hook(pBtn,'k');
const power=()=>Math.max(maxHp/18,(30+kiAtk)*(1+atkBonus/100));
function win(){const r=R;
 if(r.mode==='g'){const v=G10[r.lv],x=Math.round(expNeed(level)*v.exp);S.hp+=v.hp;S.df+=v.df;S.sp+=v.sp;if(r.lv===100)S.g100=1;save();recalc();gainExp(x,player.x);
  if(r.lv>=50&&window.ssjUnlock)ssjUnlock(2);return end(`🏆 Qua Trọng Lực x${r.lv}!<br>+${x} EXP${v.hp?` · +${v.hp} HP · +${v.df} Giáp`:''}${v.sp?' · +2% tốc chạy':''}`)}
 if(r.mode==='f'){S.ki+=50;save();recalc();try{localStorage.setItem('lq_ssj_break','1')}catch(e){}if(window.ssjUnlock)ssjUnlock(3);return end('🏆 Thắng Ảo Ảnh!<br>+50 sức đánh chưởng · Biến hình 180 giây')}
 end(`🧘 Thiền xong: +${Math.round(r.exp)} EXP`)}
function sprite(g,o,x,y,dir,f){if(!o)return;g.save();g.translate(x,y);g.scale(dir,1);if(f)g.filter=f;g.drawImage(o.cv,-o.w/2,-o.h,o.w,o.h);g.restore()}
function run(now){const r=R;if(!r)return;const dt=Math.min(.05,(now-r.last)/1000),g=r.c,F=350,slow=r.mode==='g'?.5:1;r.last=now;r.t+=dt;
 const dx=Math.abs(stickX)>.2?stickX:0;if(dx){r.dir=dx>0?1:-1;r.x=Math.max(70,Math.min(890,r.x+dx*370*(1+spdPct/100)*slow*dt))}
 if(hold.j&&r.y>=0)r.vy=-640*(slow<1?.66:1.1);r.vy+=1700*dt;r.y=Math.min(0,r.y+r.vy*dt);
 const im=r.mode==='g'?bg.g:bg.t;g.clearRect(0,0,960,378);if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,960,378);
 r.hit-=dt;const hurt=d=>{if(r.hit<=0){r.hp-=d;r.hit=.7}};
 if(r.mode==='g'){r.hp-=maxHp*.02*dt;
  if((r.next-=dt)<=0){r.next=G10[r.lv].gap;r.las.push({h:Math.random()<.5,hi:Math.random()<.35,x:Math.max(70,Math.min(890,r.x+Math.random()*160-80)),a:.8})}
  for(const l of r.las){l.a-=dt;const on=l.a<=0;g.fillStyle=on?'#ff2a2a':'#ff2a2a44';
   if(l.h){const y=l.hi?F-150:F-14;g.fillRect(0,on?y-7:y-1,960,on?14:2);if(on&&(l.hi?r.y<-25:r.y>-22))hurt(maxHp*.1)}
   else{g.fillRect(l.x-(on?20:2),0,on?40:4,F);if(on&&Math.abs(r.x-l.x)<45)hurt(maxHp*.1)}}
  r.las=r.las.filter(l=>l.a>-.2);
  if(r.t>r.nb){r.nb+=13;r.bean=100+Math.random()*760}
  if(r.bean){g.font='30px serif';g.fillText('🫘',r.bean-15,F-5);if(Math.abs(r.x-r.bean)<40&&r.y>-30){r.hp=Math.min(maxHp,r.hp+maxHp*.15);r.bean=null}}}
 if(r.mode==='f'){const e=r.e,d=r.x-e.x,face=d<0?-1:1;r.pc-=dt;r.bc-=dt;
  if(keys.a&&r.pc<=0){r.pc=.45;if(Math.abs(d)<120&&(-d)*r.dir>0)e.hp-=power()}
  if(keys.b&&r.bc<=0&&mana>=10){r.bc=1.2;mana-=10;r.shot.push({x:r.x,y:F+r.y-80,v:r.dir*650})}
  for(const s of r.shot){s.x+=s.v*dt;g.fillStyle='#7fe9ff';g.beginPath();g.arc(s.x,s.y,16,0,7);g.fill();if(Math.abs(s.x-e.x)<45&&s.y>F-180){e.hp-=power()*1.4;s.x=-999}}
  r.shot=r.shot.filter(s=>s.x>0&&s.x<960);
  if(e.wind>0){e.wind-=dt;g.fillStyle='#ff333355';g.fillRect(e.x-110,F-150,220,150);if(e.wind<=0){if(Math.abs(r.x-e.x)<110&&r.y>-90)hurt(power()*1.1*100/(100+defv));e.cd=1}}
  else if(Math.abs(d)>85)e.x+=face*170*(1+spdPct/100)*dt;else if((e.cd-=dt)<=0)e.wind=.45;
  const gs=window.ssjSpr&&ssjSpr[1];sprite(g,gs||walkSpr[0],e.x,F,face,gs?'saturate(.6) brightness(.9)':'invert(.25) hue-rotate(180deg)');
  g.fillStyle='#d33';g.fillRect(600,12,340*Math.max(0,e.hp)/(maxHp*1.1),14);g.fillStyle='#000';g.fillText('',0,0);
  if(e.hp<=0)return win()}
 if(r.mode==='m'&&hold.k){const x=expNeed(level)*.01*dt;r.exp+=x;r.bank=(r.bank||0)+x;if(r.bank>=expNeed(level)*.05){gainExp(Math.round(r.bank),player.x);r.bank=0}g.fillStyle='#ffe45c66';g.beginPath();g.ellipse(r.x,F-80,70,110+Math.sin(r.t*20)*8,0,0,7);g.fill()}
 sprite(g,walkSpr[0],r.x,F+r.y,r.dir,r.hit>0?'brightness(2)':'');
 g.fillStyle='#000a';g.fillRect(12,8,344,22);g.fillStyle='#4ade50';g.fillRect(14,12,340*Math.max(0,r.hp)/maxHp,14);
 g.fillStyle=r.mode==='g'?'#fff':'#222';g.font='800 22px sans-serif';if(r.mode!=='f')g.fillText(Math.max(0,Math.ceil(60-r.t))+'s'+(r.mode==='m'?' · +'+Math.round(r.exp)+' EXP':' · x'+r.lv),14,56);
 if(r.hp<=0)return end('💀 Bạn đã kiệt sức, chưa qua được.');
 if(r.mode!=='f'&&r.t>=60){if(r.bank)gainExp(Math.round(r.bank),player.x);return win()}
 requestAnimationFrame(run)}
/* ĐẤU ẢO ẢNH ngay trong thế giới game: cần điều khiển + chiêu như bên ngoài */
let A=null;
function arena(){
 const dm=maxHp*.09*(100+defv)/100,hpE=Math.max(maxHp,(30+kiAtk)*(1+atkBonus/100))*60;
 enterMap('dino');
 MT.shadow={...MT.nappa,name:'Ảo Ảnh',hp:hpE,exp:0,gold:[0,0],armor:1,def:0,spd:2.8,aggro:2000,wind:32,cd:50,hitLen:6,atk:MT.nappa.atk.map(a=>({...a,dmg:dm,range:420}))};
 world=1500;player.x=420;cam=0;mobs=[makeMob('shadow',900)];A={m:mobs[0],n:0,tp:240,last:''};
 noteMsg('⚔️ Đánh bại Ảo Ảnh! Tia tím: NHẢY. Vùng nổ: CHẠY. Tới cổng để bỏ cuộc');arenaTick()}
function arenaTick(){
 if(!A)return;const m=A.m;
 if(m.state==='wind'&&A.last!=='wind')MT.shadow.beam=++A.n%2?'#b26bff':null;
 A.last=m.state;
 if(m.state==='move'&&--A.tp<=0){A.tp=260;m.x=Math.max(100,Math.min(1400,player.x-player.dir*150));m.cd=Math.max(m.cd,25)}
 if(!aliveM(m)){A.m=null;const first=S.win!==today(),k=first?50:10;S.win=today();S.ki+=k;A=null;save();recalc();try{localStorage.setItem('lq_ssj_break','1')}catch(e){}if(window.ssjUnlock)ssjUnlock(3);
  setTimeout(()=>{enterMap('village');end('🏆 Thắng Ảo Ảnh!<br>+'+k+' sức đánh chưởng')},900);return}
 if(hp<=maxHp*.15){enterMap('village');return end('💀 Bạn đã kiệt sức, thử lại nhé.')}
 requestAnimationFrame(arenaTick)}
const em=enterMap;enterMap=to=>{A=null;em(to)};
const dmg0=damageMob;damageMob=(m,d,cr)=>dmg0(m,m.type==='shadow'?Math.min(d,m.max*(cr?.035:.025)):d,cr);
const sd=spawnDrops;spawnDrops=m=>{if(m.type!=='shadow')sd(m)};
const bgd=backgroundDino;backgroundDino=()=>{if(A&&bg.t.naturalWidth)ctx.drawImage(bg.t,0,0,960,540);else bgd()};
const dm1=drawMob;drawMob=m=>{const a=window.ssjSpr;if(m.type!=='shadow'||!a)return dm1(m);
 if(m.state==='dead')return;
 const i={hit:6,die:6,wind:4,attack:5}[m.state]||(Math.abs(player.x-m.x)>200?2:1),o=a[i],x=m.x-cam;
 ctx.save();ctx.translate(x,430);
 if(m.state==='wind'){ctx.fillStyle='#ff333366';if(MT.shadow.beam)ctx.fillRect(m.dir>0?0:-900,-105,900,70);else{ctx.beginPath();ctx.ellipse((m.bx??m.x)-m.x,0,100,18,0,0,7);ctx.fill()}}
 ctx.scale(m.dir,1);ctx.filter='hue-rotate(230deg) brightness(.85)';ctx.drawImage(o.cv,-o.cv.width/DPR/2,-o.cv.height/DPR,o.cv.width/DPR,o.cv.height/DPR);ctx.restore();
 ctx.fillStyle='#000a';ctx.fillRect(x-62,230,124,12);ctx.fillStyle='#e33';ctx.fillRect(x-60,232,120*Math.max(0,m.hp)/m.max,8)};
/* NPC Bulma ở trạm, cổng Thần Điện ở làng */
const BX=820,TX=2650;
const bd=backgroundDino;backgroundDino=()=>{bd();if(mapId!=='station')return;const x=BX-cam,y=433;ctx.save();
 ctx.fillStyle='#d6456f';ctx.fillRect(x-18,y-85,36,55);ctx.fillStyle='#24406a';ctx.fillRect(x-14,y-32,11,32);ctx.fillRect(x+3,y-32,11,32);
 ctx.fillStyle='#2fc4c9';ctx.beginPath();ctx.arc(x,y-108,27,0,7);ctx.fill();ctx.fillStyle='#ffe0c4';ctx.beginPath();ctx.arc(x,y-102,19,0,7);ctx.fill();
 ctx.fillStyle='#222';ctx.fillRect(x-9,y-106,4,6);ctx.fillRect(x+5,y-106,4,6);ctx.textAlign='center';ctx.font='800 13px sans-serif';ctx.fillStyle='#fff';ctx.fillText('Bulma · Trọng Lực',x,y-145);ctx.restore()};
const kh=drawKameHouse;drawKameHouse=()=>{kh();(window.drawTimeGate||drawGate)(TX,'⛩️ Thần Điện')};
c.addEventListener('pointerdown',ev=>{const b=c.getBoundingClientRect(),x=(ev.clientX-b.left)*960/b.width+cam,at=X=>Math.abs(x-X)<70&&Math.abs(player.x-X)<190;
 if(mapId==='station'&&at(BX))menuG();else if(mapId==='village'&&at(TX))menuT()});
setInterval(()=>{if(!S.nappa&&mobs.some(m=>m.T&&/Nappa/.test(m.T.name)&&m.hp<=0)){S.nappa=1;save()}
 /* Blue: đã qua x100 và từng ước Rồng Thần */
 if(S.g100&&window.ssjUnlock&&window.hasWished&&hasWished())ssjUnlock(5)},1000);
})();

/* ===== js-33: THÁP LUYỆN TẬP 200 TẦNG ===== */
(function(){
const KEY='lq_thap',TOP=200,WX=2250,W=1600;
let S={best:0,cur:1};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let on=false,wait=0,tries=0;

/* thưởng vĩnh viễn ở các mốc (tính từ tầng cao nhất đã qua) */
const MS={50:'+200 HP',100:'+100 sức chưởng',150:'+500 HP',200:'+300 sức chưởng'};
const rc=recalc;recalc=function(){rc();const b=S.best;maxHp+=(b>=50?200:0)+(b>=150?500:0);kiAtk+=(b>=100?100:0)+(b>=200?300:0)};
recalc();hp=maxHp;

/* ---------- chỉ số tầng ---------- */
const hpOf=f=>Math.round(200*Math.pow(1.035,f-1));
const dmgOf=f=>Math.round(10*Math.pow(1.025,f-1));
function types(f){
 if(f>100)return['xsai','xsol','xbea','xpod','xbrt'];
 if(f>50&&window.PL_API){const a=PL_API.TYPES.filter(t=>t[2]===1||t[2]===2).map(t=>t[0]).filter(k=>MT[k]&&!MT[k].boss);if(a.length)return a}
 return['rex','ptero','rex','elite','wyv']}
function mob(type,x,f,boss){
 const m=makeMob(type,x),T=m.T,ms=boss&&f%50===0,el=!boss&&T.elite;
 const h=hpOf(f)*(boss?(ms?24:12):el?2:1),d=dmgOf(f)*(boss?1.8:el?1.5:1);
 m.T={...T,lv:99,hp:h,exp:(10+f*3)*(boss?10:1),gold:[0,0],o:null,beam:null,aggro:2000,atk:T.atk.map(a=>({...a,dmg:Math.round(d*(a.kind==='beam'?1.6:1))}))};
 if(boss){m.T.boss=m.T.elite=true;m.T.name=(ms?'Chúa Tháp':'Hộ Vệ')+' Tầng '+f;m.big=ms;if(m.T.vegeta){m.v2=m.xk=1}}
 if(!boss)m.T.name=T.name.replace(/^Lv\.\d+ /,'');m.hp=m.max=h;m.tw=m.once=true;return m}
function spawn(){
 const f=S.cur,L=types(f);mobs=[];drops=[];pillars=[];wait=0;
 if(f%10===0){const bt=f>=150&&MT.xveg?'xveg':'nappa';mobs.push(mob(bt,1150,f,true));for(let i=0;i<2;i++)mobs.push(mob(L[i],800+i*150,f))}
 else{const n=3+Math.floor((f%10)/3);for(let i=0;i<n;i++)mobs.push(mob(L[(f+i)%L.length],700+i*(700/n),f))}
 noteMsg('🗼 Tầng '+f+(f%10?'':' – BOSS!'))}

/* ---------- giao diện ---------- */
const ui=document.createElement('div');ui.style.cssText='position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;background:#050a18dd;color:#fff;font:700 14px sans-serif;text-align:center;padding:10px';
document.body.appendChild(ui);
const btn=(k,t)=>`<button data-k="${k}" style="margin:4px;padding:10px 14px;border:0;border-radius:12px;background:#ffd93b;color:#222;font-weight:800">${t}</button>`;
const show=h=>{panelOpen=true;resetStick();ui.innerHTML='<div style="max-height:94vh;overflow:auto;max-width:420px">'+h+'</div>';ui.style.display='flex'};
const hide=()=>{ui.style.display='none';panelOpen=false};
const out=document.createElement('button');out.textContent='✕ Rời tháp';out.hidden=true;
out.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:3%;z-index:25;border:0;border-radius:10px;padding:5px 12px;font:800 12px "Baloo 2",sans-serif;background:#f6efd9;color:#3a2a08';
document.querySelector('.stage').appendChild(out);

const hit=()=>Math.round(12*(1+atkBonus/100)),skill=()=>Math.round((45+kiAtk)*(1+atkBonus/100));
function info(f){const h=hpOf(f);return`Quái tầng ${f}: <b>${h}</b> máu, đánh ~${Math.round(dmgOf(f)*100/(100+defv))}/đòn<br>Bạn: đấm ~<b>${hit()}</b> (${Math.ceil(h/hit())} cú) · Kame ~<b>${skill()}</b> · HP ${maxHp}`}
function tips(f){
 const t=[];let u=0;try{u=(JSON.parse(localStorage.getItem('lq_ssj'))||{}).u|0}catch(e){}
 t.push('🔨 Thợ Rèn ở làng: cường hóa, mặc đồ mạnh nhất');
 t.push(u?'⚡ Tích đủ nộ rồi biến hình trước khi đánh'+(u<5?'; mở thêm cấp SSJ':''):'⚡ Đạt cấp 15 để mở biến hình SSJ1');
 t.push('🛸 Phòng Trọng Lực (Trạm Tàu): tăng HP, giáp vĩnh viễn');
 if(level>=25)t.push('⛩️ Thần Điện: thắng Ảo Ảnh để tăng sức chưởng');
 t.push('📈 Lên cấp ở các hành tinh (bạn đang cấp '+level+')','🫘 Mang đủ đậu và bình HP/MP');
 return'<div style="text-align:left;font-size:12.5px;margin:8px 0">'+t.join('<br>')+'</div>'}
function menu(){if(panelOpen||fadeDir)return;
 show(`<h3>🗼 Tháp Luyện Tập</h3>Đã qua: ${S.best}/${TOP}<br>${info(S.cur)}<br>${btn('go','Vào tầng '+S.cur)}${btn('x','Đóng')}`)}
ui.onclick=e=>{const b=e.target.closest('button');if(!b)return;hide();if(b.dataset.k==='go')enter()};

/* ---------- vào / rời ---------- */
function enter(){enterMap('dino');on=window.inThap=true;world=W;player.x=300;cam=0;hurtT=60;out.hidden=false;spawn()}
const em=enterMap;enterMap=function(to){on=window.inThap=false;out.hidden=true;em(to)};
const leave=()=>{enterMap('village');player.x=WX-100;cam=Math.max(0,player.x-420)};
out.onclick=leave;
function clear(){
 const f=S.cur,boss=f%10===0;let msg='';
 if(f>S.best){S.best=f;let g=20+f*5;
  if(boss){g*=5;window.ssjRage&&ssjRage(20);const o=window.giveOrb&&giveOrb();msg=o?' · Tinh Thạch '+o+'★':''}
  if(MS[f]){window.ssjRage&&ssjRage(160);recalc();hp=maxHp;msg+=' · '+MS[f]+' vĩnh viễn, đầy nộ'}
  gold+=g;msg='+'+g+' vàng'+msg}
 S.cur=Math.min(TOP,S.best+1);save();saveGame();
 noteMsg('✅ Qua tầng '+f+'! '+msg);tone(520,.3,'triangle',.06,400)}

const fr=frame;frame=function(now){
 if(on&&pendingDeath){pendingDeath=false;hp=maxHp;mana=Math.max(mana,40);hurtT=0;const f=S.cur;leave();fr(now);
  show(`<h3>💀 Gục ở tầng ${f}</h3>Tầng được giữ nguyên, hãy mạnh thêm rồi quay lại.<br>${info(f)}${tips(f)}${btn('go','Thử lại')}${btn('x','Đóng')}`);return}
 fr(now);
 if(!on||panelOpen)return;
 questLine.textContent='🗼 Tầng '+S.cur+'/'+TOP+' · còn '+mobs.filter(aliveM).length+' quái';
 if(!mobs.some(aliveM)){
  if(!wait){const last=S.cur===TOP;clear();wait=now+1800;
   if(last){leave();show('<h3>🏆 Bạn đã chinh phục 200 tầng!</h3>'+btn('x','Đóng'))}}
  else if(now>wait){hp=Math.min(maxHp,hp+maxHp*.2);mana=Math.min(maxMana,mana+maxMana*.2);player.x=300;cam=0;hurtT=60;spawn()}}};

/* quái tháp không rơi đồ; boss mốc to hơn; không kích hoạt pha 2 chung */
const sd=spawnDrops;spawnDrops=m=>{if(!m.tw)sd(m)};
const dg=damageMob;damageMob=function(m,d,c){if(!(m.tw&&m.T.boss))return dg(m,d,c);const p=m.p2;m.p2=true;dg(m,d,c);if(!p)delete m.p2};
const dm=drawMob;drawMob=function(m){if(!m.big)return dm(m);const x=m.x-cam;ctx.save();ctx.translate(x,433);ctx.scale(1.3,1.3);ctx.translate(-x,-433);dm(m);ctx.restore()};

/* giấu cổng về nhà trong tháp (chỉ rời bằng nút ✕) */
const gd=drawGate;drawGate=(...a)=>{if(!on)gd(...a)};
const sw=switchMap;switchMap=to=>{if(!on)sw(to)};
/* ---------- nền trong tháp + cổng ở làng ---------- */
const bd=backgroundDino;backgroundDino=function(){if(!on)return bd();
 const h=(220+S.cur*1.4)%360;ctx.fillStyle=`hsl(${h},30%,16%)`;ctx.fillRect(0,0,960,540);
 for(let y=0;y<430;y+=54)for(let x=-((cam*.5)%120)-(y/54%2)*60;x<960;x+=120){ctx.fillStyle=`hsl(${h},22%,24%)`;ctx.fillRect(x+2,y+2,116,50)}
 for(let i=0;i<5;i++){const x=i*260+100-cam*.5;ctx.fillStyle=`hsl(${h},60%,62%)`;ctx.beginPath();ctx.roundRect(x,110,50,110,25);ctx.fill()}
 ctx.fillStyle=`hsl(${h},18%,34%)`;ctx.fillRect(0,430,960,110);ctx.fillStyle=`hsl(${h},30%,55%)`;ctx.fillRect(0,430,960,6)};
const kh=drawKameHouse;drawKameHouse=function(){kh();const x=WX-cam;if(x<-120||x>1080)return;ctx.save();ctx.textAlign='center';
 for(let i=0;i<4;i++){const w=110-i*18,y=433-(i+1)*44;ctx.fillStyle='#b9a58a';ctx.fillRect(x-w/2,y,w,44);ctx.fillStyle='#8a3b2e';ctx.fillRect(x-w/2-10,y-4,w+20,10)}
 ctx.fillStyle='#2a1a3a';ctx.beginPath();ctx.roundRect(x-18,385,36,48,[18,18,0,0]);ctx.fill();
 ctx.font='800 15px "Baloo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#000a';ctx.strokeText('🗼 Tháp Luyện Tập',x,235);ctx.fillStyle='#ffd45a';ctx.fillText('🗼 Tháp Luyện Tập',x,235);ctx.restore()};
c.addEventListener('pointerdown',e=>{if(mapId!=='village'||panelOpen)return;const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width+cam;
 if(Math.abs(x-WX)<70&&Math.abs(player.x-WX)<190)menu()});
})();

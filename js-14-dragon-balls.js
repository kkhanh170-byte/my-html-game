/* ==================== NGỌC RỒNG & RỒNG THẦN ==================== */
(function(){
const KEY='langque_ban18_dragon';
const ATLAS=DATA_DRAGON_ATLAS,BS=112;
const atl=new Image();atl.src=ATLAS;
window.shenronImg=null;   // CHỪA SẴN: nạp ảnh Rồng Thần của bạn vào biến này (xem hướng dẫn) thì game sẽ vẽ ảnh thay cho hình vẽ vector
window.skillLv=0;
const CD_MS=5*60*1000;                 // hồi chiêu 5 phút sau khi ước
const CAND=[900,1650,2300,3600];       // 4 chỗ có thể giấu ngọc 4★ trong làng: tảng đá, cổ thụ, tảng đá, góc biển
const CAND_TYPE=['rock','tree','rock','sea'];
let D={b:[0,0,0,0,0,0,0],cool:0,bossDone:false,h4:{i:Math.floor(Math.random()*4),taken:false},w:{pow:0,skill:0,ss:false},ssOn:false,q:null,wished:false};
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){
  if(Array.isArray(o.b))D.b=[0,1,2,3,4,5,6].map(i=>Math.max(0,o.b[i]|0));
  D.cool=+o.cool||0;D.bossDone=!!o.bossDone;
  if(o.h4&&o.h4.i>=0&&o.h4.i<CAND.length)D.h4={i:o.h4.i|0,taken:!!o.h4.taken};
  if(o.w)D.w={pow:o.w.pow|0,skill:o.w.skill|0,ss:!!o.w.ss};
  D.ssOn=!!o.ssOn&&D.w.ss;D.wished=!!o.wished;D.q=o.q&&(o.q.t==='bean'||o.q.t==='kill')?o.q:null}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
const cooling=()=>Date.now()<D.cool;
window.ballList=()=>drops.filter(d=>d.map===mapId);
window.hasWished=()=>D.wished||D.cool>0;
const hasAll=()=>D.b.every(n=>n>0);
const $=id=>document.getElementById(id);
const stage=document.querySelector('.stage');

/* ---------- thanh 7 ngọc ---------- */
const bar=$('ballBar');bar.style.setProperty('--ball','url("'+ATLAS+'")');
let lastCd='';
function renderBar(){
  let h='';
  for(let i=0;i<7;i++){const n=D.b[i];
    h+=n>0?'<div class="bb own" title="Ngọc '+(i+1)+'★" style="background-position:-'+(i*30)+'px 0">'+(n>1?'<b>'+n+'</b>':'')+'</div>':'<div class="bb" title="Chưa có ngọc '+(i+1)+'★">'+(i+1)+'★</div>'}
  h+='<span class="cdt"></span>';bar.innerHTML=h;lastCd='';updateButtons()}
function updateCdText(){const el=bar.querySelector('.cdt');if(!el)return;let t='';if(cooling()){const s=Math.ceil((D.cool-Date.now())/1000);t='⏳ Ngọc ẩn '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}if(t!==lastCd){el.textContent=t;lastCd=t}}
const callBtn=$('callShenron'),ssBtn=$('ssBtn'),radarBtn=$('radarBtn');
function updateButtons(){callBtn.hidden=!(hasAll()&&!cooling());ssBtn.hidden=!D.w.ss;ssBtn.classList.toggle('active',D.ssOn)}

window.giveBall=giveBall;
function giveBall(star,msg){
  D.b[star-1]++;save();renderBar();
  addFloat(player.x,-225,'🔮 Ngọc rồng '+star+'★!','#ffc34a');
  noteMsg(msg||('Bạn nhặt được Ngọc Rồng '+star+' sao! ('+D.b.filter(n=>n>0).length+'/7 loại)'));
  tone(880,.1,'sine',.06,300);setTimeout(()=>tone(1175,.12,'sine',.06,300),90);setTimeout(()=>tone(1568,.2,'sine',.06,300),190);
  if(hasAll()&&!cooling())setTimeout(()=>noteMsg('🐉 Đã đủ 7 viên! Bấm nút "GỌI RỒNG THẦN" để ước.'),1500)}

/* ---------- ngọc rơi từ quái ---------- */
let drops=[];
const rollBalls=m=>{
  if(cooling())return;const T=m.T,r=Math.random;
  const drop=s=>drops.push({x:m.x+(r()-.5)*70,star:s,map:mapId,age:0});
  /* TỈ LỆ RƠI NGỌC (chỉnh ở đây) */
  if(T.boss){if(!D.bossDone){D.bossDone=true;save();drop(1)}else if(r()<.4)drop(1);if(r()<.5)drop(5)}
  else if(T.elite){if(r()<.5)drop(3);if(r()<.35)drop(2);if(r()<.15)drop(5)}
  else{if(r()<.15)drop(7);if(r()<.12)drop(6);if(r()<.02)drop(5)}};
const sd0=spawnDrops;spawnDrops=function(m){sd0(m);try{rollBalls(m)}catch(e){}};

/* ---------- Tinh anh xuất hiện định kỳ (60 giây / lần) ---------- */
let eliteT=0;
setInterval(()=>{
  if(mapId!=='dino'||panelOpen)return;
  mobs=mobs.filter(m=>!(m.extra&&m.state==='dead'&&m.dead>400));
  if(++eliteT<60)return;eliteT=0;
  if(mobs.some(m=>m.extra&&aliveM(m)))return;
  const x=Math.max(300,Math.min(world-350,player.x+(player.x<world-1200?700:-700)));
  const m=makeMob('elite',x);m.extra=true;mobs.push(m);noteMsg('👑 Một Tinh anh vừa xuất hiện! Hạ nó có cơ hội rơi Ngọc 3★/2★.')},1000);

/* ---------- vẽ ngọc ---------- */
function drawBallAt(x,y,star,sz,t,a){
  ctx.save();ctx.globalAlpha=a==null?1:a;
  const g=ctx.createRadialGradient(x,y,2,x,y,sz*1.1);g.addColorStop(0,'rgba(255,190,60,.55)');g.addColorStop(1,'rgba(255,150,0,0)');ctx.fillStyle=g;ctx.fillRect(x-sz*1.2,y-sz*1.2,sz*2.4,sz*2.4);
  ctx.shadowColor='#ffa000';ctx.shadowBlur=14;ctx.drawImage(atl,(star-1)*BS,0,BS,BS,x-sz/2,y-sz/2,sz,sz);ctx.restore()}
function drawDrops(now){
  const t=now/1000;
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.age+=DT;
    if(d.age>5400){drops.splice(i,1);continue}
    if(d.map!==mapId)continue;
    const sx=d.x-cam;if(sx<-60||sx>1020)continue;
    const y=433-24-Math.abs(Math.sin(t*3+d.x))*7;
    ctx.save();const bg=ctx.createLinearGradient(0,y-150,0,y);bg.addColorStop(0,'rgba(255,190,60,0)');bg.addColorStop(1,'rgba(255,190,60,.35)');ctx.fillStyle=bg;ctx.fillRect(sx-12,y-150,24,150);ctx.restore();
    drawBallAt(sx,y,d.star,34,t);
    if(!panelOpen&&Math.abs(player.x-d.x)<75&&player.y>-150){drops.splice(i,1);giveBall(d.star)}}}

/* ---------- hình nền làng: đá/cổ thụ/biển (chỗ có thể giấu ngọc 4★) + ngọc 4★ lấp lánh ---------- */
function drawDecor(){
  if(mapId!=='village')return;const t=performance.now()/1000;
  for(let k=0;k<CAND.length;k++){const sx=CAND[k]-cam;if(sx<-150||sx>1100)continue;const ty=CAND_TYPE[k];
    ctx.save();
    if(ty==='rock'){ctx.fillStyle='#8a8f93';ctx.beginPath();ctx.ellipse(sx,430,38,24,0,Math.PI,0);ctx.fill();ctx.fillStyle='#a9aeb2';ctx.beginPath();ctx.ellipse(sx-8,420,18,12,0,Math.PI,0);ctx.fill();ctx.fillStyle='#777c80';ctx.beginPath();ctx.ellipse(sx+34,432,20,13,0,Math.PI,0);ctx.fill()}
    else if(ty==='tree'){ctx.fillStyle='#6b4a2e';ctx.fillRect(sx-16,330,32,104);ctx.beginPath();ctx.moveTo(sx-34,436);ctx.quadraticCurveTo(sx-14,420,sx-16,390);ctx.lineTo(sx+16,390);ctx.quadraticCurveTo(sx+14,420,sx+34,436);ctx.fill();ctx.fillStyle='#2f7d3b';for(const [ox,oy,r] of [[0,305,58],[-42,330,40],[42,330,40],[0,278,40]]){ctx.beginPath();ctx.arc(sx+ox,oy,r,0,7);ctx.fill()}}
    else{ctx.fillStyle='#7d8286';ctx.beginPath();ctx.ellipse(sx,432,30,18,0,Math.PI,0);ctx.fill();ctx.fillStyle='#f7d9d0';ctx.beginPath();ctx.ellipse(sx+44,434,9,6,0,Math.PI,0);ctx.fill();ctx.beginPath();ctx.ellipse(sx-46,435,7,5,0,Math.PI,0);ctx.fill()}
    ctx.restore()}
  if(!D.h4.taken&&!cooling()){const x=CAND[D.h4.i],sx=x-cam,ad=Math.abs(player.x-x);
    if(ad<170&&sx>-60&&sx<1020){const a=Math.min(1,(170-ad)/110);
      drawBallAt(sx+(CAND_TYPE[D.h4.i]==='tree'?0:6),426-Math.abs(Math.sin(t*2))*3,4,26,t,a*.9);
      ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff3b0';for(let i=0;i<5;i++){const ang=t*2+i*1.3,rr=26+(i%2)*10;ctx.beginPath();ctx.arc(sx+Math.cos(ang)*rr,410+Math.sin(ang)*rr*.6,2.2,0,7);ctx.fill()}ctx.restore()}}}
const kh=drawKameHouse;drawKameHouse=function(){drawDecor();kh()};

/* ---------- Rada dò ngọc 4★ ---------- */
const rad=document.createElement('div');rad.id='radarHud';rad.hidden=true;rad.innerHTML='<i class="rd"></i><span class="rt"></span>';stage.appendChild(rad);
const rDot=rad.querySelector('.rd'),rTxt=rad.querySelector('.rt');
let radarOn=false,nextBeep=0;
radarBtn.addEventListener('click',()=>{if(panelOpen)return;radarOn=!radarOn;radarBtn.classList.toggle('active',radarOn);rad.hidden=!radarOn;nextBeep=0;tone(radarOn?900:500,.08,'square',.04,0)});
function radarTick(now){
  if(!radarOn)return;
  if(cooling()){rTxt.textContent='Ngọc rồng đang ẩn mình…';return}
  if(D.h4.taken){rTxt.textContent='Đã có ngọc 4★ — rada không thấy gì';return}
  if(mapId!=='village'){rTxt.textContent='Ngọc 4★ được giấu ở làng quê (map nhà Quy Lão)';return}
  const dx=CAND[D.h4.i]-player.x,ad=Math.abs(dx);
  rTxt.textContent=(ad<70?'🔮 NGAY ĐÂY!':(dx<0?'◀ ':'')+Math.round(ad/10)+'m'+(dx>0?' ▶':''));
  if(now>=nextBeep){nextBeep=now+Math.max(110,Math.min(1800,ad*.9));rDot.classList.add('on');setTimeout(()=>rDot.classList.remove('on'),70);tone(ad<300?1300:ad<900?1000:760,.04,'square',.03,0)}}

/* ---------- Super Saiyan ---------- */
ssBtn.addEventListener('click',()=>{if(panelOpen)return;D.ssOn=!D.ssOn;save();recalc();updateButtons();noteMsg(D.ssOn?'⚡ Super Saiyan! Tốc độ chạy và bay +35%':'Đã trở về dạng thường');tone(D.ssOn?330:220,.3,'sawtooth',.05,D.ssOn?500:-100)});
/* tóc vàng: chỉ nhuộm mảng tối DÀY (tóc) ở nửa trên, chừa viền mảnh và mắt */
function goldHair(src){const w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(src,0,0);
  const im=x.getImageData(0,0,w,h),p=im.data,dark=new Uint8Array(w*h),out=new Uint8Array(w*h),r=Math.max(2,Math.round(h*.014));
  let top=0;while(top<h*w&&p[top*4+3]<200)top++;const y0=top/w|0,yMax=Math.min(h,y0+(h-y0)*.44);
  for(let i=0;i<w*yMax;i++){const j=i*4;dark[i]=p[j+3]>60&&Math.max(p[j],p[j+1],p[j+2])<100&&p[j+2]-p[j]<45?1:0}
  for(let y=r;y<yMax-r;y++)for(let X=r;X<w-r;X++){let n=0;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)n+=dark[(y+v)*w+X+u];
    if(n>=(2*r+1)*(2*r+1)*.85)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const k=(y+v)*w+X+u;if(dark[k])out[k]=1}}
  for(let i=0;i<w*h;i++)if(out[i]){const j=i*4,l=Math.min(1,(p[j]+p[j+1]+p[j+2])/240);p[j]=225+30*l;p[j+1]=165+80*l;p[j+2]=20+90*l*l}
  x.putImageData(im,0,0);return c}
function hairSwap(){const skip=window.ssjSpr||[];for(const o of [...walkSpr,...poseSpr]){if(!o||!o.cv||skip.includes(o))continue;
  if(!o.base)o.base=o.cv;if(D.ssOn&&!o.gold)o.gold=goldHair(o.base);o.cv=D.ssOn?o.gold:o.base}}

/* ---------- vòng lặp phụ ---------- */
const frm=frame;frame=function(now){
  frm(now);
  if(D.cool&&Date.now()>=D.cool){D.cool=0;D.h4={i:Math.floor(Math.random()*4),taken:false};save();renderBar();noteMsg('✨ Ngọc rồng đã tái xuất hiện trên bản đồ!')}
  hairSwap();drawDrops(now);radarTick(now);
  if(!panelOpen&&mapId==='village'&&!D.h4.taken&&!cooling()&&Math.abs(player.x-CAND[D.h4.i])<60&&player.y>-140){D.h4.taken=true;giveBall(4,'Bạn tìm thấy Ngọc Rồng 4 sao giấu ở '+({rock:'tảng đá',tree:'gốc cổ thụ',sea:'góc biển'})[CAND_TYPE[D.h4.i]]+'!')}
  if(D.q&&!D.q.ok&&qProg()>=qGoal()){D.q.ok=true;save();noteMsg('📜 Đã xong nhiệm vụ! Quay lại gặp Quy Lão để nhận Ngọc 5★.')}
  if((now|0)%500<20)updateCdText()};
setInterval(updateCdText,500);

/* ---------- Modal chung ---------- */
let modal=null;
function showModal(html,onAct){closeModal();panelOpen=true;resetStick();modal=document.createElement('div');modal.className='dmodal';modal.innerHTML='<div class="dcard">'+html+'</div>';modal.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)onAct(b.dataset.act,b.dataset.v)});document.body.appendChild(modal)}
function closeModal(){if(modal){modal.remove();modal=null;panelOpen=false}}

/* ---------- Quy Lão: nhiệm vụ Ngọc 5★ + ghép ngọc ---------- */
const qGoal=()=>D.q?(D.q.t==='bean'?10:15):1;
const qProg=()=>D.q?(D.q.t==='bean'?D.q.n:Math.max(0,totalKills-D.q.base)):0;
window.onBeanHarvest=n=>{if(D.q&&D.q.t==='bean'){D.q.n+=n;save()}};
function roshiHtml(){
  let h='<h3>🐢 Quy Lão</h3>';
  if(cooling()){const s=Math.ceil((D.cool-Date.now())/1000);h+='<p>Ngọc rồng đang ẩn mình. Hãy quay lại sau '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'.</p>'}
  else if(D.q){const p=Math.min(qProg(),qGoal());h+='<p><b>Nhiệm vụ Ngọc 5★:</b> '+(D.q.t==='bean'?'Thu thập 10 Đậu Thần':'Hạ 15 quái')+' ('+p+'/'+qGoal()+')</p>'+(p>=qGoal()?'<button data-act="claim" class="dgo">🎁 Nhận Ngọc 5★</button>':'')+'<button data-act="cancel">Hủy nhiệm vụ</button>'}
  else h+='<p>Muốn có <b>Ngọc Rồng 5★</b>? Hãy hoàn thành một thử thách:</p><button data-act="q" data-v="bean">🫘 Thu thập 10 Đậu Thần</button><button data-act="q" data-v="kill">⚔️ Hạ 15 quái</button>';
  h+='<h4>🔁 Đổi ngọc trùng</h4>';let any=false;
  for(let s=7;s>=2;s--)if(D.b[s-1]>=3){any=true;h+='<button data-act="merge" data-v="'+s+'">3 viên '+s+'★ → 1 viên '+(s-1)+'★ <small>(đang có '+D.b[s-1]+')</small></button>'}
  if(!any)h+='<p class="dim">Cần 3 viên ngọc cùng sao để ghép thành 1 viên sao liền kề cao hơn.</p>';
  return h+'<button data-act="close" class="dno">Đóng</button>'}
function openRoshi(){showModal(roshiHtml(),(a,v)=>{
  if(a==='close'){closeModal();return}
  if(a==='q'){D.q={t:v,n:0,base:totalKills};save();noteMsg('📜 Nhận nhiệm vụ Ngọc 5★ từ Quy Lão!')}
  else if(a==='cancel'){D.q=null;save()}
  else if(a==='claim'&&D.q&&qProg()>=qGoal()){D.q=null;save();closeModal();giveBall(5,'Quy Lão tặng bạn Ngọc Rồng 5 sao!');return}
  else if(a==='merge'){const s=+v;if(D.b[s-1]>=3){D.b[s-1]-=3;D.b[s-2]++;save();renderBar();tone(700,.15,'triangle',.05,300);addFloat(player.x,-225,'Ghép được ngọc '+(s-1)+'★','#ffc34a')}}
  modal.querySelector('.dcard').innerHTML=roshiHtml()})}
const rm=talkToRoshi;talkToRoshi=function(){if(questStage<1){rm();return}tone(520,.08,'sine',.05,120);openRoshi()};

/* ---------- Triệu hồi Rồng Thần ---------- */
let sum=null;
callBtn.addEventListener('click',startSummon);
function startSummon(){window.summonFx&&summonFx();
  if(sum||panelOpen||cooling()||!hasAll())return;
  panelOpen=true;resetStick();
  const cv=document.createElement('canvas');cv.width=960;cv.height=540;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:40;border-radius:16px;touch-action:none';stage.appendChild(cv);
  sum={cv,g:cv.getContext('2d'),t0:performance.now(),flash:0,modal:false,out:0,px:Math.max(40,Math.min(920,player.x-cam)),py:433+player.y-90};
  tone(90,.9,'sawtooth',.05,-30);requestAnimationFrame(sumLoop)}
const ease=k=>k<0?0:k>1?1:1-Math.pow(1-k,3);
function sumLoop(now){
  if(!sum)return;const S=sum,g=S.g,t=(now-S.t0)/1000;
  g.clearRect(0,0,960,540);
  g.fillStyle='rgba(5,10,20,'+(.85*Math.min(1,t/1.2))+')';g.fillRect(0,0,960,540);
  if(t>.4&&!S.out&&Math.random()<.03){S.flash=.55;tone(70,.25,'sawtooth',.04,-20)}
  if(!S.shot&&t>3.3){S.shot=true;S.flash=1;tone(150,.7,'sawtooth',.06,400)}
  /* 7 viên ngọc bay ra thành vòng tròn */
  const pe=ease((t-.9)/1.8),fadeB=1-ease((t-3.3)/.9);
  if(t>.9&&fadeB>0){
    const rr=150*(.35+.65*fadeB),cx=480,cy=280;
    const gl=g.createRadialGradient(cx,cy,10,cx,cy,rr+90);gl.addColorStop(0,'rgba(255,200,80,'+(.35*pe*fadeB)+')');gl.addColorStop(1,'rgba(255,150,0,0)');g.fillStyle=gl;g.fillRect(cx-rr-100,cy-rr-100,2*rr+200,2*rr+200);
    for(let k=0;k<7;k++){const ang=k*Math.PI*2/7-Math.PI/2+t*.55,tx=cx+Math.cos(ang)*rr,ty=cy+Math.sin(ang)*rr,x=S.px+(tx-S.px)*pe,y=S.py+(ty-S.py)*pe,sz=48;
      g.save();g.globalAlpha=fadeB;g.shadowColor='#ffb000';g.shadowBlur=22;g.drawImage(atl,k*BS,0,BS,BS,x-sz/2,y-sz/2,sz,sz);g.restore()}}
  /* Rồng Thần */
  const sa=ease((t-3.3)/1.5);
  if(sa>0){g.save();g.globalAlpha=sa;g.translate(0,(1-sa)*90);
    const im=window.shenronImg;
    if(im&&im.complete&&im.naturalWidth){const h=500,w=im.naturalWidth/im.naturalHeight*h;g.drawImage(im,480-w/2,20,w,h)}else drawShenron(g,t);
    g.restore()}
  if(S.flash>.01){g.fillStyle='rgba(255,255,255,'+Math.min(1,S.flash)+')';g.fillRect(0,0,960,540);if(S.flash>.3){g.strokeStyle='rgba(220,235,255,.9)';g.lineWidth=3;g.beginPath();let x=200+Math.random()*560,y=0;g.moveTo(x,y);while(y<330){x+=(Math.random()-.5)*70;y+=40+Math.random()*30;g.lineTo(x,y)}g.stroke()}S.flash*=.86}
  if(t>5&&!S.modal){S.modal=true;showWish()}
  if(S.out){const k=(now-S.out)/900;S.cv.style.opacity=Math.max(0,1-k);if(k>=1){S.cv.remove();sum=null;panelOpen=false;return}}
  requestAnimationFrame(sumLoop)}
function drawShenron(g,t){
  const N=70,P=[];
  for(let i=0;i<=N;i++){const u=i/N;P.push([480+Math.sin(u*7+t*1.2)*(200*(1-u*.6)),575-u*410])}
  const wd=u=>12+u*34;
  /* thân */
  for(const [col,add,off] of [['#0b3d1b',7,0],['#2fae4a',0,0],['#8be08f',-26,-.28]]){
    g.strokeStyle=col;g.lineCap='round';
    for(let i=0;i<N;i++){const u=i/N,w=Math.max(3,wd(u)+add);g.lineWidth=w;g.beginPath();g.moveTo(P[i][0]+(off?-w*.3:0),P[i][1]+(off?-w*.15:0));g.lineTo(P[i+1][0]+(off?-w*.3:0),P[i+1][1]+(off?-w*.15:0));g.stroke()}}
  /* gai lưng + vảy bụng */
  for(let i=4;i<N;i+=3){const u=i/N,[x,y]=P[i],w=wd(u);g.fillStyle='#c9332b';g.beginPath();g.moveTo(x-w*.35,y);g.lineTo(x-w*.1,y-w*.6);g.lineTo(x+w*.15,y);g.fill();
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;g.beginPath();g.arc(x,y,w*.35,0.2,2.9);g.stroke()}
  /* đầu */
  const hx=P[N][0],hy=P[N][1]-26,s=1.25;
  g.save();g.translate(hx,hy);g.scale(s,s);
  g.fillStyle='#e8d6a0';for(const sx of [-1,1]){g.beginPath();g.moveTo(sx*34,-44);g.quadraticCurveTo(sx*80,-110,sx*58,-170);g.quadraticCurveTo(sx*48,-110,sx*22,-52);g.fill()}
  g.fillStyle='#2fae4a';g.strokeStyle='#0b3d1b';g.lineWidth=5;
  for(const sx of [-1,1]){g.beginPath();g.moveTo(sx*52,-10);g.lineTo(sx*104,-40);g.lineTo(sx*96,0);g.lineTo(sx*108,30);g.lineTo(sx*54,20);g.closePath();g.fill();g.stroke();g.fillStyle='#d9452f';g.beginPath();g.moveTo(sx*58,-4);g.lineTo(sx*92,-26);g.lineTo(sx*88,4);g.lineTo(sx*58,14);g.fill();g.fillStyle='#2fae4a'}
  g.beginPath();g.ellipse(0,0,66,56,0,0,7);g.fill();g.stroke();
  g.fillStyle='#8be08f';g.beginPath();g.ellipse(0,36,50,34,0,0,7);g.fill();g.stroke();
  g.fillStyle='#0b3d1b';for(const sx of [-1,1]){g.beginPath();g.ellipse(sx*16,32,5,7,0,0,7);g.fill()}
  g.strokeStyle='#0b3d1b';g.lineWidth=4;g.beginPath();g.moveTo(-36,56);g.quadraticCurveTo(0,74,36,56);g.stroke();
  g.fillStyle='#fff';for(const sx of [-1,1]){g.beginPath();g.moveTo(sx*18,60);g.lineTo(sx*24,74);g.lineTo(sx*28,58);g.fill()}
  for(const sx of [-1,1]){g.shadowColor='#ff2a2a';g.shadowBlur=16;g.fillStyle='#ff3030';g.beginPath();g.ellipse(sx*28,-12,15,11,sx*-.35,0,7);g.fill();g.shadowBlur=0;g.fillStyle='#220';g.beginPath();g.ellipse(sx*28,-12,3.5,9,sx*-.35,0,7);g.fill()}
  g.strokeStyle='#e8d6a0';g.lineWidth=4;g.lineCap='round';
  for(const sx of [-1,1])for(const k of [0,1]){g.beginPath();g.moveTo(sx*40,40+k*10);g.bezierCurveTo(sx*110,60+k*30+Math.sin(t*2)*8,sx*140,10+k*60,sx*190,50+k*50+Math.sin(t*2+k)*10);g.stroke()}
  g.restore()}
function showWish(){
  closeModal();panelOpen=true;
  modal=document.createElement('div');modal.className='dmodal wish';
  modal.innerHTML='<div class="dcard"><h3>🐉 "Hãy nói điều ước của ngươi!"</h3><p class="dim">Chọn 1 trong 4 điều ước (dùng hết 7 viên ngọc)</p>'
   +'<button data-act="pow"><b>💪 Sức Mạnh Vô Song</b><small>+20% sát thương, +500 HP tối đa, +300 Mana tối đa (vĩnh viễn)</small></button>'
   +'<button data-act="skill"><b>🔥 Lĩnh Ngộ Tuyệt Kỹ</b><small>Tăng cấp cả 4 chiêu: bán kính &amp; sát thương lớn hơn, -20% mana mỗi chiêu</small></button>'
   +'<button data-act="bean"><b>🌱 Mưa Đậu Thần</b><small>+10 Đậu Thần hồi tối đa (100%) và Cây Đậu Thần +2 cấp</small></button>'
   +'<button data-act="ss"'+(D.w.ss?' disabled':'')+'><b>⚡ Hóa Thân Super Saiyan</b><small>'+(D.w.ss?'Bạn đã sở hữu rồi':'Mở nút biến hình: hào quang vàng, +35% tốc độ chạy &amp; bay')+'</small></button></div>';
  modal.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||!sum||sum.out)return;applyWish(b.dataset.act)});
  document.body.appendChild(modal)}
function applyWish(k){
  if(k==='pow'){D.w.pow++;recalc();hp=maxHp;mana=maxMana}
  else if(k==='skill'){D.w.skill++;window.skillLv=D.w.skill}
  else if(k==='bean'){if(window.TreeAPI){TreeAPI.levelUp(2);TreeAPI.addStock(10,10)}}
  else if(k==='ss'){D.w.ss=true;D.ssOn=true;recalc()}
  D.b=D.b.map(n=>Math.max(0,n-1));D.wished=true;D.cool=Date.now()+CD_MS;D.h4.taken=true;drops=[];save();renderBar();
  closeModal();panelOpen=true;       // giữ game dừng cho tới khi cảnh ước kết thúc
  sum.out=performance.now();sum.flash=1;tone(660,.3,'sine',.06,600);setTimeout(()=>tone(990,.4,'sine',.06,600),200);
  setTimeout(()=>noteMsg('🐉 Điều ước đã thành! Ngọc rồng sẽ tái xuất sau 5 phút.'),1000)}

/* ---------- khởi động ---------- */
load();
if(D.cool&&Date.now()>=D.cool){D.cool=0;D.h4={i:Math.floor(Math.random()*4),taken:false}}
window.skillLv=D.w.skill;
const rc=recalc;recalc=function(){rc();maxHp+=500*D.w.pow;maxMana+=300*D.w.pow;atkBonus+=20*D.w.pow;if(D.ssOn)spdPct+=35;hp=Math.min(hp,maxHp);mana=Math.min(mana,maxMana)};
recalc();hp=maxHp;mana=maxMana;
renderBar();
})();

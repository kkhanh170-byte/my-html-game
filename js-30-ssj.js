/* ===== BIẾN HÌNH SIÊU XAYDA (5 cấp) ===== */
(function(){
const L=[null,
 {n:'SSJ1',dm:2,need:10,spd:40,crit:0,c:'#ffd93b'},
 {n:'SSJ2',dm:4,need:20,spd:55,crit:15,c:'#ffe45c'},
 {n:'SSJ3',dm:8,need:40,spd:75,crit:25,c:'#ffc400'},
 {n:'SSJ4',dm:16,need:80,spd:90,crit:25,regen:15,c:'#ff4a1f'},
 {n:'Blue',dm:32,need:160,spd:120,crit:40,c:'#27c4ff'}];
const MAXR=160,DUR=90;
const KEY='lq_ssj';let S={u:0,sel:0,r:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{S.r=Math.floor(rage);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const addR=n=>{rage=Math.min(MAXR,rage+n);if(Math.floor(rage)!==S.r)save()};
let rage=Math.max(0,Math.min(MAXR,+S.r||0)),on=0,end=0,orig=null,spr=[],lastHp=null,lastKill=null;
window.ssjRage=n=>addR(n);
window.ssjUnlock=n=>{if(n>S.u){S.u=n;S.sel=n;save();noteMsg('⚡ Mở khóa '+L[n].n+'!')}};

/* atlas cắt sẵn: 5 hàng (cấp) x 21 khung: đứng 0-1, chạy 2-5, nhảy 6-9, đòn 10-13, gồng 14-17, bay 18, kame 19, trúng đòn 20 */
const im=new Image(),flat=[null],W=320,H=190;
function get(r){
 if(!spr[r]){spr[r]=[];for(let i=0;i<21;i++){const c=document.createElement('canvas');c.width=W;c.height=H;
  c.getContext('2d').drawImage(im,i*W,(r-1)*H,W,H,0,0,W,H);const o=bake(c,1.15,W/2,H-10);o.vt=14;spr[r].push(o);flat.push(o)}}
 return spr[r]}
im.onload=()=>{const a=get(1);flat.splice(1,0,...[0,18,13,17,19,20].map(i=>a[i]));window.ssjSpr=flat};
im.src='ssj-atlas.webp';

/* đổi khung hình theo hành động */
/* khung đứng yên không dính viền sáng (cấp 2,3 dùng khung gồng nhỏ, cấp 4,5 dùng khung 12) */
const IDLE=[0,[0,1],[14],[14],[12],[12]];
let ph=0,hurtU=0,chU=0,combo=0,lastP=0;
function pose(){
 if(!on)return;const t=performance.now(),a=get(on),step=Math.floor(t/110)%4;
 if(hp<ph-.5)hurtU=t+350;ph=hp;
 if(player.punch>lastP)combo++;lastP=player.punch;
 let f;
 if(t<hurtU)f=20;
 else if(skillEffect)f=skillEffect.kind==='beam'?19:14+step;
 else if(player.punch>0)f=10+combo%4;
 else if(t<chU)f=14+Math.min(3,Math.floor((800-(chU-t))/200));
 else if(flyMode)f=18;
 else if(!player.ground)f=player.vy<-3?7:player.vy<3?8:9;
 else if(Math.abs(player.vx)>.5)f=2+step;
 else f=IDLE[on][Math.floor(t/350)%IDLE[on].length];
 walkSpr.fill(a[f]);poseSpr.fill(a[f]);
 requestAnimationFrame(pose)}
function start(){
 if(on||!S.u||rage<L[S.sel].need||!im.naturalWidth||!walkSpr[0])return;
 on=S.sel;rage-=L[on].need;save();let dur=DUR;try{if(localStorage.getItem('lq_ssj_break'))dur=DUR*2}catch(e){}
 end=Date.now()+dur*1000;orig=[walkSpr.slice(),poseSpr.slice()];ph=hp;chU=performance.now()+800;pose();
 recalc();noteMsg('⚡ Biến hình '+L[on].n+'!');tone(200,.6,'sawtooth',.07,600);ui()}
function stop(){
 orig[0].forEach((v,i)=>walkSpr[i]=v);orig[1].forEach((v,i)=>poseSpr[i]=v);
 on=0;recalc();hp=Math.min(hp,maxHp);ui()}

const rc=recalc;recalc=function(){rc();if(on){spdPct+=L[on].spd;critRate=Math.min(100,critRate+L[on].crit)}};
const hm=hitMobs;hitMobs=function(r,d,p,v,sk){if(!on)return hm(r,d,p,v,sk);const m=L[on].dm,k=kiAtk;kiAtk=k*m;try{return hm(r,d*m,p,v,sk)}finally{kiAtk=k}};
const us=useSkill;useSkill=function(id){const m=mana;us(id);if(mana<m){if(!on)addR(1);if(on&&skillEffect&&skillEffect.kind==='beam')skillEffect.color=L[on].c}ui()};
const ds=drawSkillEffect;drawSkillEffect=function(){
 if(!on||!skillEffect||skillEffect.kind!=='beam')return ds();
 const y=430+skillEffect.y;ctx.save();ctx.translate(0,y);ctx.scale(1,1.5);ctx.translate(0,-y);ds();ctx.restore()};

/* nút biến hình + chọn cấp */
const box=document.createElement('div');box.style.cssText='position:absolute;right:8px;top:124px;z-index:6;display:flex;flex-direction:column;gap:4px';
const mk=()=>{const b=document.createElement('button');b.style.cssText='border:2px solid #fff;border-radius:12px;padding:4px 8px;font:800 12px "Baloo 2",sans-serif;color:#3a2500;background:#ffd93b';box.appendChild(b);return b};
const go=mk(),pick=mk();document.querySelector('.stage').appendChild(box);
go.onclick=start;
pick.onclick=()=>{if(!on&&S.u){S.sel=S.sel%S.u+1;save();ui()}};
function ui(){box.style.display=S.u?'flex':'none';if(!S.u)return;
 const nd=L[S.sel].need;go.textContent=on?'⚡'+L[on].n+' x'+L[on].dm+' '+Math.max(0,Math.ceil((end-Date.now())/1000))+'s':rage>=nd?'⚡ BIẾN HÌNH':'Nộ '+Math.floor(rage)+'/'+nd;
 go.style.opacity=on||rage>=nd?1:.6;pick.textContent=L[S.sel].n+' ▾';pick.hidden=!!on||S.u<2}

/* nộ, hết giờ, hồi phục, mở khóa */
let sec=0;setInterval(()=>{
 if(!S.u&&level>=15)window.ssjUnlock(1);
 if(!S.u&&mobs.some(m=>m.T&&/Nappa/.test(m.T.name)&&m.hp<=0))window.ssjUnlock(1);
 if(!on&&lastHp!==null){if(hp<lastHp)addR(1);if(totalKills>lastKill)addR(2*(totalKills-lastKill))}
 lastHp=hp;lastKill=totalKills;
 if(on){if(Date.now()>=end)stop();else if(++sec%5===0&&L[on].regen&&hp>0){hp=Math.min(maxHp,hp+15);mana=Math.min(maxMana,mana+15)}}
 ui()},200);
})();

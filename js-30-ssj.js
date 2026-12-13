/* ===== BIẾN HÌNH SIÊU XAYDA (5 cấp) ===== */
(function(){
const L=[null,
 {n:'SSJ1',dm:2,spd:40,crit:0,c:'#ffd93b'},
 {n:'SSJ2',dm:2.8,spd:55,crit:15,c:'#ffe45c'},
 {n:'SSJ3',dm:3.8,spd:75,crit:25,c:'#ffc400'},
 {n:'SSJ4',dm:5,spd:90,crit:25,regen:15,c:'#ff4a1f'},
 {n:'Blue',dm:7,spd:120,crit:40,c:'#27c4ff'}];
const KEY='lq_ssj';let S={u:0,sel:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let rage=0,on=0,end=0,orig=null,spr=[],lastHp=null,lastKill=null;
window.ssjUnlock=n=>{if(n>S.u){S.u=n;S.sel=n;save();noteMsg('⚡ Mở khóa '+L[n].n+'!')}};

/* cắt ảnh 5 cấp x 6 dáng (đứng, bay, đá, gồng, kame, trúng đòn) + xóa nền trắng */
const im=new Image();im.onload=()=>{
 const W=im.width,H=im.height,all=document.createElement('canvas');all.width=W;all.height=H;
 const g=all.getContext('2d');g.drawImage(im,0,0);
 const d=g.getImageData(0,0,W,H),p=d.data,seen=new Uint8Array(W*H),q=[];
 const add=n=>{if(!seen[n]){seen[n]=1;const j=n*4;if(Math.min(p[j],p[j+1],p[j+2])>240){p[j+3]=0;q.push(n)}}};
 for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
 while(q.length){const n=q.pop(),x=n%W;if(x)add(n-1);if(x<W-1)add(n+1);if(n>=W)add(n-W);if(n<W*(H-1))add(n+W)}
 g.putImageData(d,0,0);
 const X=[0,182,390,585,765,978,1152],Y=[0,176,348,524,696,864],AX=[98,285,475,672,845,1065],FY=[167,339,511,686,854],s=1.15,flat=[null];
 for(let r=0;r<5;r++){spr[r+1]=AX.map((ax,i)=>{
  const c=document.createElement('canvas');c.width=X[i+1]-X[i];c.height=Y[r+1]-Y[r];
  c.getContext('2d').drawImage(all,X[i],Y[r],c.width,c.height,0,0,c.width,c.height);
  const o=bake(c,s,ax-X[i],FY[r]-Y[r]);o.vt=14*s;flat.push(o);return o})}
 window.ssjSpr=flat};im.src='ssj-poses.jpg';

/* đổi dáng theo hành động */
let ph=0,hurtU=0,chU=0;
function pose(){
 if(!on)return;const now=performance.now(),a=spr[on];
 if(hp<ph-.5)hurtU=now+350;ph=hp;
 const f=now<hurtU?5:skillEffect?(skillEffect.kind==='beam'?4:3):now<chU?3:null;
 walkSpr.forEach((_,i)=>walkSpr[i]=a[f??(i>=4?1:0)]);
 poseSpr.forEach((_,i)=>poseSpr[i]=a[f??(i===2?1:i===3?2:0)]);
 requestAnimationFrame(pose)}
function start(){
 if(on||!S.u||rage<100||!spr[S.sel]||!walkSpr[0])return;
 on=S.sel;rage=0;let dur=30;try{if(localStorage.getItem('lq_ssj_break'))dur=60}catch(e){}
 end=Date.now()+dur*1000;orig=[walkSpr.slice(),poseSpr.slice()];ph=hp;chU=performance.now()+800;pose();
 recalc();noteMsg('⚡ Biến hình '+L[on].n+'!');tone(200,.6,'sawtooth',.07,600);ui()}
function stop(){
 orig[0].forEach((v,i)=>walkSpr[i]=v);orig[1].forEach((v,i)=>poseSpr[i]=v);
 on=0;recalc();hp=Math.min(hp,maxHp);ui()}

const rc=recalc;recalc=function(){rc();if(on){spdPct+=L[on].spd;critRate=Math.min(100,critRate+L[on].crit)}};
const hm=hitMobs;hitMobs=function(r,d,p,v,sk){return hm(r,on&&sk?d*L[on].dm:d,p,v,sk)};
const us=useSkill;useSkill=function(id){const m=mana;us(id);if(mana<m){if(!on)rage=Math.min(100,rage+5);if(on&&skillEffect&&skillEffect.kind==='beam')skillEffect.color=L[on].c}ui()};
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
 go.textContent=on?'⚡'+L[on].n+' '+Math.max(0,Math.ceil((end-Date.now())/1000))+'s':rage>=100?'⚡ BIẾN HÌNH':'Nộ '+Math.floor(rage)+'%';
 go.style.opacity=on||rage>=100?1:.6;pick.textContent=L[S.sel].n+' ▾';pick.hidden=!!on||S.u<2}

/* nộ, hết giờ, hồi phục, mở khóa */
let sec=0;setInterval(()=>{
 if(!S.u&&level>=15)window.ssjUnlock(1);
 if(!S.u&&mobs.some(m=>m.T&&/Nappa/.test(m.T.name)&&m.hp<=0))window.ssjUnlock(1);
 if(!on&&lastHp!==null){if(hp<lastHp)rage=Math.min(100,rage+6);if(totalKills>lastKill)rage=Math.min(100,rage+8*(totalKills-lastKill))}
 lastHp=hp;lastKill=totalKills;
 if(on){if(Date.now()>=end)stop();else if(++sec%5===0&&L[on].regen&&hp>0){hp=Math.min(maxHp,hp+15);mana=Math.min(maxMana,mana+15)}}
 ui()},200);
})();

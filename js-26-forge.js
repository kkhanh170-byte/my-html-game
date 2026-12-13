/* ===== Thợ Rèn: kho trang bị riêng, nâng cấp, nâng sao, phân giải nhanh ===== */
(function(){
const KEY='lq_forge_v1',X=720,MAXLV=20,MAXSTAR=5;
let F={items:[],shards:0,id:1};
try{Object.assign(F,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const SL=['armor','pants','gloves','boots','ring'],EM={armor:'👕',pants:'👖',gloves:'🧤',boots:'👢',ring:'💍'};
if(!F.sh){const n=Math.ceil((F.shards||0)/5);F.sh={};SL.forEach(t=>F.sh[t]=n);F.shards=0}
const slotOf=o=>ITEMS[o.k].slot;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(F))}catch(e){}saveGame()};
const gear=k=>ITEMS[k]&&ITEMS[k].slot;
const make=k=>{const o={id:F.id++,k,lv:0,star:0,lock:false,on:false};F.items.push(o);return o};

/* đồng bộ đồ đang mặc + chuyển trang bị trong túi sang kho */
function sync(){
  let ch=false;
  for(const o of F.items)if(o.on&&equip[ITEMS[o.k].slot]!==o.k){o.on=false;ch=true;
    const i=bag.findIndex(b=>b.k===o.k);if(i>=0&&--bag[i].n<1)bag.splice(i,1)}   // tháo ra: món đó đã có trong kho
  for(let i=bag.length-1;i>=0;i--)if(gear(bag[i].k)){for(let n=0;n<bag[i].n;n++)make(bag[i].k);bag.splice(i,1);ch=true}
  for(const s in SLOT_NAME){const k=equip[s];if(!k||F.items.some(o=>o.on&&o.k===k))continue;(F.items.find(o=>o.k===k&&!o.on)||make(k)).on=true;ch=true}
  if(ch){selIdx=-1;save()}
  return ch;
}
const add=addItem;
addItem=function(k){if(!gear(k))return add(k);make(k).nw=true;save();noteMsg('⚒️ Trang bị đã gửi về kho Thợ Rèn');return true};

/* chỉ số cộng thêm từ cấp và sao của đồ đang mặc */
const rc=recalc;
recalc=function(){rc();for(const o of F.items)if(o.on){const t=ITEMS[o.k].tier;atkBonus+=t*(o.lv*.4+o.star*3);maxHp+=t*o.lv*2+o.star*20;defv+=o.star}};

const tier=o=>ITEMS[o.k].tier;
const lvCost=o=>({s:tier(o)*2+o.lv,g:20*tier(o)*(o.lv+1)});
const starCost=o=>15*tier(o)*(o.star+1);
const dupe=o=>F.items.find(d=>d!==o&&d.k===o.k&&!d.on&&!d.lock&&!d.lv&&!d.star);
function yieldOf(o){let used=0;for(let l=0;l<o.lv;l++)used+=tier(o)*2+l;for(let s=0;s<o.star;s++)used+=15*tier(o)*(s+1);return tier(o)*tier(o)*5+Math.floor(used*.8)}

/* ---- chỉ số dễ đọc ---- */
const KEYS=[['atkp','Công',1],['atk','Sức chưởng',0],['hp','HP',0],['def','Giáp',0],['ki','KI',0],['regen','Hồi KI/s',0],['spd','Tốc chạy',1],['crit','Chí mạng',1],['cdmg','ST chí mạng',1]];
function sOf(o){const q=ITEMS[o.k].st||{},t=tier(o);return {atk:q.atk||0,def:(q.def||0)+o.star,hp:(q.hp||0)+t*o.lv*2+o.star*20,ki:q.ki||0,regen:q.regen||0,spd:q.spd||0,crit:q.crit||0,cdmg:q.cdmg||0,atkp:Math.round(t*(o.lv*.4+o.star*3)*10)/10}}
const fmtS=s=>KEYS.filter(([k])=>s[k]).map(([k,n,p])=>'+'+s[k]+(p?'% ':' ')+n).join(' · ');
const fmtD=d=>KEYS.filter(([k])=>d[k]).map(([k,n,p])=>'<span class="'+(d[k]>0?'ok':'bad')+'">'+(d[k]>0?'▲ +':'▼ ')+d[k]+(p?'% ':' ')+n+'</span>').join(' · ');
/* mặc nhanh: mỗi ô chọn món Bậc cao nhất, rồi nhiều sao, rồi Lv cao */
function wearBest(){
  sync();let n=0;
  for(const t of SL){
    const list=F.items.filter(o=>slotOf(o)===t).sort(best),b=list[0],w=list.find(o=>o.on);
    if(!b||(w&&best(b,w)>=0))continue;
    for(const i of list)i.on=false;b.on=true;equip[t]=b.k;n++}
  recalc();hp=Math.min(hp,maxHp);save();paint();
  noteMsg(n?'⚡ Đã mặc '+n+' món xịn nhất':'Bạn đang mặc bộ xịn nhất rồi');if(n)tone(760,.2,'triangle',.06,400);
  return n}
window.forgeWearBest=wearBest;
/* ---- giao diện dạng ô lưới ---- */
const COL=['#888','#59b84a','#3d8bff','#a45cff','#ff5a3a'];
const st=document.createElement('style');
st.textContent='#pBody [data-x=scrap]{display:none}#forge{position:fixed;inset:0;z-index:60;background:#132025;color:#fff;overflow-y:auto;padding:calc(10px + env(safe-area-inset-top)) 10px 300px;font:700 12px "Baloo 2",sans-serif}#forge button{font:800 11px "Baloo 2",sans-serif;border:0;border-radius:8px;padding:5px 9px;margin:2px;background:#f6efd9;color:#3a2a08}#forge button.on{background:#ffb22e}#forge h4{margin:10px 0 4px;color:#ffd45a}#forge .gd{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#forge .c{position:relative;aspect-ratio:1;border:2px solid #444;border-radius:10px;background:#1f3238;display:flex;align-items:center;justify-content:center;font-size:24px}#forge .c img{width:74%;height:74%}#forge .c b,#forge .c i,#forge .c u{position:absolute;font:800 9px "Baloo 2",sans-serif;text-decoration:none;background:#000b;border-radius:4px;padding:0 3px}#forge .c b{left:1px;bottom:1px;color:#ffd45a}#forge .c i{right:1px;top:1px;font-style:normal}#forge .c u{left:1px;top:1px}#forge .c.sel{box-shadow:0 0 0 3px #fff}#forge .c.no{opacity:.35}#forge .mn{text-align:center;background:#1f3238;border-radius:10px;padding:4px 0;font-size:20px}#forge .mn span{font-size:12px;vertical-align:super}#forge .dt{position:fixed;left:0;right:0;bottom:0;background:#0c1518;border-top:2px solid #e3b95c;padding:8px 10px calc(10px + env(safe-area-inset-bottom));max-width:600px;margin:auto;font-weight:700;line-height:1.35}#forge .ln{margin:2px 0;font-size:12px;color:#d6e3e6}#forge .ln small{display:block;font-size:11px;color:#9fb4ba}#forge .ok{color:#8fffa0}#forge .bad{color:#ff9a9a}#forge button.dis{opacity:.5}#forge .hint{font-size:11px;color:#9fb4ba;margin:2px 0 4px}#forge .row{display:flex;flex-wrap:wrap;align-items:flex-start;gap:2px}#forge .row>div{flex:1 1 150px}';
document.head.appendChild(st);
const box=document.createElement('div');box.id='forge';box.hidden=true;document.body.appendChild(box);
const sel=new Set();let armed=false,multi=false,cur=0;
const best=(a,b)=>tier(b)-tier(a)||b.star-a.star||b.lv-a.lv;
const cell=(o,empty)=>o?'<div class="c'+(multi?(sel.has(o.id)?' sel':o.on||o.lock?' no':''):cur===o.id?' sel':'')+'" style="border-color:'+COL[tier(o)]+'" data-a="pick" data-v="'+o.id+'">'+itemIcon(o.k)+'<b>Lv'+o.lv+(o.star?' ★'+o.star:'')+'</b>'+(o.lock?'<i>🔒</i>':o.nw?'<i>NEW</i>':'')+(o.on?'<u>E</u>':'')+'</div>':'<div class="c" style="opacity:.4">'+empty+'</div>';
function gainOf(){const g={};for(const o of F.items)if(sel.has(o.id))g[slotOf(o)]=(g[slotOf(o)]||0)+yieldOf(o);return g}
function detail(){
  if(multi){const g=gainOf();return '<div class="hint">♻️ Chạm các món muốn bỏ (món đang mặc/đã khóa không chọn được). Phân giải sẽ cho lại mảnh ghép 🧩 đúng loại để nâng cấp.</div>Chọn nhanh cả Bậc: '+[1,2,3,4].map(t=>'<button data-a="tier" data-v="'+t+'">Bậc '+t+'</button>').join('')+'<div>Nhận: '+(SL.filter(t=>g[t]).map(t=>'🧩'+EM[t]+' '+g[t]).join('  ')||'—')+'</div><button data-a="scrap" class="'+(armed?'on':'')+'">'+(armed?'Chạm lần nữa để xác nhận':'Phân giải '+sel.size+' món')+'</button><button data-a="multi">Xong</button>'}
  const o=F.items.find(i=>i.id===cur);
  if(!o)return 'Chạm một món để xem chỉ số và nâng cấp.<br><button data-a="best">⚡ Mặc nhanh đồ xịn nhất</button><button data-a="multi">♻️ Phân giải đồ thừa</button>';
  const c=lvCost(o),it=ITEMS[o.k],t=slotOf(o),m='🧩'+EM[t],T=tier(o),have=F.sh[t],d=dupe(o);
  const S=sOf(o),W=F.items.find(i=>i.on&&i!==o&&slotOf(i)===t);
  let cmp;
  if(o.on)cmp='<span class="ok">✔ Đang mặc món này</span>';
  else if(!W)cmp='Ô '+SLOT_NAME[t]+' đang trống → mặc vào được: '+(fmtS(S)||'—');
  else{const df={},SW=sOf(W);for(const [k] of KEYS)df[k]=Math.round((S[k]-SW[k])*10)/10;cmp='So với đồ đang mặc: '+(fmtD(df)||'<span>ngang nhau</span>')}
  const needL=have<c.s||gold<c.g,needS=!d||have<starCost(o);
  return '<div style="color:'+COL[it.tier]+';font-size:13px">'+(it.n||SLOT_NAME[t])+' · Bậc '+it.tier+'</div>'
   +'<div class="ln">Cấp <b>Lv'+o.lv+'/'+MAXLV+'</b> · Sao <b>'+o.star+'/'+MAXSTAR+'</b> '+'★'.repeat(o.star)+'☆'.repeat(MAXSTAR-o.star)+'</div>'
   +'<div class="ln">📊 Chỉ số món này: <b>'+(fmtS(S)||'—')+'</b></div>'
   +'<div class="ln">'+cmp+'</div>'
   +'<div class="row"><div><button data-a="wear" class="'+(o.on?'on':'')+'">'+(o.on?'Tháo ra':'Mặc')+'</button><button data-a="best">⚡ Mặc nhanh đồ xịn nhất</button></div></div>'
   +'<div class="row">'
   +(o.lv<MAXLV?'<div><button data-a="lv" class="'+(needL?'dis':'')+'">⬆️ Nâng Lv '+o.lv+' → '+(o.lv+1)+'</button><div class="ln"><small>Cần '+c.s+m+' <span class="'+(have>=c.s?'ok':'bad')+'">(có '+have+')</span> + '+c.g+'🪙 <span class="'+(gold>=c.g?'ok':'bad')+'">(có '+gold+')</span><br>Được thêm: +'+(Math.round(T*.4*10)/10)+'% Công, +'+(T*2)+' HP</small></div></div>':'<div class="ln">✅ Đã đạt Lv tối đa</div>')
   +(o.star<MAXSTAR?'<div><button data-a="star" class="'+(needS?'dis':'')+'">⭐ Nâng sao '+o.star+' → '+(o.star+1)+'</button><div class="ln"><small>Cần '+starCost(o)+m+' <span class="'+(have>=starCost(o)?'ok':'bad')+'">(có '+have+')</span> + 1 món '+SLOT_NAME[t]+' cùng tên, chưa nâng, không khóa <span class="'+(d?'ok':'bad')+'">('+(d?'có':'chưa có')+')</span><br>Được thêm: +'+(T*3)+'% Công, +20 HP, +1 Giáp</small></div></div>':'<div class="ln">✅ Đã đủ 5 sao</div>')
   +'</div>'
   +'<button data-a="lock">'+(o.lock?'🔓 Mở khóa':'🔒 Khóa (tránh phân giải nhầm)')+'</button><button data-a="multi">♻️ Phân giải đồ thừa</button>';
}
function render(){
  const list=F.items.slice().sort(best);
  box.innerHTML='<div>⚒️ <b>Thợ Rèn</b> · 🪙 '+gold+' <button data-a="close" style="float:right">✕ Đóng</button></div>'
   +'<h4>Mảnh ghép</h4><div class="hint">🧩 Dùng để nâng Lv / nâng sao. Mỗi ô đồ có loại mảnh riêng. Muốn thêm mảnh: phân giải đồ thừa.</div><div class="gd">'+SL.map(t=>'<div class="mn">🧩'+EM[t]+'<span> '+F.sh[t]+'</span></div>').join('')+'</div>'
   +'<h4>Đang mặc <button data-a="best" style="float:right">⚡ Mặc nhanh đồ xịn nhất</button></h4><div class="gd">'+SL.map(t=>cell(list.find(o=>o.on&&slotOf(o)===t),EM[t])).join('')+'</div>'
   +SL.map(t=>{const l=list.filter(o=>!o.on&&slotOf(o)===t);return l.length?'<h4>'+EM[t]+' '+SLOT_NAME[t]+' ('+l.length+')</h4><div class="gd">'+l.map(o=>cell(o)).join('')+'</div>':''}).join('')
   +'<div class="dt">'+detail()+'</div>';
}
box.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,v=+b.dataset.v,y=box.scrollTop,o=F.items.find(i=>i.id===cur);
  if(a!=='scrap')armed=false;
  if(a==='close'){box.hidden=true;F.items.forEach(i=>i.nw=false);save();return}
  if(a==='multi'){multi=!multi;sel.clear()}
  if(a==='pick'){const p=F.items.find(i=>i.id===v);if(!multi){cur=v;p.nw=false}else if(!p.on&&!p.lock){sel.has(v)?sel.delete(v):sel.add(v)}}
  if(a==='tier'){for(const i of F.items)if(tier(i)===v&&!i.on&&!i.lock)sel.add(i.id)}
  if(a==='scrap'&&sel.size){if(!armed)armed=true;else{for(const i of F.items.slice())if(sel.has(i.id)&&!i.on&&!i.lock){F.sh[slotOf(i)]+=yieldOf(i);F.items.splice(F.items.indexOf(i),1)}sel.clear();armed=false;cur=0;tone(300,.2,'square',.04,-150)}}
  if(a==='best')wearBest();
  if(o&&a==='lock')o.lock=!o.lock;
  if(o&&a==='wear'){const s=slotOf(o);if(o.on){o.on=false;equip[s]=null}else{for(const i of F.items)if(i.on&&slotOf(i)===s)i.on=false;o.on=true;equip[s]=o.k}}
  if(o&&a==='lv'){const c=lvCost(o),t=slotOf(o);if(F.sh[t]<c.s||gold<c.g)noteMsg('Chưa đủ mảnh '+SLOT_NAME[t]+' hoặc vàng.');else{F.sh[t]-=c.s;gold-=c.g;o.lv++;tone(660,.15,'triangle',.06,300)}}
  if(o&&a==='star'){const d=dupe(o),c=starCost(o),t=slotOf(o);if(!d||F.sh[t]<c)noteMsg(d?'Chưa đủ mảnh.':'Cần thêm 1 món cùng loại chưa nâng, không khóa.');else{F.sh[t]-=c;F.items.splice(F.items.indexOf(d),1);o.star++;tone(880,.3,'triangle',.07,500)}}
  recalc();hp=Math.min(hp,maxHp);save();paint();render();box.scrollTop=y;
});

/* ---- đổi màu quần áo nhân vật theo bậc trang bị ---- */
const HUE=[null,110,215,280,48];let painted='';
function paint(){
  if(typeof walkSpr==='undefined'||!walkSpr[0])return;
  const h=s=>equip[s]?HUE[ITEMS[equip[s]].tier]:null,c={a:h('armor'),p:h('pants'),g:h('gloves'),b:h('boots')},key=JSON.stringify(c);
  const all=[...Object.values(walkSpr),...Object.values(poseSpr)].filter(s=>s&&s.cv&&!(window.ssjSpr||[]).includes(s));
  if(!all.length||(key===painted&&all[0].tint===key))return;painted=key;
  for(const s of all){
    s.orig=s.orig||s.cv;s.tint=key;
    const cv=document.createElement('canvas');cv.width=s.orig.width;cv.height=s.orig.height;const g=cv.getContext('2d');g.drawImage(s.orig,0,0);
    const im=g.getImageData(0,0,cv.width,cv.height),d=im.data;
    for(let i=0;i<d.length;i+=4){
      const r=d[i],gr=d[i+1],bl=d[i+2],mx=Math.max(r,gr,bl),mn=Math.min(r,gr,bl),C=mx-mn;if(!d[i+3]||C<30)continue;
      let H=mx===r?((gr-bl)/C+6)%6:mx===gr?(bl-r)/C+2:(r-gr)/C+4;H*=60;
      const S=C/mx,y=(i/4/cv.width|0)/cv.height;
      const to=(H>8&&H<42&&S>.72)?(y<.7?c.a:c.p):(H>190&&H<255&&S>.35)?(y<.75?c.g:c.b):null;
      if(to==null)continue;
      const f=n=>{const k=(n+to/60)%6;return mx-C*Math.max(0,Math.min(k,4-k,1))};
      d[i]=f(5);d[i+1]=f(3);d[i+2]=f(1);
    }
    g.putImageData(im,0,0);s.cv=cv;
  }
}
const rp=renderPanel;
renderPanel=function(){rp();const el=document.querySelector('#pBody .hero');if(el&&walkSpr[0])el.style.backgroundImage='url('+walkSpr[0].cv.toDataURL()+')';
  if(tab==='equip'){const h=document.querySelector('#pBody .idet');if(h)h.insertAdjacentHTML('beforebegin','<div style="margin:8px 0;text-align:center"><button class="btn" data-fbest="1">⚡ Mặc nhanh đồ xịn nhất</button></div>')}};
document.getElementById('pBody').addEventListener('click',e=>{if(e.target.closest('[data-fbest]')){wearBest();renderPanel()}});

/* ---- NPC trong làng, sau cây đậu thần ---- */
const btn=document.createElement('button');btn.textContent='⚒️ Gặp Thợ Rèn';btn.hidden=true;
btn.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:5%;z-index:22;border:2px solid #7a4b12;border-radius:12px;padding:5px 14px;font:800 13px "Baloo 2",sans-serif;background:#ffd45a;color:#3a2a08';
document.querySelector('.stage').appendChild(btn);
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});
btn.addEventListener('click',()=>{sync();stickX=stickY=0;sel.clear();armed=false;multi=false;cur=0;box.hidden=false;render()});
const fr=frame;
frame=function(now){fr(now);
  const near=mapId==='village'&&Math.abs(player.x-X)<130;btn.hidden=!near;
  if(mapId!=='village')return;const x=X-cam;if(x<-80||x>ctx.canvas.width+80)return;
  ctx.save();ctx.textAlign='center';
  const R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,b,w,h)},O=(a,b,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+a,b,r,0,6.283);ctx.fill()};
  const sw=Math.sin(performance.now()/220);
  R(-18,398,13,30,'#3b4a63');R(4,398,13,30,'#3b4a63');R(-22,426,19,8,'#2a1a10');R(3,426,19,8,'#2a1a10');
  R(-22,354,44,48,'#a8553a');R(-15,364,30,44,'#6b4a2a');R(-22,394,44,6,'#3a2a14');
  R(-32,358,11,30,'#e0a878');O(-26,390,7,'#e0a878');
  O(0,338,18,'#e8b48a');O(0,349,13,'#8a8a92');R(-18,322,36,9,'#b5382e');O(-7,337,2.5,'#222');O(7,337,2.5,'#222');
  ctx.save();ctx.translate(x+22,362);ctx.rotate(-.5+sw*.45);ctx.fillStyle='#e0a878';ctx.fillRect(-4,-4,28,11);ctx.fillStyle='#7a5230';ctx.fillRect(22,-22,6,30);ctx.fillStyle='#8d979d';ctx.fillRect(13,-32,24,13);ctx.restore();
  R(30,406,40,9,'#555c63');R(40,415,20,12,'#444a50');R(32,427,36,7,'#333940');
  ctx.font='800 13px "Baloo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#3a2a08';ctx.strokeText('Thợ Rèn',x,310);ctx.fillStyle='#ffd45a';ctx.fillText('Thợ Rèn',x,310);ctx.restore()};
setInterval(()=>{if(box.hidden&&sync()){recalc();save()}paint()},600);
sync();recalc();
})();

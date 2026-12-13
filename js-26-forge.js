/* ===== Thợ Rèn: kho trang bị riêng, nâng cấp, nâng sao, phân giải nhanh ===== */
(function(){
const KEY='lq_forge_v1',X=720,MAXLV=20,MAXSTAR=5;
let F={items:[],shards:0,id:1};
try{Object.assign(F,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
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

/* ---- giao diện ---- */
const st=document.createElement('style');
st.textContent='#pBody [data-x=scrap]{display:none}#forge{position:fixed;inset:0;z-index:60;background:#132025;color:#fff;overflow-y:auto;padding:calc(10px + env(safe-area-inset-top)) 10px 30px;font:700 12px "Baloo 2",sans-serif}#forge .hd{position:sticky;top:0;background:#132025;padding-bottom:6px;z-index:2}#forge button{font:800 11px "Baloo 2",sans-serif;border:0;border-radius:8px;padding:5px 8px;margin:2px;background:#f6efd9;color:#3a2a08}#forge button.on{background:#ffb22e}#forge button:disabled{opacity:.4}#forge .row{display:flex;gap:8px;align-items:center;background:#1f3238;border-radius:10px;padding:6px;margin:5px 0}#forge .row img{width:34px;height:34px}#forge .row>span{font-size:26px}#forge input{width:22px;height:22px}';
document.head.appendChild(st);
const box=document.createElement('div');box.id='forge';box.hidden=true;document.body.appendChild(box);
const sel=new Set();let armed=false;
function render(){
  const list=F.items.slice().sort((a,b)=>b.on-a.on||tier(b)-tier(a)||a.k.localeCompare(b.k)||b.star-a.star||b.lv-a.lv);
  const gain=list.filter(o=>sel.has(o.id)).reduce((n,o)=>n+yieldOf(o),0);
  box.innerHTML='<div class="hd">⚒️ <b>Thợ Rèn</b> · 🔩 '+F.shards+' mảnh · 🪙 '+gold+' <button data-a="close" style="float:right">✕ Đóng</button><div>Chọn nhanh: '+[1,2,3,4].map(t=>'<button data-a="tier" data-v="'+t+'">Bậc '+t+'</button>').join('')+'<button data-a="none">Bỏ chọn</button></div>'
   +'<button data-a="scrap" class="'+(armed?'on':'')+'"'+(sel.size?'':' disabled')+'>'+(armed?'Chạm lần nữa để xác nhận':'Phân giải')+' '+sel.size+' món → +'+gain+' mảnh</button></div>'
   +(list.length?'':'<p>Kho trống. Trang bị nhặt được sẽ tự về đây.</p>')
   +list.map(o=>{const c=lvCost(o),it=ITEMS[o.k];return '<div class="row">'+(o.on||o.lock?'<input type="checkbox" disabled>':'<input type="checkbox" data-id="'+o.id+'"'+(sel.has(o.id)?' checked':'')+'>')+itemIcon(o.k)
     +'<div>'+(it.n||SLOT_NAME[it.slot])+' · Bậc '+it.tier+(o.nw?' <b style="color:#ff6b6b">NEW</b>':'')+'<br>Lv'+o.lv+' <b style="color:#ffd45a">'+'★'.repeat(o.star)+'☆'.repeat(MAXSTAR-o.star)+'</b><br>'
     +'<button data-a="wear" data-v="'+o.id+'" class="'+(o.on?'on':'')+'">'+(o.on?'Đang mặc':'Mặc')+'</button>'
     +(o.lv<MAXLV?'<button data-a="lv" data-v="'+o.id+'">+Lv ('+c.s+'🔩 '+c.g+'🪙)</button>':'')
     +(o.star<MAXSTAR?'<button data-a="star" data-v="'+o.id+'">+★ ('+starCost(o)+'🔩 + 1 món trùng)</button>':'')
     +'<button data-a="lock" data-v="'+o.id+'">'+(o.lock?'🔒':'🔓')+'</button></div></div>'}).join('');
}
box.addEventListener('change',e=>{const id=+e.target.dataset.id;if(!id)return;e.target.checked?sel.add(id):sel.delete(id);armed=false;const y=box.scrollTop;render();box.scrollTop=y});
box.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,v=+b.dataset.v,o=F.items.find(i=>i.id===v),y=box.scrollTop;
  if(a!=='scrap')armed=false;
  if(a==='close'){box.hidden=true;F.items.forEach(i=>i.nw=false);save();return}
  if(a==='tier'){for(const i of F.items)if(tier(i)===v&&!i.on&&!i.lock)sel.add(i.id)}
  if(a==='none')sel.clear();
  if(a==='scrap'){if(!armed)armed=true;else{for(const i of F.items.slice())if(sel.has(i.id)&&!i.on&&!i.lock){F.shards+=yieldOf(i);F.items.splice(F.items.indexOf(i),1)}sel.clear();armed=false;tone(300,.2,'square',.04,-150)}}
  if(a==='lock'){o.lock=!o.lock;sel.delete(v)}
  if(a==='wear'&&!o.on){const s=ITEMS[o.k].slot;for(const i of F.items)if(i.on&&ITEMS[i.k].slot===s)i.on=false;o.on=true;equip[s]=o.k;sel.delete(v)}
  if(a==='lv'){const c=lvCost(o);if(F.shards<c.s||gold<c.g)noteMsg('Chưa đủ mảnh hoặc vàng.');else{F.shards-=c.s;gold-=c.g;o.lv++;tone(660,.15,'triangle',.06,300)}}
  if(a==='star'){const d=dupe(o),c=starCost(o);if(!d||F.shards<c)noteMsg(d?'Chưa đủ mảnh.':'Cần thêm 1 món cùng loại chưa nâng, không khóa.');else{F.shards-=c;F.items.splice(F.items.indexOf(d),1);sel.delete(d.id);o.star++;tone(880,.3,'triangle',.07,500)}}
  recalc();hp=Math.min(hp,maxHp);save();render();box.scrollTop=y;
});

/* ---- NPC trong làng, sau cây đậu thần ---- */
const btn=document.createElement('button');btn.textContent='⚒️ Gặp Thợ Rèn';btn.hidden=true;
btn.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:5%;z-index:22;border:2px solid #7a4b12;border-radius:12px;padding:5px 14px;font:800 13px "Baloo 2",sans-serif;background:#ffd45a;color:#3a2a08';
document.querySelector('.stage').appendChild(btn);
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});
btn.addEventListener('click',()=>{sync();stickX=stickY=0;sel.clear();armed=false;box.hidden=false;render()});
const fr=frame;
frame=function(now){fr(now);
  const near=mapId==='village'&&Math.abs(player.x-X)<130;btn.hidden=!near;
  if(mapId!=='village')return;const x=X-cam;if(x<-80||x>ctx.canvas.width+80)return;
  ctx.save();ctx.textAlign='center';ctx.fillStyle='#000';ctx.font='62px sans-serif';ctx.fillText('🧔',x,418);ctx.font='30px sans-serif';ctx.fillText('🔨',x+38,414);
  ctx.fillStyle='#4a4f55';ctx.fillRect(x+22,418,36,8);ctx.fillRect(x+32,426,16,10);
  ctx.font='800 13px "Baloo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#3a2a08';ctx.strokeText('Thợ Rèn',x,350);ctx.fillStyle='#ffd45a';ctx.fillText('Thợ Rèn',x,350);ctx.restore()};
setInterval(()=>{if(box.hidden&&sync()){recalc();save()}},600);
sync();recalc();
})();

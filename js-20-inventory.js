/* ===== BƯỚC 6: màn nhân vật, túi đồ (NEW, cấp, sắp xếp, phân rã), biến hình ===== */
(function(){
const FORMS=[null,{n:'Kaioken',lv:5,atk:15,spd:8,c:'#ff4a2a'},{n:'Thần Lam',lv:15,atk:35,spd:15,c:'#38c8ff'},{n:'Bản Năng',lv:25,atk:60,spd:25,c:'#e8e8ff'}];
let form=0,armed=false;
try{form=+localStorage.getItem('lq_form')||0}catch(e){}
const rc=recalc;
recalc=function(){rc();const f=FORMS[form];if(f&&level>=f.lv){atkBonus+=f.atk;spdPct+=f.spd}};
const add=addItem;
addItem=function(k){const n=bag.length,ok=add(k);if(ok){const e=bag.length>n?bag[bag.length-1]:bag.find(b=>b.k===k);if(e)e.nw=true}return ok};

const st=document.createElement('style');
st.textContent='.slot{position:relative}.slot .nw,.slot .lv{position:absolute;font:800 8px "Baloo 2",sans-serif;border-radius:5px;padding:0 3px;pointer-events:none}.slot .nw{left:1px;top:1px;background:#e8343f;color:#fff}.slot .lv{left:1px;bottom:1px;background:#000b;color:#ffd45a}.chr{display:grid;grid-template-columns:72px 1fr 72px;gap:6px;align-items:center;text-align:center;font-size:10px}.chr .col{display:grid;gap:6px}.chr .eqslot{min-height:66px}.chr .hero{height:170px;border-radius:14px;background-repeat:no-repeat;background-position:center;background-size:contain}.bt{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0}';
document.head.appendChild(st);

const slot=s=>{const k=equip[s];return '<div class="eqslot" data-a="unequip" data-s="'+s+'"><div>'+SLOT_NAME[s]+'</div><div class="ic">'+(k?itemIcon(k):'＋')+'</div><div>'+(k?'Bậc '+ITEMS[k].tier:'Trống')+'</div></div>'};
const value=k=>ITEMS[k].slot?[0,60,200,650,2000][ITEMS[k].tier]:0;
const rp=renderPanel;
renderPanel=function(){
  rp();const body=document.getElementById('pBody');
  if(tab==='equip'){
    const f=FORMS[form];
    body.innerHTML='<div class="chr"><div class="col">'+['gloves','armor','pants'].map(slot).join('')+'</div><div><div class="hero" style="background-image:url('+poses[0]+');'+(f&&level>=f.lv?'filter:drop-shadow(0 0 8px '+f.c+')':'')+'"></div></div><div class="col">'+['boots','ring'].map(slot).join('')+'</div></div>'
    +statRow('⚔️ Công','+'+Math.round(atkBonus)+'%')+statRow('❤️ Máu tối đa',maxHp)+statRow('🛡️ Thủ',Math.round(defv))+statRow('🔵 Mana tối đa',maxMana)
    +'<div class="bt">'+FORMS.map((x,i)=>{if(!x)return '<button class="btn'+(form?' alt':'')+'" data-f="0">Thường</button>';const lock=level<x.lv;return '<button class="btn'+(form===i?'':' alt')+'" data-f="'+i+'">'+(lock?'🔒 Cấp '+x.lv+' · ':'')+x.n+' +'+x.atk+'%</button>'}).join('')+'</div><div class="idet">'+setInfoHtml()+'</div>';
  }else if(tab==='bag'){
    body.querySelectorAll('.slot[data-i]').forEach(el=>{const b=bag[el.dataset.i];if(!b)return;if(+el.dataset.i===selIdx)b.nw=false;
      el.insertAdjacentHTML('beforeend',(b.nw?'<span class="nw">NEW</span>':'')+(ITEMS[b.k].slot?'<span class="lv">Lv'+ITEMS[b.k].tier+'</span>':''))});
    const sel=bag[selIdx],gear=sel&&ITEMS[sel.k].slot;
    body.querySelector('.grid').insertAdjacentHTML('afterend','<div class="bt"><button class="btn alt" data-x="sort">Sắp xếp</button><button class="btn alt" data-x="scrap">'+(armed&&gear?'Chạm lần nữa: +'+value(sel.k)+' vàng':'Phân rã')+'</button></div>');
  }
};
document.getElementById('pBody').addEventListener('click',e=>{
  const fb=e.target.closest('[data-f]'),x=e.target.closest('[data-x]');
  if(fb){const i=+fb.dataset.f,f=FORMS[i];if(f&&level<f.lv){noteMsg('🔒 Cần cấp '+f.lv+' để biến hình '+f.n);return}
    form=i;try{localStorage.setItem('lq_form',i)}catch(_){}recalc();hp=Math.min(hp,maxHp);tone(300,.3,'sawtooth',.05,500);renderPanel();return}
  if(!x){armed=false;return}
  if(x.dataset.x==='sort'){const rank=b=>ITEMS[b.k].slot?100-ITEMS[b.k].tier:ITEMS[b.k].pt?200:300;bag.sort((a,b)=>rank(a)-rank(b)||a.k.localeCompare(b.k));selIdx=-1;armed=false}
  else{const s=bag[selIdx];if(!s||!ITEMS[s.k].slot){noteMsg('Hãy chọn một món trang bị để phân rã.');return}
    if(!armed)armed=true;else{gold+=value(s.k);if(--s.n<1)bag.splice(selIdx,1);selIdx=-1;armed=false}}
  saveGame();renderPanel();
});

const fr=frame;
frame=function(now){fr(now);const f=FORMS[form];if(!f||level<f.lv)return;
  const x=player.x-cam,y=350+player.y,r=75+Math.sin(performance.now()/80)*6,g=ctx.createRadialGradient(x,y,8,x,y,r);g.addColorStop(0,f.c+'66');g.addColorStop(1,f.c+'00');
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()};
recalc();
})();

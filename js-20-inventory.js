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

/* ===== BẢNG THÔNG TIN NHÂN VẬT (giao diện mới): điểm tiềm năng, sức mạnh, danh hiệu ===== */
const PK='lq_stats_v1',PPL=3;           // mỗi cấp được 3 điểm tiềm năng
const STATS=[
 {k:'hp',ic:'❤️',n:'HP (MÁU)',per:'+20 HP tối đa',max:999},
 {k:'ki',ic:'🔵',n:'KI (NĂNG LƯỢNG)',per:'+10 KI tối đa',max:999},
 {k:'atk',ic:'👊',n:'SỨC ĐÁNH (ATK)',per:'+1% sát thương',max:999},
 {k:'def',ic:'🛡️',n:'PHÒNG THỦ (DEF)',per:'+2 giáp',max:999},
 {k:'crit',ic:'💥',n:'CHÍ MẠNG (CRIT)',per:'+1% chí mạng',max:25},
 {k:'spd',ic:'👟',n:'TỐC ĐỘ (SPD)',per:'+1% tốc chạy',max:25}];
const P={hp:0,ki:0,atk:0,def:0,crit:0,spd:0};
try{const o=JSON.parse(localStorage.getItem(PK)||'{}');STATS.forEach(s=>{P[s.k]=Math.max(0,Math.min(s.max,o[s.k]|0))})}catch(e){}
const saveP=()=>{try{localStorage.setItem(PK,JSON.stringify(P))}catch(e){}};
const spent=()=>STATS.reduce((a,s)=>a+P[s.k],0);
const freePts=()=>Math.max(0,(level-1)*PPL-spent());
window.freeStatPts=freePts;
const rcP=recalc;
recalc=function(){rcP();maxHp+=P.hp*20;maxMana+=P.ki*10;atkBonus+=P.atk;defv+=P.def*2;critRate=Math.min(100,critRate+P.crit);spdPct+=P.spd};
const power=()=>Math.round(maxHp*1.2+maxMana*.8+atkBonus*25+kiAtk*8+defv*12+critRate*60+critDmg*4+spdPct*30);
window.calcPower=power;

const TITLES=[
 {n:'Học Viên Quy Lão',d:'Mặc định',ok:()=>true},
 {n:'Thợ Săn Khủng Long',d:'Hạ 20 quái',ok:()=>totalKills>=20},
 {n:'Chiến Binh Cấp 10',d:'Đạt cấp 10',ok:()=>level>=10},
 {n:'Kẻ Săn Tinh Anh',d:'Hạ 5 quái tinh anh',ok:()=>eliteKills>=5},
 {n:'Bậc Thầy Biến Hình',d:'Đạt cấp 25',ok:()=>level>=25},
 {n:'Chúa Tể Làng Quê',d:'Đạt cấp 40',ok:()=>level>=40}];
let ti=0;try{ti=+localStorage.getItem('lq_title')||0}catch(e){}
const curTitle=()=>{const t=TITLES[ti];return t&&t.ok()?t:TITLES[0]};

const MOUNT_EM=['','🦖','🦅','🐉'],MOUNT_N=['','Khủng long','Đại bàng','Rồng'];
const mountId=()=>{let i=0;try{i=+localStorage.getItem('lq_mount')||0}catch(e){}return i>=0&&i<4?i:0};
const forgeOf=k=>{try{const F=JSON.parse(localStorage.getItem('lq_forge_v1')||'{}');return (F.items||[]).find(o=>o.on&&o.k===k)||null}catch(e){return null}};
const GEMO={gloves:'🧤',armor:'👕',pants:'👖',boots:'👢',ring:'💍'};
const gearSlot=s=>{const k=equip[s],o=k&&forgeOf(k),t=k?ITEMS[k].tier:0;
  return '<div class="gs t'+t+'" data-go="equip" role="button"><div class="gi">'+(k?itemIcon(k):'<span class="ge">'+GEMO[s]+'</span>')+(o&&o.lv?'<b class="pl">+'+o.lv+'</b>':'')+(o&&o.star?'<em class="pst">★'+o.star+'</em>':'')+'</div><small>'+SLOT_NAME[s]+'</small></div>'};
const mountSlot=()=>{const i=mountId(),ok=i&&level>=[0,5,10,15][i];
  return '<div class="gs t'+(ok?2:0)+'" data-go="equip" role="button"><div class="gi">'+(ok?'<span class="ge on">'+MOUNT_EM[i]+'</span>':'<span class="ge">🐾</span>')+'</div><small>'+(ok?MOUNT_N[i]:'Thú cưỡi')+'</small></div>'};
const num=n=>Math.round(n).toLocaleString('en-US');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const plusBtn=k=>{const s=STATS.find(x=>x.k===k),off=freePts()<1||P[k]>=s.max;return '<button class="pp" data-p="'+k+'" aria-label="Cộng điểm '+s.n+'"'+(off?' disabled':'')+'>+</button>'};
const srow=(cls,ic,name,val,pct,right)=>'<div class="sr"><i class="si '+cls+'">'+ic+'</i><div class="sm"><div class="sl"><span>'+name+'</span><b>'+val+'</b></div><div class="sb"><i class="'+cls+'" style="width:'+clamp(pct,0,100)+'%"></i></div></div>'+(right||'')+'</div>';

function infoHtml(){
  const f=FORMS[form],t=curTitle(),need=expNeed(level);
  const L=['armor','gloves','boots'].map(gearSlot).join(''),R=['pants','ring'].map(gearSlot).join('')+mountSlot();
  const left='<div class="pc-box pc-left"><div class="pc-name" data-go="title" role="button"><b>Chiến binh</b><small>'+t.n+'</small><i>Cấp '+level+' · 🪙 '+gold+'</i></div>'
   +'<div class="pc-stage"><div class="col">'+L+'</div><div class="hw"><div class="hero" style="background-image:url('+poses[0]+');'+(f&&level>=f.lv?'filter:drop-shadow(0 0 8px '+f.c+')':'')+'"></div></div><div class="col">'+R+'</div></div>'
   +'<div class="pc-power"><small>SỨC MẠNH:</small> <b>'+num(power())+'</b></div>'
   +'<div class="pc-btns"><button class="b1" data-go="bag">🎒 TÚI ĐỒ</button><button class="b2" data-go="equip">ĐỔI TRANG PHỤC</button><button class="b3" data-close="1">ĐÓNG</button></div></div>';
  const right='<div class="pc-box pc-right">'
   +srow('hp','❤️','HP (MÁU)',Math.ceil(hp)+' / '+maxHp,hp/maxHp*100,plusBtn('hp'))
   +srow('ki','🔵','KI (NĂNG LƯỢNG)',Math.floor(mana)+' / '+maxMana,mana/maxMana*100,plusBtn('ki'))
   +srow('atk','👊','Sức Đánh (ATK)','+'+Math.round(atkBonus)+'%'+(kiAtk?' <em>+'+kiAtk+' chưởng</em>':''),atkBonus/3,plusBtn('atk'))
   +srow('def','🛡️','Phòng Thủ (DEF)',num(defv),defv/4,plusBtn('def'))
   +srow('crit','💥','Chí Mạng (CRIT)',Math.round(critRate)+'%',critRate*2,plusBtn('crit'))
   +srow('spd','👟','Tốc Độ (SPD)','+'+Math.round(spdPct)+'%',spdPct*1.5,plusBtn('spd'))
   +srow('pot','⭐','Tiềm Năng (EXP)',exp+' / '+need,exp/need*100,'<button class="pu" data-go="pot">NÂNG CẤP</button>')
   +'<div class="pr-pts"><span>Điểm còn lại: <b>'+freePts()+'</b></span><button class="pp" data-go="pot" aria-label="Mở tab Tiềm Năng">+</button></div></div>';
  return '<div class="pi">'+left+right+'</div>';
}
function potHtml(){
  const need=expNeed(level),fp=freePts();
  let h='<div class="pt-head"><div><small>ĐIỂM CÒN LẠI</small><b>'+fp+'</b></div><button class="pu" data-reset="1">TẨY ĐIỂM</button></div><div class="pt-note">Mỗi cấp nhận '+PPL+' điểm. Chạm + để cộng thẳng vào chỉ số.</div>';
  for(const s of STATS){const off=fp<1||P[s.k]>=s.max;
    h+='<div class="sr"><i class="si '+s.k+'">'+s.ic+'</i><div class="sm"><div class="sl"><span>'+s.n+'</span><b>'+P[s.k]+(s.max<999?' / '+s.max:'')+'</b></div><div class="pt-d">'+s.per+' mỗi điểm</div></div>'
     +'<button class="pp wide" data-p="'+s.k+'"'+(off?' disabled':'')+'>+1</button><button class="pp wide" data-p="'+s.k+'" data-n="5"'+(fp<2||P[s.k]>s.max-2?' disabled':'')+'>+5</button></div>'}
  return h+srow('pot','⭐','Kinh nghiệm · Cấp '+level,exp+' / '+need,exp/need*100,'');
}
function titleHtml(){
  let h='<div class="pt-note">Chạm vào danh hiệu đã mở khóa để đeo.</div>';
  TITLES.forEach((t,i)=>{const ok=t.ok(),on=curTitle()===t;
    h+='<div class="ti'+(on?' on':'')+(ok?'':' lock')+'"'+(ok?' data-ttl="'+i+'"':'')+'><span class="tn">'+(ok?'🏅 ':'🔒 ')+t.n+'</span><small>'+(on?'Đang đeo':t.d)+'</small></div>'});
  return h;
}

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
  }else if(tab==='info'){body.innerHTML=infoHtml();
  }else if(tab==='pot'){body.innerHTML=potHtml();
  }else if(tab==='title'){body.innerHTML=titleHtml()}
};
document.getElementById('pBody').addEventListener('click',e=>{
  const go=e.target.closest('[data-go]'),pb=e.target.closest('[data-p]'),tt=e.target.closest('[data-ttl]');
  if(e.target.closest('[data-close]')){closePanel();return}
  if(go){tab=go.dataset.go;selIdx=-1;armed=false;renderPanel();tone(520,.06,'sine',.035,120);return}
  if(pb){const s=STATS.find(x=>x.k===pb.dataset.p),n=Math.min(+pb.dataset.n||1,freePts(),s?s.max-P[s.k]:0);
    if(!s||n<1)return;P[s.k]+=n;saveP();recalc();if(s.k==='hp')hp+=20*n;if(s.k==='ki')mana+=10*n;hp=Math.min(hp,maxHp);mana=Math.min(mana,maxMana);
    saveGame();renderPanel();tone(660,.08,'triangle',.04,200);return}
  if(tt){ti=+tt.dataset.ttl;try{localStorage.setItem('lq_title',ti)}catch(_){}renderPanel();tone(600,.08,'triangle',.04,200);return}
  if(e.target.closest('[data-reset]')){STATS.forEach(s=>P[s.k]=0);saveP();recalc();hp=Math.min(hp,maxHp);mana=Math.min(mana,maxMana);saveGame();renderPanel();noteMsg('Đã tẩy điểm tiềm năng – cộng lại tùy ý.');return}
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

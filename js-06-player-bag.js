/* ====== HỆ THỐNG NHÂN VẬT: cấp, kinh nghiệm, vàng, túi đồ, trang bị ====== */
const SPR={};
for(const k in MS){const o=MS[k],im=new Image();im.src=o.u;SPR[k]={im,w:o.w,h:o.h,ax:o.ax,ay:o.ay,f:o.f,wh:null};}
function whiten(s){const cv=document.createElement('canvas');cv.width=s.im.naturalWidth||1;cv.height=s.im.naturalHeight||1;const g=cv.getContext('2d');g.drawImage(s.im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);s.wh=cv;}
let totalKills=0;const bag=[],equip={gloves:null,armor:null,pants:null,boots:null,ring:null};
const BAG_MAX=40,SAVE_KEY='langque_ban14_save';
const QUICK={hp:'potion',mp:'mp_m'},POT_TIERS={hp:['hp_s','potion','hp_l'],mp:['mp_s','mp_m','mp_l']},TIER_LBL={hp_s:'Nhỏ',potion:'Thường',hp_l:'Lớn',mp_s:'Nhỏ',mp_m:'Thường',mp_l:'Lớn'};
const expNeed=l=>60+(l-1)*50;
const ITEMS={
 meat:{n:'Thịt nướng',ic:'it_meat',d:'Hồi 35 HP.',use(){return healHp(35)}},
 hp_s:{n:'Bình máu nhỏ',ic:'it_hp_s',pt:'hp',d:'Hồi 30 HP.',use(){return healHp(30)}},
 potion:{n:'Bình máu thường',ic:'it_potion',pt:'hp',d:'Hồi 60 HP.',use(){return healHp(60)}},
 hp_l:{n:'Bình máu lớn',ic:'it_hp_l',pt:'hp',d:'Hồi 120 HP.',use(){return healHp(120)}},
 mp_s:{n:'Bình mana nhỏ',ic:'it_mp_s',pt:'mp',d:'Hồi 30 Mana.',use(){return healMana(30)}},
 mp_m:{n:'Bình mana thường',ic:'it_mp_m',pt:'mp',d:'Hồi 60 Mana.',use(){return healMana(60)}},
 mp_l:{n:'Bình mana lớn',ic:'it_mp_l',pt:'mp',d:'Hồi 120 Mana.',use(){return healMana(120)}},
 crystal:{n:'Tinh thể ma lực',ic:'it_crystal',d:'Hồi 45 Mana.',use(){return healMana(45)}},
 ball:{n:'Ngọc rồng 7 sao',ic:'it_ball',d:'Vật phẩm quý: hồi đầy HP và Mana.',use(){if(hp>=maxHp&&mana>=maxMana){noteMsg('HP và Mana đã đầy');return false}hp=maxHp;mana=maxMana;addFloat(player.x,-215,'Hồi đầy!','#ffd45a');tone(660,.25,'sine',.05,400);return true}},
};
const SLOT_NAME={gloves:'Bao tay',armor:'Áo giáp',pants:'Quần',boots:'Giày',ring:'Nhẫn'};
const TIER_NAME=['','Tân Thủ','Vảy Khủng Long','Tinh Anh','Thần Thoại'];
const GEAR_NAMES={gloves:['Bao Tay Da Thô','Bao Tay Vảy Xanh','Bao Tay Vuốt Rồng Đỏ','Bao Tay Hào Quang Ki'],
 armor:['Áo Da Thú Rừng','Áo Giáp Vảy Khủng Long','Giáp Chiến Binh Tinh Anh','Áo Giáp Rồng Thần Tối Thượng'],
 pants:['Quần Vải Thô','Quần Chiến Binh Vảy Xanh','Quần Giáp Gai Tinh Anh','Quần Chiến Thần Hoàng Kim'],
 boots:['Giày Da Cổ Thấp','Giày Móng Khủng Long','Giày Chiến Đấu Xayda','Giày Thần Tốc Rồng Vàng'],
 ring:['Nhẫn Xương Nhỏ','Nhẫn Ngọc Lục Bảo','Nhẫn Huyết Ngọc Tinh Anh','Nhẫn Ngọc Rồng Thần Thoại']};
const GEAR_STATS={gloves:[{atk:12},{atk:45},{atk:150},{atk:520}],
 armor:[{def:10,hp:60},{def:35,hp:200},{def:110,hp:650},{def:380,hp:2000}],
 pants:[{ki:50,regen:1},{ki:180,regen:3},{ki:550,regen:8},{ki:1800,regen:20}],
 boots:[{spd:10},{spd:18},{spd:28},{spd:40}],
 ring:[{crit:3},{crit:8},{crit:15},{crit:25,cdmg:50}]};
function statText(q){const a=[];if(q.atk)a.push('+'+q.atk+' Sức đánh chưởng');if(q.def)a.push('+'+q.def+' Giáp');if(q.hp)a.push('+'+q.hp+' HP');if(q.ki)a.push('+'+q.ki+' KI');if(q.regen)a.push('+'+q.regen+' Hồi KI/s');if(q.spd)a.push('+'+q.spd+'% Tốc chạy');if(q.crit)a.push('+'+q.crit+'% Chí mạng');if(q.cdmg)a.push('+'+q.cdmg+'% ST Chí mạng');return a.join(' · ')}
for(const sl of ['gloves','armor','pants','boots','ring'])for(let t=1;t<=4;t++){const q=GEAR_STATS[sl][t-1];ITEMS[sl+t]={n:GEAR_NAMES[sl][t-1],ic:'eq_'+sl+t,slot:sl,tier:t,st:q,d:'Bậc '+t+' · '+TIER_NAME[t]+'. '+statText(q)+'.'}}
function statRow(a,b){return '<div class="stat"><span>'+a+'</span><b>'+b+'</b></div>'}
function setInfoHtml(){const cnt=[0,0,0,0,0];for(const sl in equip){const it=equip[sl]&&ITEMS[equip[sl]];if(it)cnt[it.tier]++}
 if(setTier>=2)return '✨ <b>Bộ '+TIER_NAME[setTier]+' đã kích hoạt</b>: hào quang + 20% sát thương chưởng.';
 let bt=2;for(let t=3;t<=4;t++)if(cnt[t]>cnt[bt])bt=t;
 return 'Mặc đủ 5 món cùng Bậc 2, 3 hoặc 4 để có hào quang và +20% sát thương chưởng.'+(cnt[bt]?'<br>Bộ '+TIER_NAME[bt]+': '+cnt[bt]+'/5 món.':'')}
function noteMsg(s){questLine.textContent='ℹ️ '+s;dialogueTicks=120}
function healHp(n){if(hp>=maxHp){noteMsg('HP đã đầy');return false}hp=Math.min(maxHp,hp+n);addFloat(player.x,-215,'+'+n+' HP','#8fffa0');tone(520,.12,'sine',.045,260);return true}
function healMana(n){if(mana>=maxMana){noteMsg('Mana đã đầy');return false}mana=Math.min(maxMana,mana+n);addFloat(player.x,-215,'+'+n+' Mana','#8fd8ff');tone(700,.12,'sine',.045,300);return true}
function recalc(){let h=100+(level-1)*20,m=100+(level-1)*12,a=(level-1)*10,ka=0,df=0,kr=0,sp=0,cr=0,cd=0;const tiers=[];for(const s in equip){const it=equip[s]&&ITEMS[equip[s]];if(it&&it.st){const q=it.st;h+=q.hp||0;m+=q.ki||0;ka+=q.atk||0;df+=q.def||0;kr+=q.regen||0;sp+=q.spd||0;cr+=q.crit||0;cd+=q.cdmg||0;tiers.push(it.tier)}else tiers.push(0)}maxHp=h;maxMana=m;atkBonus=a;kiAtk=ka;defv=df;kiRegen=kr;spdPct=sp;critRate=Math.min(100,cr);critDmg=cd;setTier=(tiers.length===5&&tiers[0]>0&&tiers.every(t=>t===tiers[0]))?tiers[0]:0;hp=Math.min(hp,maxHp);mana=Math.min(mana,maxMana)}
function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({level,exp,gold,bag,equip,totalKills,eliteKills,quick:QUICK}))}catch(e){}}
function loadGame(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s){level=Math.max(1,s.level|0||1);exp=s.exp|0;gold=s.gold|0;totalKills=s.totalKills|0;eliteKills=s.eliteKills|0;if(s.quick){for(const t of ['hp','mp'])if(POT_TIERS[t].includes(s.quick[t]))QUICK[t]=s.quick[t]}(s.bag||[]).forEach(b=>{if(b&&ITEMS[b.k])bag.push({k:b.k,n:Math.max(1,b.n|0)})});for(const k of Object.keys(equip))if(s.equip&&s.equip[k]&&ITEMS[s.equip[k]]&&ITEMS[s.equip[k]].slot===k)equip[k]=s.equip[k]}}catch(e){}recalc();hp=maxHp;mana=maxMana}
function addItem(k){const it=ITEMS[k];if(!it.slot){const e=bag.find(b=>b.k===k);if(e){e.n++;if(it.pt&&window.updateQuick)updateQuick();return true}}if(bag.length>=BAG_MAX)return false;bag.push({k,n:1});if(it.pt&&window.updateQuick)updateQuick();return true}
function gainExp(n,x){exp+=n;addFloat(x,-250,'+'+n+' EXP','#ffe27a');let up=false;while(exp>=expNeed(level)){exp-=expNeed(level);level++;up=true}
 if(up){recalc();hp=maxHp;mana=maxMana;addFx(player.x,player.y-90,'ring');addFloat(player.x,-240,'LÊN CẤP '+level+'!','#ffd45a');questLine.textContent='⭐ Chúc mừng! Bạn đã lên cấp '+level+' – HP và Mana được hồi đầy.';dialogueTicks=260;tone(523,.14,'sine',.06,0);setTimeout(()=>tone(659,.14,'sine',.06,0),120);setTimeout(()=>tone(784,.26,'sine',.06,0),240)}
 saveGame()}
/* --- huy hiệu góc trên trái + bảng thông tin --- */
const bRing=document.getElementById('bRing'),bLv=document.getElementById('bLv'),bMap=document.getElementById('bMap'),bSub=document.getElementById('bSub');
let _bk='';
function updateBadge(){const need=expNeed(level),p=Math.round(exp/need*100),mp=mapId==='dino'?'Map Khủng Long':'Hành trình khám phá',key=level+'|'+exp+'|'+gold+'|'+mp;if(key===_bk)return;_bk=key;bRing.style.setProperty('--p',p);bLv.textContent=level;bMap.textContent=mp;bSub.textContent='EXP '+exp+'/'+need+' · 🪙 '+gold}
const pnl=document.getElementById('panel'),pBody=document.getElementById('pBody');let tab='info',selIdx=-1;
function itemIcon(k){const it=ITEMS[k];return it.ic?'<img src="'+MS[it.ic].u+'" alt="">':'<span>'+it.em+'</span>'}
function barHtml(v,m,c){return '<div class="sbar"><i style="width:'+Math.max(0,Math.min(100,v/m*100))+'%;background:'+c+'"></i></div>'}
function renderPanel(){
 const need=expNeed(level),p=Math.round(exp/need*100);
 const _s=(id,f)=>{const e=document.getElementById(id);if(e)f(e)};
 _s('pRing',e=>e.style.setProperty('--p',p));_s('pLv',e=>e.textContent=level);
 _s('pExp',e=>e.textContent=exp+' / '+need);_s('pGold',e=>e.textContent=gold);
 document.querySelectorAll('.ptabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const _pc=document.querySelector('.pcard');if(_pc)_pc.dataset.tab=tab;   // CSS đổi bố cục theo tab
 let h='';
 if(tab==='info'){
  h+='<div class="stat" style="display:block"><div style="display:flex;justify-content:space-between"><span>❤️ HP</span><b>'+Math.ceil(hp)+' / '+maxHp+'</b></div>'+barHtml(hp,maxHp,'linear-gradient(90deg,#d93443,#ff7777)')+'</div>';
  h+='<div class="stat" style="display:block"><div style="display:flex;justify-content:space-between"><span>🔵 Mana</span><b>'+Math.ceil(mana)+' / '+maxMana+'</b></div>'+barHtml(mana,maxMana,'linear-gradient(90deg,#2376e8,#68caff)')+'</div>';
  h+='<div class="stat" style="display:block"><div style="display:flex;justify-content:space-between"><span>⭐ Kinh nghiệm</span><b>'+exp+' / '+need+'</b></div>'+barHtml(exp,need,'linear-gradient(90deg,#f2c14e,#ffe9a8)')+'</div>';
  h+=statRow('⚔️ Sức đánh chưởng','+'+kiAtk)+statRow('💥 Sát thương cộng thêm (cấp)','+'+atkBonus+'%')+statRow('🛡️ Giáp','+'+defv+' (giảm '+Math.round(100-10000/(100+defv))+'% sát thương)')+statRow('🔋 Hồi KI/giây',(7.8+kiRegen).toFixed(1))+statRow('👟 Tốc chạy','+'+spdPct+'%')+statRow('🎯 Tỷ lệ chí mạng',critRate+'%')+statRow('💢 Sát thương chí mạng',(150+critDmg)+'%')+'<div class="idet">'+setInfoHtml()+'</div>';
  h+='<div class="stat"><span>🪙 Vàng</span><b>'+gold+'</b></div>';
  h+='<div class="stat"><span>🦖 Quái đã hạ</span><b>'+totalKills+'</b></div>';
  h+='<div class="stat"><span>👑 Tinh anh đã hạ</span><b>'+eliteKills+'</b></div>';
 }else if(tab==='bag'){
  h+='<div class="hint">Túi đồ: '+bag.length+' / '+BAG_MAX+' ô · chạm vào vật phẩm để xem</div><div class="grid">';
  for(let i=0;i<BAG_MAX;i++){const b=bag[i];if(!b){h+='<div class="slot empty"></div>';continue}
   h+='<div class="slot'+(i===selIdx?' sel':'')+'" data-a="sel" data-i="'+i+'">'+itemIcon(b.k)+(b.n>1?'<span class="cnt">'+b.n+'</span>':'')+(ITEMS[b.k].pt&&QUICK[ITEMS[b.k].pt]===b.k?'<span class="qk">⚡</span>':'')+'</div>'}
  h+='</div>';
  const b=bag[selIdx];
  if(b){const it=ITEMS[b.k];h+='<div class="idet"><b>'+it.n+'</b>'+(b.n>1?' ×'+b.n:'')+'<div>'+it.d+'</div><div class="acts">'+(it.slot?'<button class="btn" data-a="equip" data-i="'+selIdx+'">Trang bị</button>':'<button class="btn" data-a="use" data-i="'+selIdx+'">Dùng</button>')+(it.pt?'<button class="btn'+(QUICK[it.pt]===b.k?'':' alt')+'" data-a="quick" data-i="'+selIdx+'">'+(QUICK[it.pt]===b.k?'⚡ Đang dùng nhanh':'⚡ Đặt dùng nhanh')+'</button>':'')+'<button class="btn alt" data-a="drop" data-i="'+selIdx+'">Vứt</button></div></div>'}
  else h+='<div class="idet">'+(bag.length?'Chọn một vật phẩm để xem chi tiết.':'Túi đang trống. Hạ quái để nhặt vật phẩm!')+'</div>';
 }else if(tab==='equip'){
  h+='<div class="eqrow">';
  for(const s of ['gloves','armor','pants','boots','ring']){const k=equip[s];h+='<div class="eqslot" data-a="unequip" data-s="'+s+'"><div>'+SLOT_NAME[s]+'</div><div class="ic">'+(k?itemIcon(k):'<span style="opacity:.3">＋</span>')+'</div><div>'+(k?ITEMS[k].n:'Trống')+'</div></div>'}
  h+='</div><div class="idet">Chạm vào ô đang mặc để tháo trang bị. Vào tab Túi đồ để mặc đồ mới.<br><br>'+setInfoHtml()+'</div>';
 }
 pBody.innerHTML=h;
}
function openPanel(){if(panelOpen)return;panelOpen=true;pnl.hidden=false;resetStick();if(flyMode)stopFlightHum();renderPanel();tone(440,.08,'sine',.04,120)}
function closePanel(){if(!panelOpen)return;panelOpen=false;pnl.hidden=true;if(flyMode)startFlightHum();saveGame()}
document.getElementById('badge').addEventListener('click',openPanel);
document.getElementById('pClose').addEventListener('click',closePanel);
pnl.addEventListener('click',e=>{if(e.target===pnl)closePanel()});
document.querySelector('.ptabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.tab;selIdx=-1;renderPanel()});
pBody.addEventListener('click',e=>{const n=e.target.closest('[data-a]');if(!n)return;const a=n.dataset.a,i=+n.dataset.i;
 if(a==='sel'){selIdx=i===selIdx?-1:i}
 else if(a==='use'){const b=bag[i];if(b&&ITEMS[b.k].use()){b.n--;if(b.n<=0){bag.splice(i,1);selIdx=-1}saveGame()}}
 else if(a==='quick'){const b=bag[i];if(b&&ITEMS[b.k].pt){QUICK[ITEMS[b.k].pt]=b.k;saveGame();updateQuick();tone(600,.08,'triangle',.04,200)}}
 else if(a==='drop'){const b=bag[i];if(b){b.n--;if(b.n<=0){bag.splice(i,1);selIdx=-1}saveGame()}}
 else if(a==='equip'){const b=bag[i];if(b){const it=ITEMS[b.k],old=equip[it.slot];bag.splice(i,1);equip[it.slot]=b.k;if(old)bag.push({k:old,n:1});selIdx=-1;recalc();saveGame();tone(600,.1,'triangle',.04,200)}}
 else if(a==='unequip'){const s=n.dataset.s,k=equip[s];if(k){if(bag.length>=BAG_MAX){noteMsg('Túi đầy, không thể tháo');}else{bag.push({k,n:1});equip[s]=null;recalc();saveGame()}}}
 renderPanel();updateQuick()});
/* --- nút bình dùng nhanh --- */
const qBtn={hp:document.getElementById('quickHp'),mp:document.getElementById('quickMp')};const lastQuick={hp:0,mp:0};
function potCount(k){let c=0;for(const b of bag)if(b.k===k)c+=b.n;return c}
function updateQuick(){for(const t of ['hp','mp']){const k=QUICK[t],it=ITEMS[k],n=potCount(k),el=qBtn[t];if(!el)continue;
 el.querySelector('.qi').innerHTML='<img src="'+MS[it.ic].u+'" alt="">';el.querySelector('small').textContent=(t==='hp'?'HP ':'MP ')+TIER_LBL[k];el.querySelector('.qc').textContent=n;el.classList.toggle('empty',n<=0)}}
function useQuick(t){if(panelOpen)return;const now=performance.now();if(now-lastQuick[t]<350)return;lastQuick[t]=now;
 const k=QUICK[t],i=bag.findIndex(b=>b.k===k);if(i<0){noteMsg('Hết '+ITEMS[k].n.toLowerCase()+'! Vào túi đồ để đổi loại khác.');return}
 if(ITEMS[k].use()){const b=bag[i];b.n--;if(b.n<=0){bag.splice(i,1);selIdx=-1}saveGame();updateQuick()}}
qBtn.hp.addEventListener('click',()=>useQuick('hp'));qBtn.mp.addEventListener('click',()=>useQuick('mp'));
loadGame();updateQuick();

/* ===== BƯỚC 1: HUD mới (avatar + thanh HP/MP/EXP, nhiệm vụ gập 3 tab, minimap, Auto/Đứng yên, Combo) =====
   Chỉ ĐỌC biến của game (hp, mana, exp, level, player, mobs, world, cam, mapId...) nên không đụng code cũ. */
(function(){
const stage=document.querySelector('.stage');
const $=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const left=$(`<div id="h2L"><div class="h2top" id="h2Top"><div class="h2av" id="h2Av"><i class="h2face" id="h2Face"></i><b id="h2Lv">1</b><u class="h2pt" id="h2Pt" hidden>+</u></div>
<div class="h2bars"><div class="h2name">Chiến binh</div>
<div class="h2bar hp"><i id="h2Hp"></i><span id="h2HpT"></span></div>
<div class="h2bar mp"><i id="h2Mp"></i><span id="h2MpT"></span></div>
<div class="h2bar xp"><i id="h2Xp"></i><span id="h2XpT"></span></div></div></div>
<div id="h2Q"><div class="qh" id="h2Qh"><span>📜 Nhiệm vụ</span><span id="h2Arrow">▾</span></div><div class="qb">
<div class="qt" id="h2Tabs"><button class="on" data-t="main">Main</button><button data-t="side">Side</button><button data-t="event">Event</button></div>
<div class="qc" id="h2Qc"></div></div></div></div>`);
const right=$(`<div id="h2R"><canvas id="h2Map" width="264" height="84"></canvas><div id="h2MapName">Làng Quy Lão</div>
<div class="h2btns"><button id="h2Auto">⚔️ Auto</button></div></div>`);
const comboEl=$(`<div id="h2Combo"><small>COMBO</small><b id="h2CN">0</b></div>`);
stage.append(left,right,comboEl);
const g=id=>document.getElementById(id);

/* avatar = đầu nhân vật */
try{const f=g('h2Face');f.style.backgroundImage='url('+poses[0]+')';f.style.backgroundSize='114% auto';f.style.backgroundPosition='57% 4%'}catch(e){}
g('h2Top').addEventListener('click',()=>{try{openPanel()}catch(e){}});

/* ---- nhiệm vụ gập + 3 tab ---- */
let tab='main';const Q=g('h2Q');
g('h2Qh').addEventListener('click',()=>{Q.classList.toggle('open');g('h2Arrow').textContent=Q.classList.contains('open')?'▴':'▾'});
g('h2Tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;[...g('h2Tabs').children].forEach(x=>x.classList.toggle('on',x===b));qKey='';renderQ()});
let qKey='';
function renderQ(){
  const balls=document.querySelectorAll('#ballBar .bb.own').length;
  let h='';
  if(tab==='main'&&window.questHTML){h=window.questHTML()}
  else if(tab==='main'){
    if(questStage===0)h='<div><b>Tìm Quy Lão</b></div><div>Chạy sang phải tới căn nhà Kame và nói chuyện với Quy Lão.</div>';
    else if(questStage===1)h='<div><b>Luyện tập</b></div><div>Chạy tới cổng bên phải làng để sang Map Khủng Long.</div><div>Thưởng: EXP, vàng, đồ.</div>';
    else h='<div><b>Luyện cấp</b></div><div>Hạ quái ở Map Khủng Long. Đã hạ: <b>'+kills+'</b> quái.</div><div>Ngọc Rồng: <b>'+balls+'/7</b></div>';
  }else if(tab==='side'){
    h='<div><b>Hạ quái</b> '+Math.min(totalKills,20)+'/20</div><div><b>Cây Đậu Thần</b>: chăm sóc cây gần chỗ xuất phát để thu hạt.</div>';
  }else h='<div>Chưa có sự kiện nào.</div><div>Rồng Thần, boss xâm chiếm map… sẽ xuất hiện ở các bước sau.</div>';
  g('h2Qc').innerHTML=h;
}

/* ---- Auto / Đứng yên ---- */
window.autoMode=false;window.holdMode=false;
g('h2Auto').addEventListener('click',e=>{autoMode=!autoMode;if(!autoMode){stickX=0;stickY=0}e.currentTarget.classList.toggle('on',autoMode);try{noteMsg(autoMode?'Auto: bật – tự đuổi và đánh quái gần nhất':'Auto: đã tắt')}catch(_){}});
/* rada dò ngọc: nút tròn hình rada, đặt cạnh nút Auto ở góc trên */
{const rb=g('radarBtn');rb.setAttribute('aria-label','Rada dò ngọc');
rb.innerHTML='<svg viewBox="0 0 40 44" width="100%" height="100%" aria-hidden="true"><rect x="15" y="0" width="10" height="7" rx="2" fill="#cfd8dc" stroke="#455a64"/><circle cx="20" cy="25" r="18" fill="#cfd8dc" stroke="#455a64" stroke-width="1.5"/><circle cx="20" cy="25" r="13.5" fill="#1f7a46" stroke="#0b3524" stroke-width="1.5"/><path d="M20 12v26M7 25h26M13.5 14v22M26.5 14v22M9 18.5h22M9 31.5h22" stroke="#8dffb4" stroke-opacity=".35" stroke-width=".8"/><path d="M20 21l3.5 6h-7z" fill="#ff5a3a"/><circle cx="27" cy="19" r="2.2" fill="#ffe135"/><circle cx="13" cy="30" r="2.2" fill="#ffe135"/></svg>';
document.querySelector('.h2btns').appendChild(rb);}
/* khi Đứng yên: chặn joystick (vẫn đấm/dùng chiêu được) */
document.addEventListener('pointerdown',e=>{if(holdMode&&g('stickArea').contains(e.target)){e.stopPropagation();e.preventDefault()}},true);

/* ---- combo: bọc damageMob, không sửa code cũ ---- */
let combo=0,comboT=0,comboHide=null;
const _dmg=damageMob;
damageMob=function(m,dm,crit){
  const r=_dmg.apply(this,arguments);
  combo++;comboT=performance.now();
  g('h2CN').textContent=combo;
  if(combo>=2){comboEl.classList.add('show');comboEl.classList.remove('pop');void comboEl.offsetWidth;comboEl.classList.add('pop')}
  return r;
};

/* ---- minimap ---- */
const mm=g('h2Map'),mc=mm.getContext('2d'),W=mm.width,H=mm.height;
const MAPNAME={village:'🏝️ Làng Quy Lão',dino:'🦖 Map Khủng Long'};
let lastMap='';
function drawMini(){
  mc.clearRect(0,0,W,H);
  mc.fillStyle='#16303a';mc.fillRect(0,0,W,H);
  mc.fillStyle='#2f5a3c';mc.fillRect(0,H*.7,W,H*.3);
  const k=W/world,X=x=>Math.max(3,Math.min(W-3,x*k));
  const gx=mapId==='village'?gateX:backGateX;
  mc.fillStyle='#a58bff';mc.fillRect(X(gx)-3,H*.35,6,H*.4);
  if(mapId==='village'){mc.fillStyle='#ffd45a';mc.fillRect(X(npcX)-3,H*.45,6,H*.3)}
  for(const m of mobs){if(typeof aliveM==='function'&&!aliveM(m))continue;mc.fillStyle=m.T&&m.T.boss?'#ff4d4d':m.T&&m.T.elite?'#ff9a3c':'#ff7b7b';const r=m.T&&m.T.boss?5:3;mc.beginPath();mc.arc(X(m.x),H*.62,r,0,7);mc.fill()}
  mc.strokeStyle='#ffffffaa';mc.lineWidth=2;mc.strokeRect(cam*k,1,960*k,H-2);
  mc.fillStyle='#5cff8a';mc.strokeStyle='#04210f';mc.lineWidth=2;mc.beginPath();mc.arc(X(player.x),H*.55,5,0,7);mc.fill();mc.stroke();
}

/* ---- vòng cập nhật ---- */
let bk='';
function tick(now){
  const need=expNeed(level),fp=typeof freeStatPts==='function'?freeStatPts():0,k=[Math.ceil(hp),maxHp,Math.floor(mana),maxMana,exp,need,level,fp].join('|');
  if(k!==bk){bk=k;
    g('h2Hp').style.width=Math.max(0,hp/maxHp*100)+'%';g('h2Mp').style.width=Math.max(0,mana/maxMana*100)+'%';g('h2Xp').style.width=Math.min(100,exp/need*100)+'%';
    g('h2HpT').textContent=Math.ceil(hp)+'/'+maxHp;g('h2MpT').textContent=Math.floor(mana)+'/'+maxMana;g('h2XpT').textContent=exp+'/'+need;
    g('h2Lv').textContent=level;g('h2Pt').hidden=!fp;g('h2Pt').title='Có '+fp+' điểm tiềm năng chưa cộng';g('h2Av').style.setProperty('--p',Math.min(100,exp/need*100));
  }
  if(mapId!==lastMap){lastMap=mapId;g('h2MapName').textContent=MAPNAME[mapId]||mapId}
  const qk=[tab,questStage,kills,totalKills,Q.classList.contains('open'),window.questKey&&questKey()].join('|');
  if(qk!==qKey&&Q.classList.contains('open')){qKey=qk;renderQ()}
  if(combo&&now-comboT>2500){combo=0;comboEl.classList.remove('show')}
  drawMini();
  requestAnimationFrame(tick);
}
renderQ();requestAnimationFrame(tick);
})();

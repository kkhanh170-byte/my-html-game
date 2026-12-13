/* ===== BƯỚC 9c: thú cưỡi ===== */
(function(){
const M=[null,{n:'Khủng long',i:'🦖',lv:5,spd:30},{n:'Đại bàng',i:'🦅',lv:10,spd:45},{n:'Rồng',i:'🐉',lv:15,spd:60}];
let id=0;try{id=+localStorage.getItem('lq_mount')||0}catch(e){}
const cur=()=>{const m=M[id];return m&&!window.flyMountOn&&level>=m.lv&&!(id===1&&flyMode)?m:null};   // khủng long không bay
const rc=recalc;
recalc=function(){rc();const m=M[id];if(m&&!window.flyMountOn&&level>=m.lv)spdPct+=m.spd};

const dust=drawDust;
drawDust=function(){
  dust();const m=cur();window.mountLift=m?38:0;if(!m)return;
  const t=performance.now(),run=Math.abs(player.vx)>.4;
  ctx.save();ctx.translate(player.x-cam,430+player.y+(run||flyMode?Math.sin(t/90)*3:0));
  if(player.dir>0)ctx.scale(-1,1);          // emoji quay mặt sang trái
  ctx.font='78px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='#000';ctx.fillText(m.i,0,8);ctx.restore();
};

const rp=renderPanel;
renderPanel=function(){
  rp();if(tab!=='equip')return;
  const h='<div class="bt">🐾 Thú cưỡi: '+M.map((m,i)=>'<button class="btn'+(id===i?'':' alt')+'" data-m="'+i+'">'+(m?(level<m.lv?'🔒 Cấp '+m.lv+' · ':'')+m.i+' '+m.n+' +'+m.spd+'%':'Đi bộ')+'</button>').join('')+'</div>';
  document.querySelector('#pBody .idet').insertAdjacentHTML('beforebegin',h);
};
document.getElementById('pBody').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const i=+b.dataset.m,m=M[i];
  if(m&&level<m.lv){noteMsg('🔒 Cần cấp '+m.lv+' để cưỡi '+m.n);return}
  id=i;try{localStorage.setItem('lq_mount',i)}catch(_){}recalc();renderPanel()});
recalc();
})();

/* ===== Giao diện điều khiển: hồi chiêu kỹ năng (quét vòng tròn + số giây), nút Nhảy/Bay, màu núm joystick khi bay ===== */
(function(){
/* thời gian hồi chiêu (giây) - chỉnh ở đây */
const CD={kienzan:5,kame:4,genki:12,dragon:7};
const ID={kienzan:'skillKienzan',kame:'skillKame',genki:'skillGenki',dragon:'skillDragon'};
const els={},ready={};
for(const k in ID){els[k]=document.getElementById(ID[k]);ready[k]=0}
const cdTime=k=>CD[k]*Math.max(.5,1-.05*(window.skillLv||0))*1000;

/* bọc useSkill: đang hồi chiêu thì không dùng được; chỉ bắt đầu hồi khi dùng thành công (mana giảm) */
const use0=useSkill;
useSkill=function(id){
  if(!CD[id])return use0(id);
  const now=performance.now();
  if(now<ready[id]){tone(150,.08,'square',.03,-30);return}
  const m0=mana;use0(id);
  if(mana<m0)ready[id]=now+cdTime(id);
};

/* nút Nhảy / Bay: chạm lúc đứng đất = nhảy; chạm lúc đang ở trên không = bay; chạm lúc đang bay = hạ xuống */
const jb=document.getElementById('jumpBtn');
if(jb)jb.addEventListener('pointerdown',e=>{
  e.preventDefault();if(panelOpen)return;
  if(flyMode){flyMode=false;stopFlightHum();player.vy=2.5}
  else if(!player.ground&&mana>5){flyMode=true;player.vy=-3.8;playSfx('fly');startFlightHum()}
  else window.jumpReq=true;
});

/* cập nhật hiển thị mỗi khung hình */
const stick=document.getElementById('stick'),last={};
function loop(){
  const now=performance.now();
  stick.classList.toggle('fly',!!flyMode);
  for(const k in ID){
    const el=els[k];if(!el)continue;
    const rem=Math.max(0,ready[k]-now),tot=cdTime(k),cool=rem>0;
    const sec=cool?Math.ceil(rem/1000):0,deg=cool?Math.round(rem/tot*360):0;
    if(last[k+'d']!==deg){last[k+'d']=deg;el.querySelector('.cd').style.setProperty('--cd',deg+'deg')}
    if(last[k+'s']!==sec){last[k+'s']=sec;el.querySelector('.cdn').textContent=sec||'';el.classList.toggle('cooling',cool)}
    const sk=skillInfo[k],cost=Math.round(sk.cost*Math.max(.4,1-.2*(window.skillLv||0))),dim=mana<cost&&!cool;
    if(last[k+'m']!==dim){last[k+'m']=dim;el.classList.toggle('dim',dim)}
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();

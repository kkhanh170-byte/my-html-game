/* ==================== CÂY ĐẬU THẦN ==================== */
(function(){
const TREE_KEY='langque_ban18_tree';
const TREE_X=500;                 // vị trí cây trong làng (gần chỗ xuất phát) – đổi số này để dời cây
const TREE_SCALE=.8;               // độ to của cây khi vẽ
const ATLAS_SRC=DATA_TREE_ATLAS;
const RECTS=[[0, 185, 104, 90], [108, 127, 113, 148], [225, 85, 152, 190], [381, 50, 166, 225], [551, 33, 190, 242], [745, 31, 189, 244], [938, 15, 201, 260], [1143, 21, 208, 254], [1355, 16, 206, 259], [1565, 0, 203, 275]];
/* Bảng thông số: [tên, sản lượng tối đa, giây mọc 1 hạt, % hồi HP&Mana, giá nâng lên cấp này (vàng)] */
const TREE=[null,
 ['Mầm Đậu Non',2,60,15,0],
 ['Cây Đậu Mầm',3,55,22,40],
 ['Bụi Đậu Xanh',4,50,30,90],
 ['Cây Đậu Trưởng Thành',5,45,40,160],
 ['Cây Đậu Linh Khí',6,40,50,260],
 ['Cây Đậu Ngọc Bích',8,35,60,400],
 ['Linh Thụ Đậu Thần',10,30,70,600],
 ['Cổ Thụ Tiên Đậu',12,25,80,900],
 ['Thần Thụ Hoàng Kim',15,20,90,1300],
 ['Thánh Thụ Thần Đậu',20,15,100,1900]];
let T={lv:1,beans:0,prog:0,last:Date.now(),stock:{}};   // stock: {cấp: số hạt} đậu đã thu hoạch
function load(){try{const o=JSON.parse(localStorage.getItem(TREE_KEY)||'null');if(o){T.lv=Math.min(10,Math.max(1,o.lv|0||1));T.beans=Math.max(0,o.beans|0);T.prog=Math.max(0,+o.prog||0);T.last=+o.last||Date.now();T.stock={};for(const k in (o.stock||{})){const n=o.stock[k]|0;if(n>0&&+k>=1&&+k<=10)T.stock[k]=n}}}catch(e){}
  grow((Date.now()-T.last)/1000)}   // cây vẫn mọc đậu khi bạn tắt game (tối đa bằng sản lượng)
function save(){T.last=Date.now();try{localStorage.setItem(TREE_KEY,JSON.stringify(T))}catch(e){}}
function grow(sec){const d=TREE[T.lv];if(T.beans>=d[1]){T.prog=0;return}T.prog+=sec;while(T.prog>=d[2]&&T.beans<d[1]){T.prog-=d[2];T.beans++}if(T.beans>=d[1])T.prog=0}
/* Tính theo thời gian thực đã trôi qua (không mất nhịp khi tab bị tạm dừng), rồi đậu chín tự vào túi ở mọi nơi */
function tick(){const now=Date.now(),dt=Math.max(0,Math.min(86400*30,(now-T.last)/1000));grow(dt);if(T.beans>0)autoHarvest();else save()}
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
const stockTotal=()=>Object.values(T.stock).reduce((a,b)=>a+b,0);
const bestBean=()=>{for(let l=10;l>=1;l--)if(T.stock[l]>0)return l;return 0};

/* ---- ảnh cây ---- */
const atlas=new Image();atlas.src=ATLAS_SRC;

/* ---- giao diện nổi trên cây ---- */
const stage=document.querySelector('.stage'),ui=document.createElement('div');ui.id='treeUI';
ui.innerHTML='<div class="tinfo"></div><div class="trow"><button class="up" aria-label="Nâng cấp cây">⬆️</button></div><div class="tconf" hidden><span></span><button class="yes">Có</button><button class="no">Không</button></div>';
stage.appendChild(ui);
const tInfo=ui.querySelector('.tinfo'),bUp=ui.querySelector('.up'),tConf=ui.querySelector('.tconf'),bYes=ui.querySelector('.yes'),bNo=ui.querySelector('.no');
let lastTxt='';
function near(){return mapId==='village'&&Math.abs(player.x-TREE_X)<260}
let lastHarvest=0;
function autoHarvest(){
  const n=T.beans;if(n<=0)return;
  T.stock[T.lv]=(T.stock[T.lv]||0)+n;T.beans=0;T.prog=0;save();if(window.onBeanHarvest)window.onBeanHarvest(n);
  try{addFloat(player.x,-190,'🫘 +'+n+' Đậu thần vào túi','#8fffa0')}catch(e){}
  updateBeanBtn()}
function harvest(){
  if(T.beans<=0)return;
  const n=T.beans;T.stock[T.lv]=(T.stock[T.lv]||0)+n;T.beans=0;T.prog=0;save();if(window.onBeanHarvest)window.onBeanHarvest(n);
  addFloat(TREE_X,-170,'+'+n+' Đậu thần Lv.'+T.lv,'#8fffa0');tone(760,.1,'triangle',.05,200);setTimeout(()=>tone(980,.12,'triangle',.05,200),90);updateBeanBtn()}
function refreshUI(){
  if(!near()||panelOpen){ui.style.display='none';tConf.hidden=true;return}
  /* chạy đến gần cây là tự thu hoạch */
  if(T.beans>0&&Math.abs(player.x-TREE_X)<110&&performance.now()-lastHarvest>800){lastHarvest=performance.now();harvest()}
  const d=TREE[T.lv],full=T.beans>=d[1];
  ui.style.display='flex';
  const sx=(TREE_X-cam)/960*100,topY=438-TREE_SCALE*RECTS[T.lv-1][3]-10;
  ui.style.left=Math.max(20,Math.min(80,sx))+'%';ui.style.top=Math.max(14,topY/540*100)+'%';ui.style.transform='translate(-50%,-100%)';
  const txt='Lv.'+T.lv+' '+d[0]+'<br>🫘 '+T.beans+'/'+d[1]+' hạt'+(full?' (đầy)':' · +1 sau '+Math.max(0,Math.ceil(d[2]-T.prog))+'s');
  if(txt!==lastTxt){tInfo.innerHTML=txt;lastTxt=txt}
  if(T.lv>=10){bUp.textContent='⭐';bUp.disabled=true;tConf.hidden=true}
  else{const c=TREE[T.lv+1][4];bUp.textContent='⬆️';bUp.disabled=false;bUp.style.opacity=gold<c?.55:1}
}
function doUpgrade(){
  if(T.lv>=10)return;const c=TREE[T.lv+1][4];
  if(gold<c){noteMsg('Không đủ vàng để nâng cấp cây (cần '+c+' vàng)');return}
  gold-=c;T.lv++;save();try{saveGame()}catch(e){}
  addFx(TREE_X,-110,'ring');addFloat(TREE_X,-230,'Cây lên Lv.'+T.lv+'!','#ffd45a');
  noteMsg('🌳 Cây Đậu Thần đã lên cấp '+T.lv+': '+TREE[T.lv][0]);
  tone(523,.12,'sine',.06,0);setTimeout(()=>tone(784,.2,'sine',.06,0),120)}
bUp.addEventListener('click',()=>{
  if(T.lv>=10)return;
  if(!tConf.hidden){tConf.hidden=true;return}
  const c=TREE[T.lv+1][4];
  tConf.querySelector('span').textContent='Nâng lên Lv.'+(T.lv+1)+' ('+c+'🪙)?';tConf.hidden=false});
bYes.addEventListener('click',()=>{tConf.hidden=true;doUpgrade()});
bNo.addEventListener('click',()=>{tConf.hidden=true});

/* ---- vẽ cây trên canvas (chèn vào hàm vẽ làng) ---- */
let tAura=0;
function drawTree(){
  const sx=TREE_X-cam;if(sx<-250||sx>1210||!atlas.complete||!atlas.naturalWidth)return;
  const r=RECTS[T.lv-1],w=r[2]*TREE_SCALE,h=r[3]*TREE_SCALE,y=438,tt=performance.now()/1000;
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(sx,y-4,w*.38,9,0,0,7);ctx.fill();
  if(T.lv>=8){const g=ctx.createRadialGradient(sx,y-h*.55,10,sx,y-h*.55,h*.75);g.addColorStop(0,T.lv>=9?'rgba(255,240,150,.30)':'rgba(120,255,230,.28)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(sx-h,y-h*1.4,h*2,h*1.5)}
  const sway=T.lv>=3?Math.sin(tt*1.3)*.012:0;
  ctx.translate(sx,y);ctx.rotate(sway);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas,r[0],r[1],r[2],r[3],-w/2,-h,w,h);
  ctx.restore();
}
const kh=drawKameHouse;drawKameHouse=function(){drawTree();kh()};

/* ---- nút dùng nhanh: ĐẬU THẦN và THỊT ---- */
const POD='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 28"><path d="M3 20C10 3 34 -2 45 8 40 22 18 30 3 20Z" fill="#8fe06a" stroke="#2c6b2a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="15" cy="16" r="4.2" fill="#c9f59a" stroke="#3b8a35" stroke-width="1.5"/><circle cx="25" cy="13" r="4.2" fill="#c9f59a" stroke="#3b8a35" stroke-width="1.5"/><circle cx="35" cy="11" r="3.6" fill="#c9f59a" stroke="#3b8a35" stroke-width="1.5"/></svg>');
const qBean=document.getElementById('quickBean'),qMeat=document.getElementById('quickMeat');
qBean.querySelector('.qi').innerHTML='<img src="'+POD+'" alt="" style="height:24px">';
qMeat.querySelector('.qi').innerHTML='<img src="'+MS[ITEMS.meat.ic].u+'" alt="">';
function updateBeanBtn(){const n=stockTotal(),b=bestBean();qBean.querySelector('.qc').textContent=n;qBean.querySelector('small').textContent=b?'Đậu Lv.'+b:'Đậu thần';qBean.classList.toggle('empty',n<=0)}
function updateMeatBtn(){const n=potCount('meat');qMeat.querySelector('.qc').textContent=n;qMeat.classList.toggle('empty',n<=0)}
let lastBean=0,lastMeat=0;
qBean.addEventListener('click',()=>{
  if(panelOpen)return;const now=performance.now();if(now-lastBean<350)return;lastBean=now;
  const l=bestBean();if(!l){noteMsg('Hết Đậu Thần! Hãy ra cây ở góc vườn bên trái nhà Quy Lão để thu hoạch.');return}
  if(hp>=maxHp&&mana>=maxMana){noteMsg('HP và Mana đã đầy');return}
  const p=TREE[l][3]/100,ah=Math.round(maxHp*p),am=Math.round(maxMana*p);
  hp=Math.min(maxHp,hp+ah);mana=Math.min(maxMana,mana+am);
  T.stock[l]--;if(T.stock[l]<=0)delete T.stock[l];save();
  addFloat(player.x,-215,'+'+ah+' HP','#8fffa0');addFloat(player.x,-240,'+'+am+' Mana','#8fd8ff');
  addFx(player.x,player.y-90,'ring');tone(620,.12,'sine',.05,260);setTimeout(()=>tone(880,.16,'sine',.05,260),100);
  updateBeanBtn()});
qMeat.addEventListener('click',()=>{
  if(panelOpen)return;const now=performance.now();if(now-lastMeat<350)return;lastMeat=now;
  const i=bag.findIndex(b=>b.k==='meat');if(i<0){noteMsg('Hết thịt nướng! Hạ quái để nhặt thêm.');return}
  if(ITEMS.meat.use()){const b=bag[i];b.n--;if(b.n<=0){bag.splice(i,1);selIdx=-1}saveGame();updateMeatBtn()}});
/* cập nhật số thịt mỗi khi túi đồ thay đổi */
const _uq=updateQuick;updateQuick=function(){_uq();updateMeatBtn()};
window.updateQuick=updateQuick;

/* ---- hook vào vòng lặp game ---- */
const fr=frame;frame=function(now){fr(now);refreshUI()};
window.TreeAPI={levelUp(n){T.lv=Math.min(10,T.lv+n);save()},addStock(l,n){T.stock[l]=(T.stock[l]||0)+n;save();updateBeanBtn()}};
load();updateBeanBtn();updateMeatBtn();setInterval(updateMeatBtn,400);
})();

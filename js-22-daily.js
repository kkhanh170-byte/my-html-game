/* ===== BƯỚC 9a: nhiệm vụ ngẫu nhiên mỗi ngày ===== */
(function(){
const KEY='lq_daily_v1';
// [mã, loại quái, số lượng, tên, cấp cần, exp, vàng]
const POOL=[['a','any',20,'Hạ 20 quái bất kỳ',1,250,200],['r','rex',8,'Hạ 8 khủng long',1,180,150],['p','ptero',8,'Hạ 8 thằn lằn bay',3,260,180],
 ['e','elite',2,'Hạ 2 Tinh anh',6,600,350],['w','wyv',5,'Hạ 5 rồng bay',10,800,450],['n','nappa',1,'Đánh bại Boss Nappa',11,1200,800]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let D=null;
try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
function roll(){
  if(D&&D.day===today())return;
  const a=POOL.filter(q=>level>=q[4]),pick=[];
  while(pick.length<3&&a.length)pick.push(a.splice(Math.random()*a.length|0,1)[0][0]);
  D={day:today(),list:pick.map(id=>({id,c:0,ok:false}))};save();
}
const info=id=>POOL.find(q=>q[0]===id);
roll();

setInterval(()=>{
  roll();
  for(const m of mobs){
    if(aliveM(m)){m._d=false;continue}
    if(m._d)continue;m._d=true;
    for(const t of D.list){const q=info(t.id);
      if(t.ok||(q[1]!=='any'&&q[1]!==m.type))continue;
      if(++t.c>=q[2]){t.ok=true;gold+=q[6];gainExp(q[5],player.x);saveGame();noteMsg('🎁 Xong nhiệm vụ ngày: '+q[3]+' (+'+q[5]+' EXP, +'+q[6]+' vàng)')}
      save();
    }
  }
},200);

const html=window.questHTML,key=window.questKey;
window.questHTML=()=>(html?html():'')+'<div style="margin-top:6px"><b>📅 Nhiệm vụ hôm nay</b></div>'
  +D.list.map(t=>{const q=info(t.id);return '<div>'+(t.ok?'✅':'▫️')+' '+q[3]+' '+Math.min(t.c,q[2])+'/'+q[2]+' · '+q[6]+' vàng</div>'}).join('');
window.questKey=()=>(key?key():'')+D.list.map(t=>t.c).join()+D.day;
})();

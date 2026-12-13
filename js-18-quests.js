/* ===== BƯỚC 4: NPC, chuỗi nhiệm vụ, hộp thoại, phần thưởng ===== */
(function(){
const NAME={rex:'Khủng long',ptero:'Thằn lằn bay',wyv:'Rồng bay',elite:'Tinh anh',nappa:'Boss Nappa'};
// k: loại quái ('any' = con nào cũng được), n: số lượng, lv: cấp cần để nhận
const QS=[
 {t:'Bài tập đầu tiên',k:'any',n:5,lv:1,where:'Map Khủng Long',ex:80,g:50,it:'hp_m',say:['Chà, cháu tới rồi à?','Muốn học võ thì phải chăm luyện. Sang Map Khủng Long hạ 5 con quái cho ta xem!']},
 {t:'Săn khủng long',k:'rex',n:6,lv:2,where:'Map Khủng Long',ex:180,g:120,it:'mp_m',say:['Khá lắm!','Lũ khủng long đang phá ruộng của làng. Hạ 6 con giúp ta nhé.']},
 {t:'Kẻ trên trời',k:'ptero',n:5,lv:4,where:'Map Khủng Long',ex:320,g:200,it:'crystal',say:['Giờ tập đánh trên không.','Đẩy cần lên để bay, hạ 5 con thằn lằn bay.']},
 {t:'Thử thách Tinh anh',k:'elite',n:2,lv:6,where:'Rừng Cổ Thụ (cấp 5+)',ex:600,g:400,it:'hp_l',say:['Cháu đã đủ sức vào Rừng Cổ Thụ.','Hạ 2 con Tinh anh. Nhớ dùng Kamehameha!']},
 {t:'Rồng ở hẻm núi',k:'wyv',n:8,lv:10,where:'Hẻm Núi Mây (cấp 10+)',ex:900,g:600,it:'mp_l',say:['Hẻm Núi Mây có lũ rồng bay rất dữ.','Hạ 8 con rồi về gặp ta.']},
 {t:'Đánh bại Nappa',k:'nappa',n:1,lv:11,where:'Rừng Cổ Thụ hoặc Hẻm Núi Mây',ex:1500,g:1000,it:'crystal',say:['Một kẻ ngoài hành tinh đã xuất hiện!','Chỉ cháu mới cản được hắn. Đánh bại Nappa đi!']}
];
const DAILY={t:'Giữ bình yên cho làng',k:'any',n:15,lv:1,where:'Nơi nào cũng được',ex:300,g:200,it:'hp_m',say:['Quái vẫn còn nhiều lắm.','Hạ thêm 15 con nhé, ta có thưởng.']};
const KEY='lq_quest_v1';let S={i:0,on:false,c:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const q=()=>QS[S.i]||DAILY,done=()=>S.on&&S.c>=q().n;
const itemName=k=>(typeof ITEMS!=='undefined'&&ITEMS[k])?ITEMS[k].n:'';
const reward=x=>x.ex+' EXP, '+x.g+' vàng'+(itemName(x.it)?', '+itemName(x.it):'');
window.questKey=()=>[S.i,S.on,S.c,level].join();
window.questHTML=()=>{const x=q(),st=!S.on?'Gặp Quy Lão để nhận':done()?'✅ Xong! Về gặp Quy Lão':'Tiến độ '+S.c+'/'+x.n;
  return '<div><b>'+x.t+'</b></div><div>Điều kiện: cấp '+x.lv+'+</div><div>Hạ '+x.n+' '+(NAME[x.k]||'quái')+' – '+x.where+'</div><div>Thưởng: '+reward(x)+'</div><div>'+st+'</div>'+(window.trainTip?'<div>💡 Luyện cấp: '+trainTip()+'</div>':'')};

/* ---- hộp thoại ---- */
const st=document.createElement('style');
st.textContent='#qDlg{position:absolute;left:3%;right:3%;bottom:3%;z-index:20;background:#1d2b30f2;border:2px solid #e3b95c;border-radius:14px;padding:8px 10px;color:#fff;font-size:13px;line-height:1.35}#qDlg b{color:#ffd45a}#qDlg p{margin:4px 0 6px}#qDlg div{display:flex;justify-content:flex-end;gap:6px}#qDlg button{font:800 12px "Baloo 2",sans-serif;border:0;border-radius:10px;padding:5px 14px;background:#f6efd9;color:#3a2a08}';
document.head.appendChild(st);
const dlg=document.createElement('div');dlg.id='qDlg';dlg.hidden=true;document.querySelector('.stage').appendChild(dlg);
let lines=[],li=0,after=null;
function show(){const last=li>=lines.length-1;
  dlg.innerHTML='<b>🐢 Quy Lão</b><p>'+lines[li]+'</p><div>'+(questStage>=1?'<button data-a="ball">🔮 Ngọc rồng</button>':'')+(last?'<button data-a="close">Đóng</button>':'<button data-a="skip">Bỏ qua</button><button data-a="next">Tiếp</button>')+'</div>'}
function open(l,fn){lines=l;li=0;after=fn||null;dlg.hidden=false;show()}
dlg.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;e.preventDefault();
  const a=b.dataset.a;if(a==='ball'){dlg.hidden=true;after=null;dragonTalk()}else if(a==='next'){li++;show()}else if(a==='skip'){li=lines.length-1;show()}else{dlg.hidden=true;const f=after;after=null;if(f)f()}});

const dragonTalk=talkToRoshi;
talkToRoshi=function(){
  if(!dlg.hidden)return;
  const x=q();if(questStage<2)questStage=2;
  if(done()){
    open(['Làm tốt lắm!','Phần thưởng của cháu: <b>'+reward(x)+'</b>.'],()=>{
      gold+=x.g;gainExp(x.ex,player.x);
      if(itemName(x.it)&&!addItem(x.it))noteMsg('Túi đầy, không nhận được '+itemName(x.it));
      if(S.i<QS.length)S.i++;S.on=false;S.c=0;save();saveGame()});
  }else if(S.on)open(['Cháu mới được '+S.c+'/'+x.n+'. Cố lên! Luyện tại <b>'+x.where+'</b>.']);
  else if(level<x.lv)open(['Cháu cần đạt cấp '+x.lv+' rồi hãy quay lại. Cứ đánh quái ở Map Khủng Long để lên cấp.']);
  else open([...x.say,'<b>'+x.t+'</b><br>Thưởng: '+reward(x)],()=>{S.on=true;S.c=0;save()});
};

/* ---- đếm quái bị hạ ---- */
setInterval(()=>{
  for(const m of mobs){
    if(aliveM(m)){m._q=false;continue}
    if(m._q)continue;m._q=true;
    const x=q();if(S.on&&S.c<x.n&&(x.k==='any'||m.type===x.k)){S.c++;save();if(S.c>=x.n)noteMsg('✅ Xong nhiệm vụ! Về gặp Quy Lão nhận thưởng.')}
  }
  if(mapId!=='village')dlg.hidden=true;
},200);

/* ---- Quy Lão đi lại, tự bắt chuyện ---- */
let off=0,t=0,chat=0;
const CHAT=['Trời hôm nay đẹp quá!','Tập luyện chưa đấy, nhóc?','Lại đây, ta có việc nhờ.'];
const dn=drawNpc;
drawNpc=function(x){
  const d=Math.abs(player.x-npcX);
  if(d>170&&dlg.hidden){t+=.012;off=Math.sin(t)*50}
  dn(x+off);
  const now=performance.now();if(d>190&&d<450&&now>chat&&!talk){chat=now+14000;say(CHAT[Math.random()*CHAT.length|0],200)}
};

/* ---- dòng nhiệm vụ dưới màn hình ---- */
const fr=frame;
frame=function(now){fr(now);if(dialogueTicks<=0){const x=q();
  questLine.textContent='📜 '+x.t+': '+(!S.on?'gặp Quy Lão để nhận':done()?'về gặp Quy Lão nhận thưởng':S.c+'/'+x.n+' – '+x.where)}};
})();

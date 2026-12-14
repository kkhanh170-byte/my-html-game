/* ===== js-00: KHÓA PHIÊN BẢN SAVE + SAO LƯU RA MÃ VĂN BẢN =====
   File này nạp ĐẦU TIÊN (trước mọi file khác) để nâng cấp save cũ TRƯỚC khi game đọc dữ liệu.
   Không phụ thuộc file nào khác. Khi đổi cấu trúc save sau này:
     1) tăng CUR lên 1 số
     2) thêm hàm vào MIG[số_cũ] để biến đổi dữ liệu cũ (xem MIG[1] làm mẫu)
   Dữ liệu cũ luôn được chụp lại trước khi nâng cấp (khóa lq_bk_premig). */
(function(){
'use strict';
const CUR=7,VER_KEY='lq_save_ver',MAIN='langque_ban14_save';
/* khóa thuộc game (cùng github.io có thể có game khác nên chỉ lấy theo tiền tố) */
const isGame=k=>/^(langque_|lq_|orbs7$)/.test(k)&&!/^lq_bk_/.test(k)&&k!==VER_KEY;
const ls={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}},
  keys(){try{return Object.keys(localStorage)}catch(e){return[]}}
};
const parse=s=>{try{return JSON.parse(s)}catch(e){return null}};
const collect=()=>{const d={};ls.keys().filter(isGame).forEach(k=>{const v=ls.get(k);if(v!=null)d[k]=v});return d};
const mainOf=d=>{const o=parse(d[MAIN]);return o&&typeof o==='object'?o:null};
const lvOf=d=>{const o=mainOf(d);return o?Math.max(0,o.level|0):0};
const scoreOf=d=>{const o=mainOf(d);return o?(Math.max(0,o.level|0))*1e6+Math.min(Math.max(0,+o.exp||0),999999):0};
const fmt=t=>{try{return new Date(t).toLocaleString('vi-VN')}catch(e){return ''}};

/* ---- NÂNG CẤP SAVE: MIG[v] biến dữ liệu phiên bản v thành v+1 ---- */
const MIG={
  2:d=>{}, /* v3: thêm khóa lq_ssj, dữ liệu cũ giữ nguyên */
  3:d=>{}, /* v4: thêm khóa lq_train */
  4:d=>{ /* v5: nhớ vĩnh viễn là đã từng ước Rồng Thần */
    const K='langque_ban18_dragon',o=parse(d[K]);
    if(o&&((o.w&&(o.w.pow>0||o.w.skill>0||o.w.ss))||o.cool>0)){o.wished=true;d[K]=JSON.stringify(o)}
  },
  6:d=>{}, /* v7: thêm khóa lq_thap */
  5:d=>{ /* v6: lq_ssj thêm điểm nộ tích trữ (r) */
    const o=parse(d.lq_ssj);if(o&&typeof o==='object'&&o.r==null){o.r=0;d.lq_ssj=JSON.stringify(o)}
  },
  1:d=>{ /* v1 -> v2: sửa kiểu dữ liệu thiếu/sai trong save chính, KHÔNG xóa gì */
    const o=mainOf(d);if(!o)return;
    if(!Array.isArray(o.bag))o.bag=[];
    if(!o.equip||typeof o.equip!=='object')o.equip={};
    if(!o.quick||typeof o.quick!=='object')o.quick={};
    d[MAIN]=JSON.stringify(o);
  }
};
function migrate(d,from){for(let v=from;v<CUR;v++){if(MIG[v]){try{MIG[v](d)}catch(e){}}}return d}

/* ---- ẢNH CHỤP TỰ ĐỘNG ---- */
const snapOf=d=>({t:Date.now(),v:CUR,s:scoreOf(d),lv:lvOf(d),d});
const saveSnap=(key,d)=>ls.set(key,JSON.stringify(snapOf(d)));
const readSnap=key=>{const o=parse(ls.get(key));return o&&o.d&&typeof o.d==='object'?o:null};
const SNAPS=[['lq_bk_best','Bản tự động tốt nhất'],['lq_bk_start','Bản lúc mở game gần nhất'],['lq_bk_prerestore','Bản trước lần khôi phục cuối'],['lq_bk_premig','Bản trước lần nâng cấp save']];

/* ---- KHỞI ĐỘNG: nâng cấp save cũ + chụp bản dự phòng ---- */
let lost=null;
(function boot(){
  const ver=+ls.get(VER_KEY)||1;           /* chưa có khóa = save cũ = v1 */
  const cur=collect();
  if(ver>CUR)return;                        /* save của bản game mới hơn: không đụng vào */
  if(ver<CUR&&Object.keys(cur).length){
    saveSnap('lq_bk_premig',cur);
    const before=JSON.stringify(cur);
    migrate(cur,ver);
    if(JSON.stringify(cur)!==before)for(const k in cur)ls.set(k,cur[k]);
  }
  ls.set(VER_KEY,String(CUR));
  const best=readSnap('lq_bk_best'),sc=scoreOf(cur);
  if(best&&best.s>0&&lvOf(cur)<(best.lv|0))lost=best;   /* save hiện tại thấp hơn bản tốt nhất => nghi bị reset */
  if(sc>0){
    saveSnap('lq_bk_start',cur);
    if(!best||sc>=best.s)saveSnap('lq_bk_best',cur);
  }
})();
/* cập nhật bản tốt nhất mỗi 30 giây (chỉ khi tiến trình không thấp hơn) */
setInterval(()=>{const d=collect(),sc=scoreOf(d);if(sc<=0)return;const b=readSnap('lq_bk_best');if(!b||sc>=b.s)saveSnap('lq_bk_best',d)},30000);

/* ---- MÃ SAO LƯU ---- */
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')}
function encode(d){const b=btoa(unescape(encodeURIComponent(JSON.stringify({v:CUR,t:Date.now(),d}))));return'LQ1.'+hash(b)+'.'+b}
function decode(str){
  str=String(str||'').replace(/\s+/g,'');
  const m=/^LQ1\.([0-9a-f]{8})\.([A-Za-z0-9+\/=]+)$/.exec(str);
  if(!m)throw'Mã không đúng định dạng (phải bắt đầu bằng LQ1.)';
  if(hash(m[2])!==m[1])throw'Mã bị thiếu hoặc sai ký tự, hãy sao chép lại đủ toàn bộ';
  let o;try{o=JSON.parse(decodeURIComponent(escape(atob(m[2]))))}catch(e){throw'Không đọc được nội dung mã'}
  if(!o||typeof o.d!=='object'||!o.d)throw'Mã không có dữ liệu';
  if((o.v|0)>CUR)throw'Mã này từ phiên bản game mới hơn, hãy cập nhật game trước';
  if(!o.d[MAIN])throw'Mã không có tiến trình nhân vật';
  return o;
}
function restore(src){   /* src: {v,d} */
  const d=migrate(Object.assign({},src.d),(src.v|0)||1);
  const now=collect();if(Object.keys(now).length)saveSnap('lq_bk_prerestore',now);
  ls.keys().filter(isGame).forEach(k=>ls.del(k));
  for(const k in d)if(isGame(k)&&typeof d[k]==='string')ls.set(k,d[k]);
  ls.set(VER_KEY,String(CUR));
  /* chặn game ghi đè (cây đậu tự lưu mỗi giây) trong lúc tải lại trang */
  try{Storage.prototype.setItem=function(){};Storage.prototype.removeItem=function(){}}catch(e){}
  location.reload();
}

/* ---- GIAO DIỆN ---- */
const css=document.createElement('style');
css.textContent='#bkOv{position:fixed;inset:0;z-index:99999;background:#000a;display:none;align-items:center;justify-content:center;padding:12px;font-family:inherit}'+
'#bkOv.on{display:flex}#bkBox{background:#fffaf0;color:#3a2a08;border-radius:14px;width:100%;max-width:420px;max-height:92vh;overflow:auto;padding:14px;box-shadow:0 6px 0 #0005;font-size:14px}'+
'#bkBox h3{margin:0 0 6px;font-size:17px}#bkBox h4{margin:12px 0 4px;font-size:14px}#bkBox p{margin:4px 0;font-size:12.5px;color:#6a5522}'+
'#bkBox textarea{width:100%;box-sizing:border-box;height:78px;font:11px monospace;border:2px solid #d9c690;border-radius:8px;padding:6px;background:#fff;color:#333;resize:none}'+
'#bkBox button{border:2px solid #b8a15a;background:#f6e7b4;color:#3a2a08;font:inherit;font-weight:800;border-radius:10px;padding:8px 10px;margin:4px 4px 0 0;touch-action:manipulation}'+
'#bkBox button.ok{background:#7bc96f;border-color:#4a9a40}#bkBox button.warn{background:#ffb4a0;border-color:#d4664a}'+
'#bkBox .row{display:flex;gap:6px;align-items:center;justify-content:space-between;border-top:1px dashed #d9c690;padding:6px 0}#bkBox .row small{display:block;color:#7a6a3a}'+
'#bkMsg{min-height:18px;font-weight:700;margin-top:6px}#bkWarn{position:fixed;left:8px;right:8px;top:8px;z-index:99998;background:#fff3cd;color:#5a3d00;border:2px solid #e0a800;border-radius:10px;padding:8px 10px;font-size:13px;display:none;box-shadow:0 3px 0 #0004}'+
'#bkWarn button{border:2px solid #b8860b;background:#ffd666;font:inherit;font-weight:800;border-radius:8px;padding:5px 9px;margin:6px 6px 0 0}';
document.head.appendChild(css);

const ov=document.createElement('div');ov.id='bkOv';
ov.innerHTML='<div id="bkBox"><h3>💾 Sao lưu tiến trình</h3>'+
'<p>Mã sao lưu chứa toàn bộ nhân vật, túi đồ, nhiệm vụ, thợ rèn, cây đậu, ngọc rồng... Hãy dán mã vào Ghi chú/Zalo để giữ.</p>'+
'<button class="ok" id="bkCopy">📋 Sao chép mã</button><button id="bkShow">👁 Hiện mã</button>'+
'<textarea id="bkOut" readonly style="display:none" aria-label="Mã sao lưu"></textarea>'+
'<h4>📥 Khôi phục từ mã</h4><textarea id="bkIn" placeholder="Dán mã LQ1.... vào đây" aria-label="Dán mã"></textarea>'+
'<button class="warn" id="bkRestore">Khôi phục</button>'+
'<div id="bkMsg"></div><h4>🕒 Bản tự động trong máy</h4><div id="bkList"></div>'+
'<div style="text-align:right;margin-top:8px"><button id="bkClose">Đóng</button></div></div>';
document.body.appendChild(ov);
const $=id=>document.getElementById(id);
const msg=(t,bad)=>{const m=$('bkMsg');m.textContent=t||'';m.style.color=bad?'#c0392b':'#2e7d32'};
['keydown','keyup','keypress'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation()));

let armed=null,armT=0;
function arm(btn,label,fn){   /* bấm 2 lần trong 4 giây để xác nhận */
  if(armed===btn){clearTimeout(armT);armed=null;fn();return}
  if(armed){armed.textContent=armed.dataset.t}
  armed=btn;btn.dataset.t=btn.textContent;btn.textContent=label;
  clearTimeout(armT);armT=setTimeout(()=>{if(armed===btn){btn.textContent=btn.dataset.t;armed=null}},4000);
}
function renderList(){
  const box=$('bkList');box.innerHTML='';let n=0;
  SNAPS.forEach(([key,name])=>{
    const s=readSnap(key);if(!s||!s.d[MAIN])return;n++;
    const r=document.createElement('div');r.className='row';
    r.innerHTML='<div>'+name+'<small>Lv '+(s.lv|0)+' · '+fmt(s.t)+'</small></div>';
    const b=document.createElement('button');b.textContent='Khôi phục';
    b.onclick=()=>arm(b,'Bấm lần nữa',()=>restore(s));
    r.appendChild(b);box.appendChild(r);
  });
  if(!n)box.innerHTML='<p>Chưa có bản tự động nào.</p>';
}
function openDlg(){
  $('bkOut').style.display='none';$('bkOut').value='';$('bkIn').value='';msg('');renderList();ov.classList.add('on');
}
function copyText(t){
  const out=$('bkOut');out.value=t;out.style.display='block';
  const done=()=>msg('✅ Đã sao chép! Dán vào nơi an toàn để giữ.');
  const fb=()=>{try{out.focus();out.select();out.setSelectionRange(0,t.length);if(document.execCommand('copy'))done();else msg('Hãy nhấn giữ vào ô mã để tự sao chép.',1)}catch(e){msg('Hãy nhấn giữ vào ô mã để tự sao chép.',1)}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();
}
$('bkCopy').onclick=()=>{const d=collect();if(!d[MAIN]){msg('Chưa có dữ liệu để sao lưu (hãy chơi một lúc).',1);return}copyText(encode(d))};
$('bkShow').onclick=()=>{const d=collect();if(!d[MAIN]){msg('Chưa có dữ liệu để sao lưu.',1);return}const o=$('bkOut');o.value=encode(d);o.style.display='block'};
$('bkRestore').onclick=function(){
  let o;try{o=decode($('bkIn').value)}catch(e){msg('❌ '+e,1);return}
  msg('Mã hợp lệ: Lv '+lvOf(o.d)+' · '+fmt(o.t)+'. Bấm "Khôi phục" lần nữa để xác nhận (tiến trình hiện tại sẽ bị thay thế).');
  arm(this,'Bấm lần nữa để xác nhận',()=>restore(o));
};
$('bkClose').onclick=()=>ov.classList.remove('on');
ov.addEventListener('pointerdown',e=>{if(e.target===ov)ov.classList.remove('on')});

/* nút 💾 ở góc phải trên */
const stage=document.querySelector('.stage'),btn=document.createElement('button');
btn.id='saveBtn';btn.className='icon-btn';btn.textContent='💾';btn.setAttribute('aria-label','Sao lưu tiến trình');
btn.onclick=openDlg;
/* đặt dưới nút âm thanh (góc phải trên có minimap nên không nhét cạnh nút âm thanh được) */
btn.style.cssText='position:absolute;right:1.6%;top:calc(2.5% + 46px);z-index:6;border:2px solid #f6efd9cc;font-weight:800;color:#3a2a08;background:#f6efd9e6;box-shadow:0 3px 0 #0006;touch-action:manipulation';
if(stage)stage.appendChild(btn);else{btn.style.cssText+=';position:fixed;top:8px;right:8px;z-index:9999';document.body.appendChild(btn)}

/* cảnh báo nếu save hiện tại thấp hơn bản tự động tốt nhất (nghi bị reset) */
if(lost){
  const w=document.createElement('div');w.id='bkWarn';
  w.innerHTML='⚠️ Tiến trình hiện tại (Lv '+lvOf(collect())+') thấp hơn bản tự động (Lv '+(lost.lv|0)+', '+fmt(lost.t)+'). Nếu bị mất tiến trình, hãy khôi phục.<br><button id="bkW1">Xem &amp; khôi phục</button><button id="bkW2">Bỏ qua</button>';
  document.body.appendChild(w);w.style.display='block';
  $('bkW1').onclick=()=>{w.style.display='none';openDlg()};
  $('bkW2').onclick=()=>{w.style.display='none'};
}
window.LQBackup={version:CUR,export:()=>encode(collect())};
})();

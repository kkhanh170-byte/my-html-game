/* ===== BƯỚC 9b: hang bí mật trên cao (phải bay tới), mỗi hang 1 rương mỗi ngày ===== */
(function(){
const KEY='lq_cave_v1';let opened={},inside=false,away=true;
try{opened=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const today=()=>new Date().toDateString();
const caveX=()=>Math.round(world*.62);
const st=document.createElement('style');
st.textContent='#cave{position:absolute;inset:0;z-index:25;background:radial-gradient(circle at 50% 40%,#5a4632,#140e0a 75%);color:#ffe9b0;text-align:center;padding:10px;font:700 13px "Baloo 2",sans-serif;border-radius:inherit}#cave div{display:flex;justify-content:center;gap:18px;margin:12px 0}#cave button{font:800 13px "Baloo 2",sans-serif;border:0;border-radius:10px;padding:5px 14px;background:#f6efd9;color:#3a2a08}#cave button.ch{font-size:40px;background:none}';
document.head.appendChild(st);
const box=document.createElement('div');box.id='cave';box.hidden=true;document.querySelector('.stage').appendChild(box);
function prize(){
  const r=Math.random();
  if(r<.2){const d=Math.round(maxHp*.3);hp=Math.max(1,hp-d);return '💥 Rương bẫy! Mất '+d+' máu.'}
  const g=150+level*30;gold+=g;gainExp(100+level*25,player.x);
  const k=['hp_l','mp_l','crystal'][Math.random()*3|0],got=addItem(k);
  return '✨ Kho báu! +'+g+' vàng, +EXP'+(got?', +'+ITEMS[k].n:' (túi đầy)');
}
function show(msg){box.innerHTML='🕳️ Hang bí mật'+(msg?'<p>'+msg+'</p><button data-a="out">Ra ngoài</button>':'<p>Chọn một rương. Coi chừng bẫy!</p><div>'+'<button class="ch" data-a="chest">🧰</button>'.repeat(3)+'</div><button data-a="out">Ra ngoài</button>')}
box.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;e.preventDefault();
  if(b.dataset.a==='out'){box.hidden=true;inside=false;return}
  const id=world;if(opened[id]===today())return;opened[id]=today();try{localStorage.setItem(KEY,JSON.stringify(opened))}catch(_){}
  const m=prize();saveGame();tone(520,.4,'triangle',.07,500);show(m)});

const fr=frame;
frame=function(now){
  fr(now);if(mapId!=='dino'){box.hidden=true;inside=false;return}
  const x=caveX()-cam,h=-player.y,near=Math.abs(player.x-caveX())<55&&h>140&&h<270;
  if(!near)away=true;
  if(x>-90&&x<ctx.canvas.width+90){
    const y=430-200;ctx.save();ctx.globalAlpha=near?.6:1;
    ctx.fillStyle='#6b4a33';ctx.beginPath();ctx.ellipse(x,y,62,48,0,0,6.283);ctx.fill();
    ctx.fillStyle='#140c08';ctx.beginPath();ctx.ellipse(x,y+8,32,32,0,3.1416,6.283);ctx.rect(x-32,y+8,64,22);ctx.fill();
    ctx.fillStyle='#4f8a3a';ctx.fillRect(x-50,y-46,100,9);
    if(opened[world]!==today()){ctx.fillStyle='#ffe135';ctx.globalAlpha=.5+.5*Math.sin(now/200);ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('✦',x,y+16)}
    ctx.restore();
  }
  if(near&&away&&!inside){away=false;inside=true;autoMode=false;const a=document.getElementById('h2Auto');if(a)a.classList.remove('on');stickX=stickY=0;box.hidden=false;
    show(opened[world]===today()?'Rương hôm nay đã mở. Mai quay lại nhé!':'')}
};
})();

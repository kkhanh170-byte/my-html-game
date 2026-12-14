/* ===== Bí cảnh: bay vào cửa hang, hạ hết quái canh rồi mở hòm; mỗi map 1 bí cảnh, 30 phút xuất hiện lại ===== */
(function(){
const KEY='lq_cave_v2',CD=30*60*1000;let used={},R=null;
try{used=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const caveX=()=>Math.round(world*.62),ready=()=>Date.now()-(used[world]||0)>CD;
const out=document.createElement('button');out.textContent='🚪 Rời bí cảnh';out.hidden=true;
out.style.cssText='position:absolute;right:3%;bottom:4%;z-index:25;border:0;border-radius:10px;padding:4px 12px;font:800 12px "Baloo 2",sans-serif;background:#f6efd9;color:#3a2a08';
document.querySelector('.stage').appendChild(out);
function enter(){
  used[world]=Date.now();try{localStorage.setItem(KEY,JSON.stringify(used))}catch(e){}
  const cx=Math.max(600,Math.min(world-600,caveX()));
  const types=level<6?['rex','rex','ptero','rex']:world===4600?['ptero','wyv','ptero','elite']:['rex','ptero','rex','elite'];
  R={cx,saved:mobs.slice(),map:mapId,world};
  mobs=types.map((t,i)=>{const m=makeMob(t,cx+[-420,-220,240,420][i]);m.realm=true;return m});
  drops=[];window.inRealm=true;out.hidden=false;noteMsg('🌀 Vào bí cảnh! Hạ hết quái canh để mở hòm.');
}
function leave(){
  if(R&&mapId===R.map&&world===R.world&&mobs.some(m=>m.realm))mobs=R.saved;
  R=null;window.inRealm=false;out.hidden=true;
}
out.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();leave()});

/* Auto dùng: hạ hết quái canh thì trả về vị trí hòm */
window.caveChest=()=>R&&!mobs.some(aliveM)?R.cx:null;

const fr=frame;
frame=function(now){
  fr(now);
  if(!R){
    if(mapId!=='dino'||window.inThap||!ready())return;                        // đã vào rồi thì cửa hang biến mất
    const x=caveX()-cam,h=-player.y,y=230;
    if(x>-90&&x<ctx.canvas.width+90){ctx.save();
      ctx.fillStyle='#6b4a33';ctx.beginPath();ctx.ellipse(x,y,62,48,0,0,6.283);ctx.fill();
      ctx.fillStyle='#2a1145';ctx.beginPath();ctx.ellipse(x,y+8,32,32,0,3.1416,6.283);ctx.rect(x-32,y+8,64,22);ctx.fill();
      ctx.fillStyle='#4f8a3a';ctx.fillRect(x-50,y-46,100,9);
      ctx.globalAlpha=.5+.5*Math.sin(now/200);ctx.fillStyle='#ffe135';ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('✦',x,y+16);ctx.restore()}
    if(Math.abs(player.x-caveX())<55&&h>140&&h<270)enter();
    return;
  }
  // chết hoặc chuyển map -> huỷ bí cảnh
  if(mapId!==R.map||world!==R.world||!mobs.some(m=>m.realm)){leave();return}
  player.x=Math.max(R.cx-520,Math.min(R.cx+520,player.x));
  let left=0;for(const m of mobs){if(aliveM(m))left++;else m.home=player.x}   // không cho quái canh hồi sinh
  ctx.save();ctx.textAlign='center';
  ctx.fillStyle='rgba(50,10,90,.22)';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  const x=R.cx-cam;ctx.fillStyle='#000';ctx.font='48px sans-serif';ctx.fillText('🧰',x,428);
  if(left){ctx.font='20px sans-serif';ctx.fillText('🔒',x,380)}
  ctx.font='800 16px "Baloo 2",sans-serif';ctx.fillStyle='#fff';ctx.fillText(left?'BÍ CẢNH · còn '+left+' quái canh':'Hòm đã mở khoá, lại gần để nhận!',ctx.canvas.width/2,416);
  ctx.restore();
  if(!left&&Math.abs(player.x-R.cx)<50&&player.y>-90){
    const g=200+level*30;gold+=g;gainExp(150+level*25,player.x);
    const k=['hp_l','mp_l','crystal'][Math.random()*3|0],got=addItem(k);
    if(Math.random()<.3&&window.giveBall)giveBall(1+(Math.random()*7|0));
    saveGame();tone(520,.4,'triangle',.07,500);noteMsg('✨ Kho báu: +'+g+' vàng, +EXP'+(got?', +'+ITEMS[k].n:' (túi đầy)'));leave();
  }
};
})();

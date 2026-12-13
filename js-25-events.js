/* ===== BƯỚC 9d + 7: sự kiện Rồng Thần, boss xâm chiếm, kho báu (gắn với ngọc rồng) ===== */
(function(){
let wait=60,boss=null,chest=null,bless=0,sky=0;
const missing=()=>1+(Math.random()*7|0);
const ball=msg=>window.giveBall&&giveBall(missing(),msg);
const ex=gainExp;
gainExp=function(n,x){ex(bless>0?n*2:n,x)};
const EV=[
 ()=>{ if(level<6)return false;                                   // boss xâm chiếm
   boss=makeMob('nappa',Math.min(world-200,player.x+550));const hpx=300+level*140;boss.hp=boss.max=hpx;
   boss.T={...boss.T,name:'Lv.'+level+' Kẻ Xâm Lăng',hp:hpx};boss.once=true;mobs.push(boss);noteMsg('🚨 Kẻ Xâm Lăng tấn công! Hạ hắn để lấy ngọc rồng.');return true},
 ()=>{chest={x:Math.max(120,Math.min(world-200,player.x+(Math.random()<.5?-1:1)*420))};noteMsg('💰 Kho báu vừa rơi xuống map! Tìm rương vàng.');return true},
 ()=>{sky=420;bless=3600;hp=maxHp;mana=maxMana;noteMsg('🐉 Rồng Thần xuất hiện: hồi đầy máu, mana và x2 EXP trong 1 phút!');tone(110,1.2,'sawtooth',.07,300);return true}
];
window.fireEvent=i=>EV[i]();
setInterval(()=>{
  if(document.hidden||mapId!=='dino'||window.inRealm){return}
  if(boss&&!aliveM(boss)&&mobs.includes(boss)){boss=null;gold+=500;saveGame();ball('🏆 Đẩy lùi Kẻ Xâm Lăng! +500 vàng và 1 viên ngọc rồng.')}
  if(boss&&!mobs.includes(boss))boss=null;
  if(--wait<=0&&!boss&&!chest&&!bless){wait=EV[Math.random()*3|0]()?240:20}
},1000);

const fr=frame;let prev=0;
frame=function(now){
  fr(now);const dt=Math.min(3,(now-prev)/16.7||1);prev=now;
  if(bless>0)bless-=dt;if(bless<0)bless=0;
  if(mapId!=='dino'){chest=null;sky=0;return}
  ctx.save();ctx.textAlign='center';
  if(sky>0){sky-=dt;ctx.globalAlpha=Math.min(.35,sky/200);ctx.fillStyle='#081030';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.globalAlpha=Math.min(1,sky/100);ctx.font='150px sans-serif';ctx.fillStyle='#000';ctx.fillText('🐉',ctx.canvas.width/2+Math.sin(now/300)*90,200)}
  if(chest){const x=chest.x-cam;ctx.globalAlpha=1;ctx.font='44px sans-serif';ctx.fillStyle='#000';ctx.fillText('🧰',x,428);ctx.font='20px sans-serif';ctx.fillText('✨',x,372+Math.sin(now/200)*6);
    if(Math.abs(player.x-chest.x)<45&&player.y>-90){chest=null;const g=200+level*25;gold+=g;gainExp(150+level*20,player.x);
      if(Math.random()<.5)ball('💰 Kho báu: +'+g+' vàng và 1 viên ngọc rồng!');else noteMsg('💰 Kho báu: +'+g+' vàng!');saveGame()}}
  if(bless>0){ctx.globalAlpha=1;ctx.font='800 16px "Baloo 2",sans-serif';ctx.fillStyle='#8a4b00';ctx.fillText('✨ x2 EXP '+Math.ceil(bless/60)+'s',ctx.canvas.width/2,418)}
  ctx.restore();
};
})();

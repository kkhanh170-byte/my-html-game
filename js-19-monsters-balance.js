/* ===== BƯỚC 5: cấp quái, biến thể theo map, cân bằng, boss pha 2 ===== */
(function(){
// [cấp, máu, exp, hệ số sát thương]
const tune=(T,lv,hp,exp,k,name)=>Object.assign(T,{lv,hp,exp,name:'Lv.'+lv+' '+(name||T.name),atk:T.atk.map(a=>({...a,dmg:Math.round(a.dmg*k)}))});
const forest={...MT.rex,spd:2},cloud={...MT.ptero,spd:2.8};
tune(forest,6,180,70,2,'Khủng long rừng');tune(cloud,10,260,115,2.8,'Dực long mây');
tune(MT.rex,2,70,30,1);tune(MT.ptero,4,95,48,1.4);tune(MT.elite,6,450,220,1.15);tune(MT.wyv,10,700,340,1.9);tune(MT.nappa,12,2400,1200,1.1);

const mk=makeMob;
makeMob=function(type,x){
  const m=mk(type,x);
  const v=world===4200&&type==='rex'?forest:world===4600&&type==='ptero'?cloud:null;   // Rừng Cổ Thụ / Hẻm Núi Mây
  if(v){m.T=v;m.hp=m.max=v.hp;m.tint=v===forest?'hue-rotate(-70deg) saturate(1.6)':'hue-rotate(160deg) brightness(1.15)'}
  return m;
};

const dmg=damageMob;
damageMob=function(m,d,crit){
  const T=m.T,over=level-T.lv;
  // quái thấp hơn mình quá 5 cấp chỉ cho một nửa EXP
  if(over>5){m.T={...T,exp:Math.round(T.exp/2)};dmg(m,d,crit);m.T=T}else dmg(m,d,crit);
  if(m.T.boss&&!m.p2&&m.hp>0&&m.hp<=m.max/2){
    m.p2=true;
    m.T={...m.T,name:'Lv.12 Nappa CUỒNG NỘ',spd:2.1,cd:60,wind:26,atk:m.T.atk.map(a=>({...a,dmg:Math.round(a.dmg*1.3)}))};
    addFx(m.x,-90,'ring');noteMsg('🔥 Nappa nổi giận! Pha 2: nhanh và mạnh hơn, coi chừng!');tone(90,.6,'sawtooth',.08,120);
  }
};

const draw=drawMob;
drawMob=function(m){
  ctx.save();
  if(m.p2&&aliveM(m)){const x=m.x-cam,r=80+Math.sin(performance.now()/90)*7,g=ctx.createRadialGradient(x,360,10,x,360,r);g.addColorStop(0,'#ff3a1acc');g.addColorStop(1,'#ff3a1a00');ctx.fillStyle=g;ctx.fillRect(x-r,360-r,r*2,r*2)}
  if(m.tint)ctx.filter=m.tint;
  draw(m);ctx.restore();
};

window.trainTip=()=>level<5?'Khủng long (Lv.2) ở Map Khủng Long':level<10?'Rừng Cổ Thụ – quái Lv.6':level<14?'Hẻm Núi Mây – quái Lv.10':'Săn Boss Nappa hoặc du hành hành tinh';
})();

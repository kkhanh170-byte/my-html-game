let pPrev=null,pSpr=null,pKind='',pBlend=1;
function frame(now){
  let dt=Math.min(2,(now-(lastFrame||now))/16.67)||1;lastFrame=now;t++;if(panelOpen)dt=0;DT=dt;
  if(pendingDeath){pendingDeath=false;hp=maxHp;mana=Math.max(mana,40);hurtT=0;enterMap('dino');questLine.textContent='💀 Bạn đã gục ngã! Quay lại đầu map với đầy HP.';dialogueTicks=240;}
  let dx=stickX;
  let dy=stickY;
  // Vuốt joystick lên sâu để tự cất cánh; không cần nút Bay.
  if(!flyMode && player.ground && dy < -.72 && mana > 0){
    flyMode=true;player.ground=false;player.vy=-3.8;playSfx('fly');startFlightHum();
  }
  let jump=!!window.jumpReq,crouch=false;window.jumpReq=false;
  dx=Math.max(-1,Math.min(1,dx));if(!flyMode&&Math.abs(dx)>.12)dx=Math.sign(dx);let running=Math.abs(dx)>.12;
  let moveSpeed=6.2*(1+spdPct/100);
  if(!flyMode){mana=Math.min(maxMana,mana+(.13+kiRegen/60)*dt);}
  if(flyMode){
    if(mana>0){mana=Math.max(0,mana-.16*dt);player.ground=false;const tv=Math.abs(dy)>.15?dy*9.5:0;player.vy+=(tv-player.vy)*ease(.14,dt);}
    else {flyMode=false;stopFlightHum();player.vy=1.4;}
  }
  {const tvx=dx*(flyMode?14.5*(1+spdPct/100):moveSpeed);const k=!player.ground&&!flyMode?.06:(flyMode?.07:(Math.abs(tvx)>Math.abs(player.vx)?.16:.22));player.vx+=(tvx-player.vx)*ease(k,dt);if(Math.abs(player.vx)<.03)player.vx=0;}
  if(Math.abs(dx)>.12)player.dir=dx<0?-1:1;
  player.x=Math.max(35,Math.min(world-80,player.x+player.vx*dt));
  if(!flyMode&&player.ground&&window.groundAt&&player.y<groundAt(player.x,player.y,0,true)-1.5)player.ground=false;
  if(!flyMode){if(jump&&player.ground){player.vy=-10.5;player.ground=false;player.squash=-.7;playSfx('jump');}if(!player.ground)player.vy+=.48*dt;}
  player.y+=player.vy*dt;
  const _gy=window.groundAt?groundAt(player.x,player.y,player.vy,player.ground):0;if(player.y>=_gy){const wasAirborne=!player.ground,impact=player.vy;player.y=_gy;if(flyMode){flyMode=false;stopFlightHum();player.vy=0;player.ground=true;if(wasAirborne){playSfx('land');player.squash=Math.min(1,.35+impact/14);player.landFx=1;}}else{player.vy=0;player.ground=true;if(wasAirborne){playSfx('land');player.squash=Math.min(1,.35+impact/14);player.landFx=1;}}}
  if(player.y< -280){player.y=-280;player.vy=0;}
  if(player.punch>0)player.punch=Math.max(0,player.punch-dt);player.squash*=Math.pow(.84,dt);player.face+=(player.dir-player.face)*ease(.32,dt);
  let moving=Math.abs(player.vx)>.35;
  if(player.ground&&moving){
    const stepGap=245,now=performance.now();
    if(now-lastStepAt>stepGap){playSfx('run');lastStepAt=now;}
  }
  if(moving&&player.ground){animTime+=Math.abs(player.vx)*dt/33;}else if(player.ground)animTime=0;
  {const target=Math.max(0,Math.min(world-960,player.x-420+player.face*(flyMode?190:120)));cam+=(target-cam)*ease(.09,dt);}
  if(mapId==='village'){background();drawKameHouse();drawGate(gateX,'🦖 Map Khủng Long');}else{backgroundDino();drawGate(backGateX,'🏝️ Nhà Quy Lão');}

  // NPC proximity and first-visit prompt
  const nearRoshi=mapId==='village'&&Math.abs(player.x-npcX)<190&&player.ground;
  if(dialogueTicks>0){}else if(mapId==='dino'){const el=mobs.some(m=>m.T.elite&&!m.T.boss&&aliveM(m)),bs=mobs.some(m=>m.T.boss&&aliveM(m));questLine.textContent=`🦖 Map Khủng Long · Đã hạ ${kills} quái`+(el?' · Tinh anh đang chờ — một con trên không, một con ở cuối đường!':(bs?' · 💀 Boss Nappa đang chờ ở cuối đường!':' · Đã hạ cả Tinh anh lẫn Boss! 🏆'));}
  else if(questStage===0)questLine.textContent=nearRoshi?'📜 Quy Lão ở ngay trước mặt! Chạm vào ông để nói chuyện.':'📜 Nhiệm vụ: Tìm căn nhà Kame và gặp Quy Lão';
  else if(questStage===1)questLine.textContent='📜 Nhiệm vụ: Chạy đến điểm luyện tập bên bờ biển';
  else questLine.textContent='🏆 Đã hoàn thành nhiệm vụ luyện tập đầu tiên!';

  // Training marker and quest completion
  const markerX=mapId==='village'?trainingX-cam:-999;
  if(markerX>-20&&markerX<980){ctx.fillStyle='#80512f';ctx.fillRect(markerX,355,7,76);rounded(markerX-45,337,105,28,5,'#e3b95c');ctx.fillStyle='#3a3020';ctx.font='bold 13px sans-serif';ctx.fillText('BÃI TẬP',markerX-37,356);}
  if(mapId==='village'&&questStage===1&&Math.abs(player.x-trainingX)<95&&player.ground){questStage=2;mana=Math.min(maxMana,mana+25);say('Khá lắm! Đây là phần thưởng cho buổi luyện tập đầu tiên.',400);}

  if(mapId==='dino'){updateDrawMobs(dt);drawDrops(dt);}
  if(hurtT>0)hurtT-=dt;else hp=Math.min(maxHp,hp+.015*dt);
  const jumping=!flyMode&&!player.ground;
  const useCycle=moving&&player.ground&&!crouch,runCycle=useCycle;
  let spr;
  if(player.punch>0)spr=poseSpr[3];else if(flyMode)spr=poseSpr[2];else if(jumping)spr=walkSpr[6];
  else if(useCycle)spr=walkSpr[4+(Math.floor(animTime)%4)];else if(crouch)spr=walkSpr[3];else spr=walkSpr[0];
  {const kind=player.punch>0?'punch':flyMode?'fly':jumping?'jump':useCycle?'run':crouch?'crouch':'idle';if(kind!==pKind){if(pSpr&&pSpr!==spr){pPrev=pSpr;pBlend=0}pKind=kind}pSpr=spr;pBlend=Math.min(1,pBlend+dt/6);if(pBlend>=1)pPrev=null;}
  const bob=flyMode?Math.sin(now/260)*5:0;
  let sx=player.x-cam,footY=430+player.y+bob;
  const lift=Math.min(1,-player.y/260);ctx.fillStyle=`rgba(50,35,15,${.3*(1-lift*.7)})`;ctx.beginPath();ctx.ellipse(sx,433,40*(1-lift*.5),8*(1-lift*.5),0,0,Math.PI*2);ctx.fill();
  if(runCycle&&Math.random()<.35*dt)makeDust(sx-player.dir*18,footY-5);
  if(player.landFx){for(let i=0;i<7;i++)makeDust(sx+(Math.random()-.5)*40,footY-3);player.landFx=0;}
  drawDust();
  if(setTier>=2)drawSetAura(sx,footY-80);
   let sqY=1-.12*player.squash,sqX=1+.1*player.squash;
  if(!moving&&player.ground&&!player.punch)sqY*=1+Math.sin(now/420)*.012;
  if(crouch){sqY*=.9;sqX*=1.05;}
  const rot=flyMode?player.vx*.035:(runCycle?.05*player.dir:0);
  const fs=Math.sign(player.face||1)*Math.max(.15,Math.abs(player.face));
  ctx.save();{const ga=(hurtT>0&&Math.floor(hurtT/3)%2)?.4:1;ctx.translate(sx,footY);ctx.rotate(rot);ctx.scale(sqX*fs,sqY);if(pBlend<1&&pPrev){ctx.globalAlpha=ga*(1-Math.max(0,(pBlend-.5)*2));ctx.drawImage(pPrev.cv,-pPrev.ax,-pPrev.ay,pPrev.w,pPrev.h)}ctx.globalAlpha=ga*(pBlend<1&&pPrev?pBlend:1);ctx.drawImage(spr.cv,-spr.ax,-spr.ay,spr.w,spr.h);}ctx.restore();
  if(player.punch>0){const k=1-player.punch/18;ctx.save();ctx.translate(sx+player.dir*52,footY-92);ctx.scale(player.dir,1);ctx.globalAlpha=Math.max(0,.9-k*.8);ctx.strokeStyle='#fff7c8';ctx.shadowColor='#ffd45a';ctx.shadowBlur=10;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.arc(-26,0,56,-.85,.85);ctx.stroke();ctx.restore()}
  drawHeadBars(sx,footY-(spr.ay-(spr.vt||0))*sqY-3);
  if(flyMode)drawAura(sx,footY-80);
  drawSkillEffect();
  drawTalk();
  drawFloats(dt);drawFxs(dt);

  updateBadge();
  const action=flyMode?(player.punch>0?'Bay & tấn công':'Đang bay'):!player.ground?'Đang ở trên không':player.punch>0?'Đang đấm':crouch?'Đang ngồi':moving?'Đang chạy':'Đang đứng yên';
  if(action!==lastStatus){status.textContent=action;lastStatus=action;}


  if(dialogueTicks>0)dialogueTicks-=dt;
    if(fadeDir){fade+=fadeDir*.06*dt;if(fade>=1){fade=1;enterMap(fadeTarget);fadeDir=-1;}else if(fade<=0){fade=0;fadeDir=0;}}
  if(fade>0){ctx.fillStyle=`rgba(10,20,25,${fade})`;ctx.fillRect(0,0,960,540);}
  requestAnimationFrame(frame);
}
Promise.all([...imgs,...walkRunImgs,npcImg,npcPortrait,...Object.values(SPR).map(s=>s.im)].map(im=>new Promise(res=>{if(im.complete)return res();im.onload=res;im.onerror=res}))).then(()=>{npcSpr=bake(npcImg,196/440,0,0);for(const k in SPR)whiten(SPR[k]);const sW=176/386,sP=176/514;walkSpr=walkRunImgs.map(im=>{const q=bake(im,sW,125,425);q.vt=im.crop.y*sW;return q});poseSpr=imgs.map(im=>{const q=bake(im,sP,im.crop.x+im.crop.w/2,im.crop.y+im.crop.h-3);q.vt=im.crop.y*sP;return q});requestAnimationFrame(frame);});

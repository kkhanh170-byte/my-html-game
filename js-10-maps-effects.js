function switchMap(to){fadeDir=1;fadeTarget=to;tone(330,.25,'sine',.05,300);}
function enterMap(to){mapId=to;talk=null;skillEffect=null;dust=[];floats=[];drops=[];fxs=[];pillars=[];
  if(to==='dino'){world=4800;player.x=230;kills=0;mobs=[makeMob('rex',900),makeMob('ptero',1250),makeMob('rex',1550),makeMob('ptero',2000),makeMob('rex',2400),makeMob('wyv',2900),makeMob('ptero',3150),makeMob('rex',3450),makeMob('elite',3950),makeMob('nappa',4560)];}
  else{world=3900;player.x=gateX-120;mobs=[];}
  player.y=0;player.vy=0;player.vx=0;player.ground=true;cam=Math.max(0,Math.min(world-960,player.x-420));
  questLine.textContent=to==='dino'?'🦖 Đã đến Map Khủng Long! Cẩn thận quái trên mặt đất và trên không!':'🏝️ Đã về nhà Quy Lão.';dialogueTicks=200;}

































function drawFloats(dt){for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.age+=dt;if(f.age>60){floats.splice(i,1);continue}
  ctx.globalAlpha=Math.min(1,(60-f.age)/20);ctx.fillStyle=f.col;ctx.strokeStyle='#0008';ctx.lineWidth=4;ctx.font='800 20px "Baloo 2",sans-serif';ctx.textAlign='center';
  const y=433+f.y-f.age*.9;ctx.strokeText(f.text,f.x-cam,y);ctx.fillText(f.text,f.x-cam,y);ctx.textAlign='left';ctx.globalAlpha=1;}}
function drawGate(wx,label){const x=wx-cam;if(x<-120||x>1080)return;
  ctx.fillStyle='#6d6a62';ctx.fillRect(x-58,300,18,133);ctx.fillRect(x+40,300,18,133);
  ctx.fillStyle='#8a867b';ctx.fillRect(x-66,292,132,18);
  const p=performance.now()/400;ctx.save();ctx.globalAlpha=.55+.15*Math.sin(p);const g=ctx.createLinearGradient(0,310,0,433);g.addColorStop(0,'#9ff0ff');g.addColorStop(1,'#5a7dff');ctx.fillStyle=g;ctx.fillRect(x-40,310,80,123);ctx.restore();
  rounded(x-72,258,144,30,8,'#e3b95c');ctx.fillStyle='#3a2a10';ctx.font='800 15px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText(label,x,279);
  if(Math.abs(player.x-wx)<170&&!fadeDir){const by=240+Math.sin(p*2)*4;rounded(x-70,by-28,140,28,14,'#fff8e6');ctx.fillStyle='#b5531f';ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillText('👆 Chạm cổng để đi',x,by-9);}
  ctx.textAlign='left';}
function backgroundDino(){let g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#f2a65a');g.addColorStop(.55,'#f6d39a');g.addColorStop(1,'#7a9a4a');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#fff0c0';ctx.beginPath();ctx.arc(760,110,50,0,7);ctx.fill();
  for(let i=0;i<4;i++){const x=((i*420-cam*.12)%1680+1680)%1680-300;ctx.fillStyle='#8b5a4a';ctx.beginPath();ctx.moveTo(x,330);ctx.lineTo(x+150,150+(i%2)*30);ctx.lineTo(x+190,150+(i%2)*30);ctx.lineTo(x+340,330);ctx.fill();
    ctx.fillStyle='#ff7a3a';ctx.beginPath();ctx.ellipse(x+170,152+(i%2)*30,22,6,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(90,80,80,.35)';const sm=(performance.now()/60+i*90)%140;ctx.beginPath();ctx.arc(x+170+sm*.3,140+(i%2)*30-sm,10+sm*.15,0,7);ctx.fill();}
  hill(-100,270,700,150,'#6f8f45');hill(420,260,760,160,'#5e7f3c');
  for(let i=0;i<14;i++){const x=((i*190-cam*.45)%2660+2660)%2660-200,h=60+(i%3)*25;ctx.strokeStyle='#6b4a2e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,410);ctx.lineTo(x+4,410-h-40);ctx.stroke();
    ctx.fillStyle=i%2?'#3f7a35':'#4d8a3c';for(let a=0;a<5;a++){ctx.beginPath();ctx.ellipse(x+4+Math.cos(a*1.26)*26,370-h+Math.sin(a*1.26)*12,30,10,a*1.26,0,7);ctx.fill();}}
  ctx.fillStyle='#4f7a34';ctx.fillRect(0,405,960,135);ctx.fillStyle='#a8774a';ctx.fillRect(0,430,960,110);ctx.fillStyle='#c4925c';ctx.fillRect(0,430,960,7);
  ctx.fillStyle='#8a5e38';for(let i=0;i<30;i++){const x=((i*83-cam)%1000+1000)%1000;ctx.beginPath();ctx.ellipse(x,470+(i%4)*15,10,3,0,0,7);ctx.fill();}
  ctx.fillStyle='#e9e2cf';for(let i=0;i<6;i++){const x=((i*610+200-cam)%3660+3660)%3660-200;ctx.beginPath();ctx.ellipse(x,500,16,5,.3,0,7);ctx.ellipse(x+22,503,10,4,-.3,0,7);ctx.fill();}}
function wrapText(text,x,y,maxW,lh){const words=text.split(' ');let line='';for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,y);y+=lh;line=w}else line=t}ctx.fillText(line,x,y)}
function drawTalk(){
  if(!talk)return;talk.age+=DT;if(talk.age>talk.life){talk=null;return}
  const a=Math.min(1,talk.age/10,(talk.life-talk.age)/14),x=170,y=92,w=620,h=112;
  ctx.save();ctx.globalAlpha=a;ctx.translate(0,(1-a)*-10);
  rounded(x,y,w,h,18,'#fff8e6');ctx.strokeStyle='#e0a83a';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(x+60,y+56,42,0,Math.PI*2);ctx.clip();ctx.drawImage(npcPortrait,x+18,y+14,84,84);ctx.restore();
  ctx.strokeStyle='#e0a83a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+60,y+56,42,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#b5531f';ctx.font='800 18px "Baloo 2",sans-serif';ctx.fillText('Quy Lão',x+120,y+32);
  const n=Math.min(talk.text.length,Math.floor(talk.age*1.6));
  ctx.fillStyle='#2d2416';ctx.font='600 17px "Baloo 2",sans-serif';wrapText(talk.text.slice(0,n),x+120,y+60,w-140,24);
  ctx.fillStyle='#9a8a6a';ctx.font='12px sans-serif';ctx.fillText('Chạm để đóng',x+w-92,y+h-10);
  ctx.restore();
}
function drawNpc(sx){
  if(!npcSpr)return;const near=Math.abs(player.x-npcX)<190&&player.ground;
  ctx.fillStyle='rgba(60,40,15,.28)';ctx.beginPath();ctx.ellipse(sx,433,46,9,0,0,Math.PI*2);ctx.fill();
  const face=player.x<npcX+NPC_OFF?-1:1,br=1+Math.sin(performance.now()/650)*.012;
  ctx.save();ctx.translate(sx,433);ctx.scale(face,br);ctx.drawImage(npcSpr.cv,-npcSpr.w*.5,-npcSpr.h,npcSpr.w,npcSpr.h);ctx.restore();
  if(near&&!talk){const by=228+Math.sin(performance.now()/220)*4;rounded(sx-62,by-26,124,30,15,'#fff8e6');ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.moveTo(sx-8,by+3);ctx.lineTo(sx,by+13);ctx.lineTo(sx+8,by+3);ctx.fill();ctx.fillStyle='#b5531f';ctx.font='800 14px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText('💬 Chạm để nói',sx,by-6);ctx.textAlign='left';}
}
function setBar(el,value){el.style.width=Math.max(0,Math.min(100,value))+'%'}
function makeDust(x,y){
  dust.push({x,y,vx:-Math.random()*1.8-0.4,vy:-Math.random()*1.1-0.2,life:22+Math.random()*12,r:2+Math.random()*3});
  if(dust.length>70)dust.shift();
}
function drawDust(){
  for(let i=dust.length-1;i>=0;i--){let p=dust[i];p.x+=p.vx*DT;p.y+=p.vy*DT;p.vy+=.035*DT;p.life-=DT;
    ctx.globalAlpha=Math.max(0,p.life/34)*.48;ctx.fillStyle='#e9d0a1';ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1+(34-p.life)*.025),0,Math.PI*2);ctx.fill();
    if(p.life<=0)dust.splice(i,1);
  }ctx.globalAlpha=1;
}
function drawAura(cx,cy){
  flightPhase+=.16*DT;
  // Several moving arcs and sparks: the aura is animated, not a static ring.
  for(let k=0;k<3;k++){
    let a=flightPhase*(k%2?-.8:1)+k*2.1;
    ctx.save();ctx.translate(cx,cy);
    ctx.strokeStyle=k===1?'rgba(120,225,255,.8)':'rgba(255,238,145,.75)';
    ctx.lineWidth=k===1?4:2.5;ctx.beginPath();
    ctx.ellipse(0,0,34+k*7,83+k*4,a,Math.PI*.12,Math.PI*1.82);ctx.stroke();ctx.restore();
  }
  for(let i=0;i<5;i++){
    let a=flightPhase*1.4+i*Math.PI*2/5,rr=38+(i%2)*15;
    let px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr*1.5;
    ctx.fillStyle='rgba(255,245,160,.9)';ctx.beginPath();ctx.arc(px,py,2.2+(i%3),0,Math.PI*2);ctx.fill();
  }
}
function bossBlast(m,a){const bx=m.bx==null?player.x:m.bx;m.bx=null;const offs=a.n===3?[-170,0,170]:[0],dl=a.n===3?[0,14,28]:[0];
 offs.forEach((o,i)=>pillars.push({x:bx+o,age:-dl[i],dmg:a.dmg,hit:false,snd:false}));
 tone(110,.35,'sawtooth',.06,-50);noise(.25,.07,700)}
function teleDraw(sx,pulse){ctx.save();ctx.globalAlpha=.28+.22*Math.sin(pulse*.5);ctx.fillStyle='#ff3a2a';ctx.beginPath();ctx.ellipse(sx,433,78,15,0,0,7);ctx.fill();
 ctx.globalAlpha=.8;ctx.strokeStyle='#ffd0a0';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.ellipse(sx,433,78,15,0,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.globalAlpha=.18;ctx.fillStyle='#ff6a3a';ctx.fillRect(sx-40,300,80,133);ctx.restore()}
function drawBossTele(m){const bx=m.bx==null?player.x:m.bx,offs=m.atkA&&m.atkA.n===3?[-170,0,170]:[0];offs.forEach(o=>teleDraw(bx+o-cam,m.st+o))}
function drawPillars(dt){for(let i=pillars.length-1;i>=0;i--){const p=pillars[i];p.age+=dt;const sx=p.x-cam;
 if(p.age<0){if(sx>-120&&sx<1080)teleDraw(sx,p.age*2);continue}
 if(!p.snd){p.snd=true;tone(90,.3,'sawtooth',.05,-40);noise(.22,.08,500)}
 if(!p.hit&&p.age>=3){p.hit=true;if(Math.abs(player.x-p.x)<62)hurtPlayer(p.dmg,p.x)}
 if(p.age>34){pillars.splice(i,1);continue}
 if(sx<-160||sx>1120)continue;
 const k=p.age/34,grow=Math.min(1,p.age/4),w=(24+grow*58)*(1-k*.55),h=340*Math.min(1,p.age/4+.15);
 ctx.save();ctx.globalAlpha=Math.max(0,1-k*k);ctx.globalCompositeOperation='lighter';
 const g=ctx.createLinearGradient(sx-w,0,sx+w,0);g.addColorStop(0,'rgba(255,150,30,0)');g.addColorStop(.3,'rgba(255,200,70,.85)');g.addColorStop(.5,'rgba(255,255,235,1)');g.addColorStop(.7,'rgba(255,200,70,.85)');g.addColorStop(1,'rgba(255,150,30,0)');
 ctx.fillStyle=g;ctx.fillRect(sx-w,433-h,w*2,h);
 ctx.fillStyle='rgba(255,215,110,.55)';ctx.beginPath();ctx.ellipse(sx,433,w*1.7,w*.34,0,0,7);ctx.fill();
 for(let j=0;j<7;j++){const yy=433-((p.age*9+j*53)%h),xx=sx+Math.sin(p.age*.4+j*2.1)*w*.9;ctx.fillStyle='rgba(255,245,190,.9)';ctx.beginPath();ctx.arc(xx,yy,2+(j%3),0,7);ctx.fill()}
 ctx.restore()}}
function drawSetAura(cx,cy){const col={2:'80,255,120',3:'190,100,255',4:'255,210,60'}[setTier];if(!col)return;const ph=performance.now()/1000,r=1+Math.sin(ph*4)*.06;
 ctx.save();
 const g=ctx.createRadialGradient(cx,cy,8,cx,cy,125*r);g.addColorStop(0,'rgba('+col+',.55)');g.addColorStop(.55,'rgba('+col+',.38)');g.addColorStop(1,'rgba('+col+',0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,72*r,128*r,0,0,7);ctx.fill();
 ctx.strokeStyle='rgba('+col+',.85)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,48*r,108*r,0,0,7);ctx.stroke();
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++){const t=((ph*0.9+i*.37)%1),x=cx+(i-4)*13+Math.sin(ph*5+i*1.7)*6,y=cy+95-t*215;ctx.fillStyle='rgba('+col+','+(.75*(1-t))+')';ctx.beginPath();ctx.ellipse(x,y,3.5*(1-t*.5),9*(1-t*.4),0,0,7);ctx.fill()}
 ctx.restore()}
function drawKameHouse(){
  const sx=npcX-cam;
  if(sx<-220||sx>1180)return;
  // beach, sea and tropical palms at the far end of the road
  ctx.fillStyle='#f0d49b';ctx.fillRect(sx-270,390,620,150);
  ctx.fillStyle='#36b7c5';ctx.fillRect(sx+180,350,600,190);
  for(let i=0;i<8;i++){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx+190+i*70,400+(i%3)*22);ctx.quadraticCurveTo(sx+220+i*70,390+(i%3)*22,sx+250+i*70,400+(i%3)*22);ctx.stroke()}
  // Kame House
  ctx.fillStyle='#f4b5c5';ctx.fillRect(sx-190,260,190,135);
  ctx.fillStyle='#bd5c56';ctx.beginPath();ctx.moveTo(sx-210,265);ctx.lineTo(sx-95,190);ctx.lineTo(sx+20,265);ctx.closePath();ctx.fill();
  ctx.fillStyle='#a8d8e7';ctx.fillRect(sx-160,300,43,48);ctx.fillRect(sx-70,300,43,48);
  ctx.fillStyle='#6e4c45';ctx.fillRect(sx-25,330,25,65);
  ctx.fillStyle='#fff';ctx.font='bold 20px sans-serif';ctx.fillText('KAME HOUSE',sx-174,286);
  // palms
  for(let q=0;q<3;q++){let px=sx-245+q*390;ctx.strokeStyle='#805b3b';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(px,400);ctx.quadraticCurveTo(px-18,300,px+8,220);ctx.stroke();ctx.strokeStyle='#397d45';ctx.lineWidth=7;
    for(let a=0;a<6;a++){let ang=-Math.PI*.9+a*.34;ctx.beginPath();ctx.moveTo(px+8,225);ctx.quadraticCurveTo(px+Math.cos(ang)*45,180+Math.sin(ang)*22,px+Math.cos(ang)*90,215+Math.sin(ang)*48);ctx.stroke();}
  }
  drawNpc(sx+NPC_OFF);
}

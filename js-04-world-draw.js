function rounded(x,y,w,h,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function hill(x,y,w,h,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y+h);ctx.quadraticCurveTo(x+w*.2,y-h*.25,x+w*.48,y+h*.45);ctx.quadraticCurveTo(x+w*.75,y-h*.15,x+w,y+h);ctx.closePath();ctx.fill()}
function tree(x,y,s=1){ctx.fillStyle='#76503a';ctx.fillRect(x-5*s,y-5*s,10*s,55*s);for(let j=0;j<3;j++){ctx.fillStyle=['#347b43','#438e49','#286d3c'][j];ctx.beginPath();ctx.arc(x+(j-1)*12*s,y-12*s,24*s,0,Math.PI*2);ctx.fill()}}
function house(x,y,s=1){ctx.fillStyle='#e9c994';ctx.fillRect(x,y,90*s,60*s);ctx.fillStyle='#9a5540';ctx.beginPath();ctx.moveTo(x-10*s,y);ctx.lineTo(x+45*s,y-40*s);ctx.lineTo(x+100*s,y);ctx.closePath();ctx.fill();ctx.fillStyle='#654634';ctx.fillRect(x+37*s,y+25*s,18*s,35*s);ctx.fillStyle='#9ed4df';ctx.fillRect(x+9*s,y+16*s,18*s,17*s)}
function background(){let g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#76cbe9');g.addColorStop(.65,'#d8f0cf');g.addColorStop(1,'#82b95a');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(790,90,42,0,7);ctx.fill();hill(-100,220,650,180,'#83b879');hill(360,210,700,190,'#6ba86b');hill(760,230,520,160,'#78b57b');
// distant fields
for(let i=0;i<9;i++){let x=((i*170-cam*.22)%1300+1300)%1300-150;ctx.fillStyle=i%2?'#9fca68':'#b5d579';ctx.fillRect(x,310,150,130);ctx.strokeStyle='#82b65b';ctx.lineWidth=3;for(let yy=325;yy<435;yy+=20){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+150,yy);ctx.stroke()}}
for(let i=0;i<12;i++){let x=((i*270-cam*.42)%1500+1500)%1500-180;if(i%3===0)house(x,290,.8);else tree(x,300,.9+(i%2)*.25)}
// dirt road and grass verge
ctx.fillStyle='#69a64f';ctx.fillRect(0,405,960,135);ctx.fillStyle='#c99b62';ctx.fillRect(0,430,960,110);ctx.fillStyle='#e0b77a';ctx.fillRect(0,430,960,8);ctx.fillStyle='#b9824f';for(let i=0;i<35;i++){let x=((i*71-cam)%1000+1000)%1000;ctx.beginPath();ctx.ellipse(x,480+(i%4)*12,8,2,0,0,7);ctx.fill()}for(let i=0;i<24;i++){let x=((i*53-cam)%1000+1000)%1000;ctx.strokeStyle='#3e8a45';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,431);ctx.lineTo(x-4,418-(i%3)*4);ctx.moveTo(x,431);ctx.lineTo(x+5,420);ctx.stroke()}}


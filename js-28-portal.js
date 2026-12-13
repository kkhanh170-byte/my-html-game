/* ===== Cổng dịch chuyển thời gian: vòng đá, xoáy năng lượng, bánh răng, số La Mã ===== */
function gateCore(x,o){
  const t=performance.now()/1000,cy=345,TAU=6.283;
  const oval=(rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,cy,rx,ry,0,0,TAU);ctx.fill()};
  const gear=(gx,gy,r,spin)=>{ctx.save();ctx.translate(gx,gy);ctx.rotate(t*spin);ctx.fillStyle='#e0ae48';ctx.strokeStyle='#7a5418';ctx.lineWidth=1.5;
    ctx.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,q=i%2?r:r*.8;ctx.lineTo(Math.cos(a-.08)*q,Math.sin(a-.08)*q);ctx.lineTo(Math.cos(a+.08)*q,Math.sin(a+.08)*q)}ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#24406a';ctx.beginPath();ctx.arc(0,0,r*.55,0,TAU);ctx.fill();ctx.strokeStyle='#f3cd72';ctx.lineWidth=2.5;
    for(let i=0;i<4;i++){const a=i*TAU/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);ctx.stroke()}
    ctx.fillStyle='#f3cd72';ctx.beginPath();ctx.arc(0,0,r*.18,0,TAU);ctx.fill();ctx.restore()};
  ctx.save();ctx.textAlign='center';
  // bệ đá
  rounded(x-84,424,168,12,4,'#77786c');rounded(x-66,415,132,11,4,'#96978a');
  // vòng đá + viền vàng + hoa văn phát sáng
  ctx.shadowColor=o.col?o.col[0]:'#5fe4ff';ctx.shadowBlur=18;oval(68,86,'#7d8478');ctx.shadowBlur=0;
  oval(63,81,'#959b8c');oval(52,70,'#e3b95c');oval(49,67,'#14235c');
  ctx.strokeStyle='#8ff6ff';ctx.lineWidth=2.5;
  for(let i=0;i<14;i++){const a=i*TAU/14+.2,px=x+Math.cos(a)*58,py=cy+Math.sin(a)*76;ctx.globalAlpha=.55+.45*Math.sin(t*3+i);ctx.beginPath();ctx.arc(px,py,4,a,a+4.4);ctx.stroke()}
  ctx.globalAlpha=1;
  // xoáy năng lượng
  ctx.save();ctx.beginPath();ctx.ellipse(x,cy,49,67,0,0,TAU);ctx.clip();
  const g=ctx.createRadialGradient(x,cy,2,x,cy,66);g.addColorStop(0,'#04061c');g.addColorStop(.25,o.col?o.col[1]:'#2a55d8');g.addColorStop(.7,o.col?o.col[0]:'#2bc4ee');g.addColorStop(1,'#d8fbff');ctx.fillStyle=g;ctx.fillRect(x-50,cy-68,100,136);
  ctx.translate(x,cy);ctx.scale(1,1.36);ctx.lineCap='round';
  for(let k=0;k<6;k++){ctx.strokeStyle=k%2?'rgba(255,236,170,.75)':'rgba(190,245,255,.8)';ctx.lineWidth=k%2?3:5;ctx.beginPath();
    for(let i=0;i<=22;i++){const r=3+i*2.3,a=k*TAU/6+i*.19-t*2.2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.stroke()}
  ctx.restore();
  if(o.lock){ctx.fillStyle='rgba(55,55,70,.5)';ctx.beginPath();ctx.ellipse(x,cy,49,67,0,0,TAU);ctx.fill()}
  // số La Mã như mặt đồng hồ + kim
  ctx.fillStyle='#ffe9a0';ctx.font='700 9px serif';
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i*TAU/12-TAU/4;ctx.fillText(n,x+Math.cos(a)*39,cy+Math.sin(a)*56+3)});
  // đá chốt và ngọc
  for(const [dx,dy] of [[0,-82],[-64,0],[64,0]]){rounded(x+dx-10,cy+dy-9,20,18,4,'#858b7e');ctx.fillStyle='#7ff0ff';ctx.beginPath();ctx.arc(x+dx,cy+dy,4.5,0,TAU);ctx.fill()}
  gear(x+44,cy-56,23,.8);gear(x-41,cy+48,24,-.6);gear(x-30,cy-34,11,1.4);gear(x+32,cy+46,13,-1.2);
  // hạt sáng bay quanh
  ctx.fillStyle='#d9fdff';for(let i=0;i<12;i++){const a=t*(.6+i%3*.2)+i*.52;ctx.globalAlpha=.4+.5*Math.sin(t*4+i);ctx.fillRect(x+Math.cos(a)*(74+i%3*5),cy+Math.sin(a)*(90+i%2*6),3,3)}
  ctx.globalAlpha=1;
  rounded(x-72,226,144,26,8,o.lock?'#c8b89a':'#e3b95c');ctx.fillStyle='#3a2a10';ctx.font='800 15px "Baloo 2",sans-serif';ctx.fillText(o.label,x,245);
  let top=212;
  if(o.req>0){rounded(x-40,200,80,22,11,o.lock?'#ffd6d6':'#d9ffe6');ctx.fillStyle=o.lock?'#b02a2a':'#1c7a45';ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillText(o.lock?'🔒 Cần cấp '+o.req:'Cấp '+o.req+'+',x,216);top=188}
  if(o.near){const by=top+Math.sin(t*5)*4;rounded(x-70,by-26,140,26,13,'#fff8e6');ctx.fillStyle='#b5531f';ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillText(o.lock?'Chưa đủ cấp':'👆 Chạm cổng để đi',x,by-8)}
  ctx.restore();
}
/* cổng làng/map khủng long (có nhãn) */
window.drawTimeGate=drawGate=function(wx,label){
  if(window.getPlanet&&getPlanet())return;                                   // trên hành tinh không vẽ
  if(mapId==='dino'&&window.getZone&&getZone()!=='earth')return;            // zone mới dùng cổng riêng
  const x=wx-cam;if(x<-140||x>1100)return;
  gateCore(x,{label,near:Math.abs(player.x-wx)<170&&!fadeDir});
};
/* cổng sang zone khác (Rừng Cổ Thụ, Hẻm Núi Mây, về Địa Cầu): màu theo p.col, khóa theo cấp */
window.drawGatePortal=function(p){
  const x=p.x-cam;if(x<-140||x>1100)return;
  gateCore(x,{label:p.name,col:p.col,lock:level<p.req,req:p.req,near:Math.abs(player.x-p.x)<170&&!fadeDir});
};

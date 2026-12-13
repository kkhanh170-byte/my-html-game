/* ===== Hiệu ứng triệu hồi: trời tối, sét, cột sáng, đá bay; hiện ảnh rong-than.jpg do bạn tải lên ===== */
(function(){
const img=new Image();let pic=img;
/* nạp ảnh; nếu nền trắng thì tự xóa nền; rồi dùng chung cho cả hiệu ứng triệu hồi và màn ước nguyện (file 14) */
img.onload=()=>{
  try{
    const k=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k);
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0,w,h);
    const d=x.getImageData(0,0,w,h),q=d.data;
    const corner=[0,(w-1)*4,(h-1)*w*4,((h-1)*w+w-1)*4].every(i=>Math.min(q[i],q[i+1],q[i+2])>228);
    if(corner){for(let i=0;i<q.length;i+=4){const m=Math.min(q[i],q[i+1],q[i+2]);if(m>=244)q[i+3]=0;else if(m>222)q[i+3]=q[i+3]*(244-m)/22}x.putImageData(d,0,0)}
    const o=new Image();o.onload=()=>{pic=o;window.shenronImg=o};o.src=c.toDataURL('image/png');
  }catch(e){pic=img;window.shenronImg=img}
};
img.src='rong-than.jpg';
let on=null;
window.summonFx=function(){
  if(on)return;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  const W=c.width=Math.min(innerWidth,600),H=c.height=Math.round(W*innerHeight/innerWidth);
  c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:90;touch-action:none';
  document.body.appendChild(c);on=c;
  const rnd=(a,b)=>a+Math.random()*(b-a),t0=performance.now();
  const rocks=Array.from({length:18},()=>({x:rnd(0,W),y:rnd(H*.85,H*1.2),r:rnd(4,13),v:rnd(.5,2),a:rnd(0,6)}));
  const sparks=Array.from({length:60},()=>({x:W/2+rnd(-40,40),y:rnd(0,H),v:rnd(2,6)}));
  let bolts=[],next=0;
  const bolt=(x,y,ex,ey)=>{const p=[[x,y]];for(let i=1;i<=12;i++)p.push([x+(ex-x)*i/12+rnd(-22,22),y+(ey-y)*i/12+rnd(-10,10)]);return{p,life:1}};
  const end=()=>{if(on===c){c.remove();on=null}};
  c.addEventListener('pointerdown',e=>{e.preventDefault();if(performance.now()-t0>800)end()});
  [0,500,1400,2600].forEach((d,i)=>setTimeout(()=>{tone(i?70:140,1.1,'sawtooth',.09,-40);tone(1200,.15,'square',.03,-900)},d));
  (function loop(now){
    if(on!==c)return;const t=((now||t0)-t0)/1000;if(t>6){end();return}
    g.save();g.clearRect(0,0,W,H);g.globalAlpha=Math.min(1,t*2,(6-t)*2);
    if(t<2.6)g.translate(rnd(-3,3),rnd(-3,3));
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#04060f');sky.addColorStop(.6,'#1b2236');sky.addColorStop(1,'#2b1a0c');g.fillStyle=sky;g.fillRect(-5,-5,W+10,H+10);
    if(t>next){next=t+rnd(.1,.35);bolts.push(bolt(rnd(0,W),0,rnd(0,W),rnd(H*.3,H*.7)));if(t>.8)bolts.push(bolt(W/2,H*.88,W/2+rnd(-W*.4,W*.4),rnd(H*.35,H*.7)))}
    g.globalCompositeOperation='lighter';
    const w=Math.min(1,t/.8)*(26+Math.sin(t*30)*6),beam=g.createLinearGradient(W/2-w*3,0,W/2+w*3,0);
    beam.addColorStop(0,'#ffb00000');beam.addColorStop(.5,'#fff6c0');beam.addColorStop(1,'#ffb00000');g.fillStyle=beam;g.fillRect(W/2-w*3,H*.1,w*6,H*.8);
    g.globalCompositeOperation='source-over';
    if(t>1.2&&pic.naturalWidth){const k=Math.min(1,(t-1.2)/1.6),e=1-Math.pow(1-k,3),iw=W*(.35+.63*e),ih=iw*pic.naturalHeight/pic.naturalWidth;
      g.save();g.globalAlpha*=k;g.shadowColor='#ffe27a';g.shadowBlur=35;g.drawImage(pic,(W-iw)/2,H*.46-ih/2+(1-e)*H*.3+Math.sin(t*2.5)*6,iw,ih);g.restore()}
    g.globalCompositeOperation='lighter';
    bolts=bolts.filter(b=>(b.life-=.09)>0);
    for(const b of bolts){g.beginPath();b.p.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle='rgba(255,215,90,'+b.life*.4+')';g.lineWidth=9;g.stroke();g.strokeStyle='rgba(255,255,235,'+b.life+')';g.lineWidth=2;g.stroke()}
    g.fillStyle='#ffd45a';for(const s of sparks){s.y-=s.v;if(s.y<0)s.y=H*.9;g.fillRect(s.x+Math.sin(s.y/30)*30,s.y,3,3)}
    const glow=g.createRadialGradient(W/2,H*.9,5,W/2,H*.9,W*.55);glow.addColorStop(0,'#ffd45acc');glow.addColorStop(1,'#ff800000');g.fillStyle=glow;g.fillRect(0,H*.5,W,H*.5);
    g.globalCompositeOperation='source-over';
    g.fillStyle='#5a4a3c';for(const r of rocks){r.y-=r.v;r.a+=.03;if(r.y<H*.4)r.y=H;g.save();g.translate(r.x,r.y);g.rotate(r.a);g.fillRect(-r.r,-r.r*.7,r.r*2,r.r*1.4);g.restore()}
    if(t<.15||(t>1.2&&t<1.4)){g.fillStyle='#ffffffaa';g.fillRect(-5,-5,W+10,H+10)}
    g.restore();requestAnimationFrame(loop);
  })(t0);
};
})();

/* ===== BƯỚC 8: hiệu ứng va chạm/chiêu/lên cấp, nhạc nền theo map, tối ưu ===== */
(function(){
const P=[],MAX=70;
function burst(x,y,color,n,speed,size){
  for(let i=0;i<n&&P.length<MAX;i++){const a=Math.random()*6.283,v=speed*(.4+Math.random());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,color,size})}
}
let shakeT=0;
function shake(){const c=ctx.canvas,now=performance.now();if(now-shakeT<300||!c.animate)return;shakeT=now;
  c.animate([{transform:'translate(0,0)'},{transform:'translate(-4px,2px)'},{transform:'translate(4px,-2px)'},{transform:'translate(0,0)'}],160)}

/* va chạm */
const dmg=damageMob;
damageMob=function(m,d,crit){const live=aliveM(m);dmg(m,d,crit);
  if(!live)return;burst(m.x,430-(m.alt||0)-55,crit?'#ff9a1f':'#fff2a8',crit?14:6,crit?6:4,crit?5:3.5);
  if(crit||(m.T.boss&&d>40))shake()};

/* tung chiêu */
const skill=useSkill;
useSkill=function(k){const before=mana;skill(k);
  if(mana<before){burst(player.x,350+player.y,{kame:'#6fd0ff',genki:'#ffe96a',dragon:'#7dff8a'}[k]||'#c9a6ff',26,7,5);shake()}};

/* bỏ qua quái ngoài màn hình cho nhẹ máy */
const draw=drawMob;
drawMob=function(m){const x=m.x-cam;if(x<-260||x>ctx.canvas.width+260)return;draw(m)};

/* vẽ hạt + lên cấp */
let lv=level,banner=0,prev=0;
const fr=frame;
frame=function(now){
  fr(now);const dt=Math.min(3,(now-prev)/16.7||1);prev=now;
  if(level>lv){banner=110;for(const c of ['#ffe135','#ffffff','#ff9a1f'])burst(player.x,350+player.y,c,22,8,5);shake();
    [523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.06),i*110))}
  lv=level;
  ctx.save();
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.life-=.04*dt;if(p.life<=0){P.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.15*dt;ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x-cam,p.y,p.size,p.size)}
  if(banner>0){banner-=dt;const x=player.x-cam,y=230+player.y;ctx.globalAlpha=Math.min(1,banner/30);ctx.textAlign='center';ctx.font='800 34px "Baloo 2",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#5a2a00';ctx.strokeText('LÊN CẤP '+level+'!',x,y);ctx.fillStyle='#ffe135';ctx.fillText('LÊN CẤP '+level+'!',x,y)}
  ctx.restore();
};

/* nhạc nền nhẹ theo map (tắt/bật bằng nút loa) */
const SONG={village:{n:[392,440,523,440,392,330,294,330],w:'triangle'},dino:{n:[196,0,233,262,196,0,175,147],w:'square'},other:{n:[262,392,466,392,311,466,523,466],w:'sine'}};
let step=0;
setInterval(()=>{
  if(document.hidden||!soundOn||!audioCtx||audioCtx.state!=='running')return;
  const s=SONG[mapId]||SONG.other,f=s.n[step++%s.n.length];
  if(f)tone(f,.38,s.w,s.w==='square'?.006:.014);
},420);
})();

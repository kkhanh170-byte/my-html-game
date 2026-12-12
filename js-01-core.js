const walkRunBoxes=[{x:13,y:39,w:224,h:386},{x:14,y:37,w:222,h:388},{x:6,y:83,w:211,h:342},{x:6,y:87,w:205,h:338},{x:6,y:104,w:229,h:321},{x:6,y:127,w:218,h:298},{x:6,y:112,w:216,h:286},{x:6,y:111,w:238,h:314}];;
const poseBoxes=[{x:0,y:0,w:295,h:514},{x:14,y:0,w:298,h:486},{x:0,y:0,w:380,h:443},{x:0,y:0,w:329,h:495}];;
const walkRunImgs=walkRunFrames.map((s,i)=>{let im=new Image();im.src=s;im.crop=walkRunBoxes[i];return im});
const imgs=poses.map((s,i)=>{let im=new Image();im.src=s;im.crop=poseBoxes[i];return im});
const c=document.getElementById('game'),ctx=c.getContext('2d'),status=document.getElementById('status');
const DPR=Math.min(2,window.devicePixelRatio||1);c.width=960*DPR;c.height=540*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
function ease(k,dt){return 1-Math.pow(1-k,dt)}let DT=1,walkSpr=[],poseSpr=[],lastStatus='';
function bake(im,s,ax,ay){const w=Math.max(1,Math.round(im.width*s*DPR)),h=Math.max(1,Math.round(im.height*s*DPR));let src=im,sw=im.width,sh=im.height;while(sw*.5>w){const t=document.createElement('canvas');t.width=Math.ceil(sw*.5);t.height=Math.ceil(sh*.5);const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,t.width,t.height);src=t;sw=t.width;sh=t.height}const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);return{cv,w:w/DPR,h:h/DPR,ax:ax*s,ay:ay*s}}
const keys={};let stickX=0,stickY=0,flyMode=false;let player={x:130,y:0,vx:0,vy:0,ground:true,dir:1,punch:0,face:1,squash:0,landFx:0};let cam=0,world=3900,t=0,step=0,animTime=0,lastTime=0;


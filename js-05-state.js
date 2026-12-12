let hp=100,mana=100,maxHp=100,maxMana=100,atkBonus=0;
let kiAtk=0,defv=0,kiRegen=0,spdPct=0,critRate=0,critDmg=0,setTier=0;
let level=1,exp=0,gold=0,questStage=0,dialogueTicks=0,kills=0,eliteKills=0,panelOpen=false,pendingDeath=false;
let dust=[], auraBits=[], flightPhase=0, lastFrame=0;
const npcX=3020, trainingX=3440, gateX=3760, backGateX=110;
let pillars=[],mapId='village',fade=0,fadeDir=0,fadeTarget=null,mobs=[],drops=[],fxs=[],floats=[],hurtT=0;

const questLine=document.getElementById('questLine');

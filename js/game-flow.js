'use strict';
function startClassic(){
  mode='classic';
  hi=his.classic;
  P=new Game(CLASSIC,true,cfgSel.level);
  A=null;AI=null;result=null;
  S=new Scene();
  S.sync(P);
  particles.length=0;
  state='play';
  iris=1;
  confetti.length=0;
  layout();
}
function startStandard(){
  mode='standard';
  hi=his.standard;
  const o={kind:'marathon',level:1,goal:200};
  P=new Game(MODERN,true,0,o);
  A=null;AI=null;result=null;
  S=new Scene();
  S.sync(P);
  particles.length=0;
  state='play';
  iris=1;
  confetti.length=0;
  layout();
}
function startMission(){
  mode='mission';
  hi=his.mission;
  const ta=cfgSel.mSub===1;
  P=new Game(MODERN,true,0,{kind:'mission',level:ta?cfgSel.mLevel:1});
  A=null;AI=null;result=null;
  S=new MissionBoard(P,ta,cfgSel.mLevel);
  particles.length=0;
  state='play';
  iris=1;
  confetti.length=0;
  layout();
}
function startBattle(){
  mode='battle';
  P=new Game(MODERN,true,0,{kind:'vs'});
  A=new Game(MODERN,false,0,{kind:'vs'});
  S=null;
  P.onAttack=n=>A.receive(n);
  A.onAttack=n=>P.receive(n);
  AI=new Ai(A,cfgSel.diff);
  result=null;
  particles.length=0;
  state='play';
  iris=1;
  confetti.length=0;
  layout();
}
function startConfetti(){
  confetti.length=0;
  for(let i=0;i<90;i++){
    confetti.push({x:Math.random(),y:-Math.random()*1.2,vx:(Math.random()-0.5)*0.08,vy:0.15+Math.random()*0.25,ph:Math.random()*6.28,c:'hsl('+Math.floor(Math.random()*360)+',90%,60%)'});
  }
}
function drawConfetti(){
  for(let i=0;i<confetti.length;i++){
    const c=confetti[i];
    ctx.fillStyle=c.c;
    ctx.fillRect(c.x*W,c.y*H,Math.max(1,8*Math.abs(Math.cos(c.ph))),5);
  }
}
function endGame(){
  if(VS){vsFinish();return;}
  state='over';
  overT=0;
  tickRows=0;
  newRec=false;
  P.releaseAll();
  if(!A){
    const cleared=P.won||(S&&S.done);
    result=cleared?'clear':'over';
    if(!(mode==='mission'&&cfgSel.mSub===1)&&P.score>hi){
      newRec=true;
      hi=P.score;
      his[mode]=hi;
      try{localStorage.setItem('blockfall_hi_'+mode,String(hi));}catch(e){}
    }
    if(cleared){
      startConfetti();
      sfx.win();
    }else{
      sfx.over();
      fxShake(14);
    }
  }else{
    result=P.over?'lose':'win';
    if(result==='win'){wins++;startConfetti();sfx.win();}
    else{losses++;sfx.over();}
  }
  menuSel=0;
  buildMenu();
}
function togglePause(){
  if(VS){vsQuit();return;}
  if(state==='play'){
    state='pause';
    P.releaseAll();
    menuSel=0;
    buildMenu();
  }else if(state==='pause'){
    state='play';
  }
}
function press(a){
  if(a==='pause'){togglePause();return;}
  if(a==='sound'){muted=!muted;return;}
  if(P&&state==='play'&&!(P.cd>0)&&(!VS||vsRun))P.inputPress(a);
}
function release(a){
  if(P)P.inputRelease(a);
}

function goState(st){
  state=st;
  if(st==='title')titleT=0;
  menuSel=0;
  buildMenu();
}
function startCurrent(){
  if(state==='setupC')startClassic();
  else if(state==='setupB')startBattle();
  else if(state==='setupM')startMission();
}
function menuAction(id){
  sfx.select();
  if(id==='classic')goState('setupC');
  else if(id==='standard')startStandard();
  else if(id==='net')mp.open();
  else if(id==='set')DPSettings.open();
  else if(id==='help'){helpFrom=state;goState('help');}
  else if(id==='helpBack')goState(helpFrom);
  else if(id==='battle')goState('setupB');
  else if(id==='mission')goState('setupM');
  else if(id==='start')startCurrent();
  else if(id==='back')goState('title');
  else if(id==='resume')state='play';
  else if(id==='restart'){
    if(mode==='classic')startClassic();
    else if(mode==='standard')startStandard();
    else if(mode==='mission')startMission();
    else startBattle();
  }
  else if(id==='menu'){iris=1;titleT=0;confetti.length=0;P=null;A=null;AI=null;S=null;state='title';menuSel=0;layout();}
}
function menuKey(c){
  if(mp.busy)return;
  if(!menuNav.length)return;
  const cur=menuNav[Math.min(menuSel,menuNav.length-1)];
  if(c==='ArrowUp'){menuSel=(menuSel+menuNav.length-1)%menuNav.length;sfx.select();}
  else if(c==='ArrowDown'){menuSel=(menuSel+1)%menuNav.length;sfx.select();}
  else if(c==='ArrowLeft'){if(cur.row)cur.row.left();else if(state==='title'){menuSel=(menuSel+menuNav.length-1)%menuNav.length;sfx.select();}}
  else if(c==='ArrowRight'){if(cur.row)cur.row.right();else if(state==='title'){menuSel=(menuSel+1)%menuNav.length;sfx.select();}}
  else if(c==='Enter'||c==='Space'){if(cur.btn)cur.it.act();}
  else if(c==='Escape'){
    if(state==='setupC'||state==='setupB'||state==='setupM')menuAction('back');
    else if(state==='help')menuAction('helpBack');
    else if(state==='pause')menuAction('resume');
    else if(state==='over')menuAction('menu');
  }
}

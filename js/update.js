'use strict';
function draw(){
  const lv=P?(P.cfg.mode==='classic'?P.level+1:P.level):1;
  const hue=(210+(lv-1)*31)%360;
  const g=ctx.createRadialGradient(W/2,H*0.45,0,W/2,H*0.45,Math.max(W,H)*0.75);
  g.addColorStop(0,'hsl('+hue+',55%,13%)');
  g.addColorStop(1,'#2b1d1a');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,W,H);
  drawBubbles(hue);
  ctx.save();
  if(fx.shake>0.2)ctx.translate((Math.random()-0.5)*fx.shake,(Math.random()-0.5)*fx.shake);
  if(!P&&TS){
    if(state==='title'){
      TS.draw(0,0,W,H*0.5);
      ctx.fillStyle='rgba(4,4,16,0.72)';
      ctx.fillRect(0,H*0.5,W,H*0.5);
      ctx.fillStyle='rgba(255,255,255,0.7)';
      ctx.fillRect(0,H*0.5,W,2);
    }else TS.draw(0,0,W,H);
  }
  if(P){
    if(L.ds)drawDsBack(hue);
    if(S&&L.scene)S.draw(L.scene.x,L.scene.y,L.scene.w,L.scene.h);
    if(L.ds)drawDsFront();
    drawGame(P,hue);
    if(P.clearing&&P.clearing.rows.length>3&&DPGfx.on){
      const v=P.view,k=0.5*(1-P.clearing.t/P.clearing.dur),q=canvas.width/W;
      DPGfx.radial(ctx,(v.bx+COLS*v.cs/2)*q,(v.by+(P.clearing.rows[1]-HIDDEN)*v.cs)*q,k);
    }
    drawHudP();
    if(A){
      drawGame(A,hue);
      drawHudA();
    }
    drawParticles();
  }
  ctx.restore();
  if(iris>0){
    const rI=Math.hypot(W,H)/2*(1-iris*iris);
    ctx.fillStyle='#000';
    ctx.beginPath();
    ctx.rect(0,0,W,H);
    ctx.arc(W/2,H/2,Math.max(0,rI),0,6.2832,true);
    ctx.fill();
  }
  if(fx.flash>0.01){
    ctx.fillStyle='rgba(255,255,255,'+(fx.flash*0.5)+')';
    ctx.fillRect(0,0,W,H);
  }
  drawButtons();
  drawMenu();
}

function update(dt){
  fx.shake*=Math.pow(0.0005,dt);
  fx.flash=Math.max(0,fx.flash-dt*2.2);
  musicTick();
  iris=Math.max(0,iris-dt/0.7);
  if(state==='title')titleT+=dt;
  if(state==='over'&&confetti.length){
    for(let i=0;i<confetti.length;i++){
      const c=confetti[i];
      c.y+=c.vy*dt;
      c.x+=c.vx*dt;
      c.ph+=dt*6;
      if(c.y>1.1)c.y=-0.1;
    }
  }
  if(state==='over'&&!A){
    overT+=dt;
    const rv=Math.floor((overT-0.3)/0.28)+1;
    if(rv>tickRows&&tickRows<12){
      tickRows=rv;
      tone(700+tickRows*50,0.05,'square',0.03);
    }
  }
  for(let i=0;i<bubbles.length;i++){
    const b=bubbles[i];
    b.x+=b.vx*dt;
    b.y+=b.vy*dt;
    if(b.y<-0.15){b.y=1.15;b.x=Math.random();}
    if(b.x<-0.1)b.x=1.1;
    if(b.x>1.1)b.x=-0.1;
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.t+=dt;
    if(p.t>=p.life){particles.splice(i,1);continue;}
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vy+=L.cs*14*dt;
  }
  if(P)P.tickPopups(dt);
  if(A)A.tickPopups(dt);
  if(!P&&TS){
    TT+=dt;
    TC+=dt;
    if(TT>4){TT=0;TG.lines+=1+Math.floor(Math.random()*4);}
    if(TC>14){TC=0;TS.setTheme((TS.theme+1)%THEMES.length,false);}
    TS.update(dt,TG,true);
  }
  if(S&&P){
    const run=state==='play'||state==='over';
    S.update(dt,P,(S instanceof Scene)?run:(run&&!(P.cd>0)));
  }
  if(state!=='play'||(VS&&!vsRun))return;
  if(P.cd>0){
    if(P.cd>3.15)cdLast=0;
    P.cd-=dt;
    const c=Math.ceil(P.cd-0.2);
    if(c!==cdLast&&c>0){cdLast=c;tone(c===1?880:660,0.12,'square',0.05);}
    if(P.cd<=0){P.cd=0;P.go=0.8;sfx.levelup();}
    return;
  }
  if(P.go>0)P.go-=dt;
  if(AI)AI.update(dt);
  P.update(dt);
  if(VS&&!AI)vsSend(dt);
  else if(A)A.update(dt);
  if(P.over||P.won||(A&&A.over)||(S&&S.done))endGame();
}

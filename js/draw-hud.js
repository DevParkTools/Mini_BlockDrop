'use strict';
function dsCircle(cx,cy,r,label,val,prog,cap){
  const gi=art('gauge');
  if(gi)ctx.drawImage(gi,cx-r*1.05,cy-r*1.05,r*2.1,r*2.1);
  else{
  const g=ctx.createRadialGradient(cx,cy-r*0.3,r*0.1,cx,cy,r);
  g.addColorStop(0,'#1d2b4a');
  g.addColorStop(1,'#05070f');
  ctx.beginPath();
  ctx.arc(cx,cy,r,0,6.2832);
  ctx.fillStyle=g;
  ctx.fill();
  ctx.strokeStyle='#fff';
  ctx.lineWidth=Math.max(2,r*0.1);
  ctx.stroke();
  }
  if(prog!==undefined){
    const pr=gi?r*0.72:r*0.8;
    ctx.lineCap='round';
    ctx.lineWidth=Math.max(2,r*0.1);
    ctx.strokeStyle='rgba(255,255,255,0.16)';
    ctx.beginPath();ctx.arc(cx,cy,pr,0,6.2832);ctx.stroke();
    if(prog>0){
      ctx.strokeStyle='#4cf05f';
      ctx.beginPath();ctx.arc(cx,cy,pr,-1.5708,-1.5708+prog*6.2832);ctx.stroke();
    }
    ctx.lineCap='butt';
  }
  txt(label,cx,cy-r*0.42,r*0.34,'#ff7a8a','center','800');
  txt(val,cx,cy+(cap?0.08:0.2)*r,r*(val.length>4?0.4:(val.length>2?0.62:0.85)),'#fff','center','800');
  if(cap)txt(cap,cx,cy+r*0.62,r*0.22,'#9dffb0','center','700');
}
function dsMatrix(x,y,w,h,n,col,k){
  ctx.fillStyle=col;
  const r0=Math.floor(y/n);
  for(let gy=y;gy<y+h-n*0.5;gy+=n){
    const r=Math.floor(gy/n)-r0;
    for(let gx=x;gx<x+w-n*0.5;gx+=n){
      const c=Math.floor((gx-x)/n);
      const hh=((c*73856093)^(r*19349663))>>>0;
      if(hh%k===0)ctx.fillRect(gx+n*0.2,gy+n*0.2,n*0.3,n*0.62);
      else if(hh%k===1)ctx.fillRect(gx+n*0.2,gy+n*0.45,n*0.62,n*0.3);
    }
  }
}
function drawDsBack(hue){
  const cs=L.cs,y0=L.topH;
  ctx.fillStyle='rgba(4,6,18,0.9)';
  ctx.fillRect(0,0,W,y0);
  ctx.fillStyle='hsla('+hue+',55%,9%,0.92)';
  ctx.fillRect(0,y0,W,H-y0);
  const n=Math.max(8,Math.round(cs*0.9));
  dsMatrix(0,y0+4,W,H-y0-4,n,'hsla('+((hue+110)%360)+',90%,55%,0.13)',6);
  ctx.fillStyle='rgba(0,0,0,0.8)';
  ctx.fillRect(0,y0-3,W,6);
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ctx.fillRect(0,y0+3,W,1);
  const v=P.view,fw=cs*0.5;
  const fx=v.bx-fw,fy=v.by-fw,fW=COLS*cs+2*fw,fH=VIS*cs+2*fw;
  const fp=tint('panel','hsl('+hue+',85%,68%)');
  if(fp){
    nine(fp,fx-cs*0.1,fy-cs*0.1,fW+cs*0.2,fH+cs*0.2,cs*1.7);
    return;
  }
  const g=ctx.createLinearGradient(fx,0,fx+fW,0);
  g.addColorStop(0,'hsl('+hue+',55%,16%)');
  g.addColorStop(0.05,'hsl('+hue+',70%,58%)');
  g.addColorStop(0.12,'hsl('+hue+',60%,32%)');
  g.addColorStop(0.88,'hsl('+hue+',60%,32%)');
  g.addColorStop(0.95,'hsl('+hue+',70%,58%)');
  g.addColorStop(1,'hsl('+hue+',55%,16%)');
  rr(fx,fy,fW,fH,fw*0.9);
  ctx.fillStyle=g;
  ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,0.75)';
  ctx.lineWidth=2;
  ctx.stroke();
  rr(fx+fw*0.22,fy+fw*0.22,fW-fw*0.44,fH-fw*0.44,fw*0.7);
  ctx.strokeStyle='rgba(255,255,255,0.4)';
  ctx.lineWidth=1.2;
  ctx.stroke();
  ctx.fillStyle='#d9e2f5';
  ctx.strokeStyle='rgba(0,0,0,0.6)';
  ctx.lineWidth=1;
  const rv=fw*0.15;
  for(let k=0;k<=4;k++){
    const ry2=fy+fw*0.5+(fH-fw)*k/4;
    ctx.beginPath();ctx.arc(fx+fw*0.5,ry2,rv,0,6.2832);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(fx+fW-fw*0.5,ry2,rv,0,6.2832);ctx.fill();ctx.stroke();
  }
}
function drawDsFront(){
  const sc=L.scene;
  if(S instanceof Scene){
    rr(sc.x,sc.y,sc.w,sc.h,Math.min(sc.w,sc.h)*0.03);
    ctx.strokeStyle='rgba(255,255,255,0.9)';
    ctx.lineWidth=3;
    ctx.stroke();
  }
}
function drawHudDs(){
  const g=P,cs=L.cs,classic=g.cfg.mode==='classic';
  const modern2=!classic;
  const v=g.view,sc=L.scene;
  const hb=L.holdBox,nb=L.nextBox;
  const fs=L.band*0.56;
  const cyb=L.band*0.5+1;
  txt('점수',sc.x+4,cyb,fs*0.85,'rgba(255,255,255,0.7)','left','700');
  let w=ctx.measureText('점수').width;
  txt(fmt(g.score),sc.x+10+w,cyb,fs*1.15,'#7fe3ff','left','800');
  const hv=fmt(hi);
  txt(hv,sc.x+sc.w-4,cyb,fs*1.15,'#ff9fb0','right','800');
  w=ctx.measureText(hv).width;
  txt('최고',sc.x+sc.w-10-w,cyb,fs*0.85,'rgba(255,255,255,0.7)','right','700');
  const lx=v.bx-0.7*cs-L.lw/2;
  let cy=v.by;
  if(hb){
    panel(hb.x,hb.y,hb.w,hb.h,false);
    txt('홀드',hb.x+hb.w/2,hb.y+hb.h*0.17,cs*0.42,'rgba(255,255,255,0.7)','center','700');
    if(g.hold)drawMini(g,g.hold,hb.x+hb.w/2,hb.y+hb.h*0.6,hb.cell,g.canHold?1:0.35);
    else{
      ctx.strokeStyle='rgba(255,255,255,0.2)';
      ctx.lineWidth=1.5;
      ctx.setLineDash([cs*0.25,cs*0.2]);
      rr(hb.x+hb.w*0.2,hb.y+hb.h*0.38,hb.w*0.6,hb.h*0.45,cs*0.2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    cy=hb.y+hb.h+0.7*cs;
  }
  const r=Math.min(L.lw*0.42,cs*1.9);
  dsCircle(lx,cy+r,r,'라인',g.goal?g.lines+'/'+g.goal:String(g.lines));
  cy+=2*r+0.7*cs;
  const mar=!classic&&g.opt.kind==='marathon';
  dsCircle(lx,cy+r,r,'레벨',String(g.level),mar?(g.lines%10)/10:undefined,mar?'다음 '+(10-g.lines%10)+'줄':undefined);
  const mn=classic?'클래식':(g.opt.kind==='marathon'?'마라톤':(g.opt.kind==='stage'?'스테이지':(S&&S.ta?'타임 어택':'엄마 말씀')));
  const mmss=(tt)=>{const mi=Math.floor(tt/60),se=Math.floor(tt%60);return (mi<10?'0':'')+mi+':'+(se<10?'0':'')+se;};
  const py=v.by+VIS*cs-3.4*cs;
  panel(lx-L.lw/2,py,L.lw,3.4*cs,false);
  txt(mn,lx,py+0.85*cs,cs*0.5,'rgba(255,255,255,0.7)','center','700');
  txt(mmss((S&&S.ta)?S.t:g.elapsed),lx,py+2.2*cs,cs*0.9,'#fff','center','800');
  const sx2=(hb?hb.x:v.bx-0.7*cs-L.lw)-0.7*cs-4.8*cs;
  if(sx2>=cs*0.4){
    panel(sx2,v.by,4.8*cs,9.4*cs,false);
    txt('기록',sx2+2.4*cs,v.by+0.9*cs,cs*0.5,'rgba(255,255,255,0.7)','center','700');
    const rowsS=[['블록',String(g.st.pieces)],['테트리스',String(g.st.tetris)]];
    if(modern2){rowsS.push(['T-스핀',String(g.st.tspin)]);rowsS.push(['최대 콤보',String(g.st.combo)]);}
    rowsS.push(['라인',String(g.lines)]);
    for(let i=0;i<rowsS.length;i++){
      const ry=v.by+2.2*cs+i*1.6*cs;
      txt(rowsS[i][0],sx2+0.6*cs,ry,cs*0.5,'rgba(255,255,255,0.65)','left','600');
      txt(rowsS[i][1],sx2+4.2*cs,ry,cs*0.65,'#fff','right','800');
    }
  }
  const sx3=nb.x+nb.w+0.7*cs;
  if(sx3+4.8*cs<=W-cs*0.4){
    panel(sx3,v.by,4.8*cs,7.6*cs,false);
    const stn=g.level+(classic?1:0);
    const ti2=(S instanceof Scene)?S.theme:(((g.level-1)%THEMES.length)+THEMES.length)%THEMES.length;
    txt('스테이지',sx3+2.4*cs,v.by+0.9*cs,cs*0.5,'rgba(255,255,255,0.7)','center','700');
    txt(String(stn),sx3+2.4*cs,v.by+2.9*cs,cs*1.9,'#ffe03a','center','900');
    txt(THEMES[ti2].name,sx3+2.4*cs,v.by+4.7*cs,cs*0.7,'#fff','center','700');
    if(g.opt.kind==='marathon'){
      const pr=(g.lines%10)/10;
      ctx.fillStyle='rgba(255,255,255,0.15)';
      ctx.fillRect(sx3+0.6*cs,v.by+5.7*cs,3.6*cs,0.5*cs);
      ctx.fillStyle='#4cf05f';
      ctx.fillRect(sx3+0.6*cs,v.by+5.7*cs,3.6*cs*pr,0.5*cs);
      txt('다음까지 '+(10-g.lines%10)+'줄',sx3+2.4*cs,v.by+6.7*cs,cs*0.45,'rgba(255,255,255,0.7)','center','600');
    }
  }
  panel(nb.x,nb.y,nb.w,nb.h,false);
  txt('다음',nb.x+nb.w/2,nb.y+0.5*cs,cs*0.42,'rgba(255,255,255,0.7)','center','700');
  const nx=nb.x+nb.w/2;
  for(let i=0;i<nb.count&&i<g.queue.length;i++){
    if(i===0)drawMini(g,g.queue[0],nx,nb.y+0.9*cs+1.5*cs,cs*0.8,1);
    else drawMini(g,g.queue[i],nx,nb.y+0.9*cs+3.0*cs+(i-1)*2.0*cs+1.0*cs,cs*0.62,1);
  }
  const hx=nb.x,hy=nb.y+nb.h+0.8*cs,hw=nb.w,hh=v.by+VIS*cs-hy;
  if(hh>cs*4){
    rr(hx,hy,hw,hh,cs*0.3);
    ctx.fillStyle='rgba(2,14,10,0.85)';
    ctx.fill();
    const hp=tint('panel','#8fffc0');
    if(hp){
      nine(hp,hx,hy,hw,hh,cs*0.9);
      rr(hx+cs*0.28,hy+cs*0.28,hw-cs*0.56,hh-cs*0.56,cs*0.2);
    }
    ctx.save();
    ctx.clip();
    dsMatrix(hx,hy,hw,hh,Math.max(6,cs*0.6),'rgba(70,255,150,0.28)',4);
    const hs2=Math.min(hw*0.8/12,hh*0.78/23);
    const sce=(S instanceof Scene);
    const pose=sce?{t:S.t,run:1,fast:10,air:S.air,flip:S.flip,scared:!!S.scared&&!S.over&&!S.win,dead:S.over,win:S.win,cheer:S.boost>0.5}:{t:performance.now()/1000,run:0};
    const gy2=hy+hh*0.5+11*hs2;
    ctx.fillStyle='rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(hx+hw/2,gy2+hs2*0.3,hs2*5,hs2*0.9,0,0,6.2832);
    ctx.fill();
    drawHero(hx+hw/2,gy2+(sce?S.cy*0.5:0),hs2,pose);
    ctx.restore();
    if(!hp){
      rr(hx,hy,hw,hh,cs*0.3);
      ctx.strokeStyle='rgba(120,255,180,0.5)';
      ctx.lineWidth=1.5;
      ctx.stroke();
    }
  }
}
function drawHudP(){
  if(L.ds){drawHudDs();return;}
  const g=P;
  const cs=g.view.cs;
  const classic=g.cfg.mode==='classic';
  const hb=L.holdBox,nb=L.nextBox;
  if(hb){
    panel(hb.x,hb.y,hb.w,hb.h,false);
    txt('홀드',hb.x+hb.w/2,hb.y+hb.h*(L.land?0.2:0.18),cs*0.42,'rgba(255,255,255,0.6)','center','700');
    if(g.hold)drawMini(g,g.hold,hb.x+hb.w/2,hb.y+hb.h*0.6,hb.cell,g.canHold?1:0.35);
  }
  panel(nb.x,nb.y,nb.w,nb.h,classic);
  txt('다음',nb.x+nb.w/2,nb.y+(nb.horizontal?nb.h*0.18:0.65*cs),cs*0.42,classic?'#fff':'rgba(255,255,255,0.6)','center','700');
  for(let i=0;i<nb.count&&i<g.queue.length;i++){
    let cx,cy;
    if(nb.horizontal){
      cx=nb.x+(nb.w-nb.count*nb.step)/2+nb.step*(i+0.5);
      cy=nb.y+nb.h*0.6;
    }else{
      cx=nb.x+nb.w/2;
      cy=nb.y+1.0*cs+nb.step*(i+0.5);
    }
    drawMini(g,g.queue[i],cx,cy,nb.cell,1);
  }
  const col=classic?'#fff':'rgba(255,255,255,0.55)';
  if(L.land){
    const x=L.statsX;
    let y=L.statsY;
    const lineTxt=g.goal?g.lines+'/'+g.goal:String(g.lines);
    const items=classic?[['점수',fmt(g.score)],['라인',String(g.lines)],['레벨',String(g.level)],['최고',fmt(hi)]]:(g.opt.kind==='vs'?[['점수',fmt(g.score)],['레벨',String(g.level)],['라인',String(g.lines)],['공격',String(g.sent)]]:[['점수',fmt(g.score)],['레벨',String(g.level)],['라인',lineTxt],['최고',fmt(hi)]]);
    for(let i=0;i<items.length;i++){
      txt(items[i][0],x,y,cs*0.45,col,'left','600');
      txt(items[i][1],x,y+cs*0.95,cs*0.85,'#fff','left','700');
      y+=2.1*cs;
    }
  }else{
    const y=L.statsY+cs*0.3;
    const x0=g.view.bx,x1=g.view.bx+COLS*cs;
    txt('점수 '+fmt(g.score),x0,y,cs*0.58,'#fff','left','700');
    txt('레벨 '+g.level,(x0+x1)/2+cs*0.6,y,cs*0.58,'#fff','center','700');
    txt('라인 '+(g.goal?g.lines+'/'+g.goal:g.lines),x1,y,cs*0.58,'#fff','right','700');
    if(classic)txt('최고 '+fmt(hi),x1,nb.y+nb.h*0.5,cs*0.7,'#fff','right','700');
  }
}
function drawHudA(){
  const a=A,v=a.view,acs=v.cs;
  txt(AI?DIFF_NAMES[AI.diff]:'상대 집',v.bx,v.by-acs*1.1,acs*1.05,'#fff','left','700');
  txt('라인 '+a.lines+'  공격 '+a.sent,v.bx,v.by+VIS*acs+acs*1.2,acs*0.9,'rgba(255,255,255,0.8)','left','600');
}

function drawParticles(){
  for(let i=0;i<particles.length;i++){
    const p=particles[i];
    ctx.globalAlpha=Math.max(0,1-p.t/p.life);
    ctx.fillStyle=p.c;
    ctx.fillRect(p.x,p.y,p.s,p.s);
  }
  ctx.globalAlpha=1;
}

function drawButtons(){
  if(state!=='play')return;
  for(let i=0;i<btns.length;i++){
    const b=btns[i];
    if(!b.ui&&!touch)continue;
    const down=pressed[b.id]>0;
    const bi=tint(down?'rounddn':'round',b.id==='hard'||b.id==='hold'?'#e08a3c':'#5f74c8');
    if(bi){
      const d=b.r*2.2;
      ctx.globalAlpha=b.ui?0.94:OPT.bop;
      ctx.drawImage(bi,b.x-d/2,b.y-d/2,d,d);
      ctx.globalAlpha=1;
      let lb=b.label;
      if(b.id==='sound'&&muted)lb='끔';
      txt(lb,b.x,b.y+(down?b.r*0.06:-b.r*0.03),(lb.length>1&&lb!=='II')?b.r*0.42:b.r*0.8,'#fff','center','800');
      continue;
    }
    ctx.beginPath();
    ctx.arc(b.x,b.y,b.r,0,6.2832);
    ctx.fillStyle=down?'rgba(255,255,255,0.34)':'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.38)';
    ctx.lineWidth=2;
    ctx.stroke();
    let lab=b.label;
    if(b.id==='sound'&&muted)lab='끔';
    const sz=(lab.length>1&&lab!=='II')?b.r*0.42:b.r*0.8;
    txt(lab,b.x,b.y+(lab.length>2?0:b.r*0.04),sz,'rgba(255,255,255,0.9)','center','700');
  }
}

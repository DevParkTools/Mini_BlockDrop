'use strict';
function pt(e){
  const r=canvas.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
}
function hitButton(p){
  let best=null,bd=1e9;
  for(let i=0;i<btns.length;i++){
    const b=btns[i];
    if(!b.ui&&!touch)continue;
    const d=Math.hypot(p.x-b.x,p.y-b.y);
    if(d<=Math.max(b.r*1.25,26)&&d<bd){best=b;bd=d;}
  }
  return best;
}

canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();
  audio();
  const p=pt(e);
  if(state==='play'){
    const b=hitButton(p);
    if(!b){
      if(P&&OPT.swipe&&(touch||e.pointerType==='touch'||e.pointerType==='pen')){
        const gs={x0:p.x,y0:p.y,lx:p.x,ly:p.y,ax:0,ay:0,t0:performance.now(),moved:false,done:false,mode:''};
        gs.timer=setTimeout(()=>{
          if(!gs.moved&&!gs.done&&gest.has(e.pointerId)){
            gs.done=true;
            press('hold');
            release('hold');
          }
        },420);
        gest.set(e.pointerId,gs);
        try{canvas.setPointerCapture(e.pointerId);}catch(err){}
      }
      return;
    }
    if(b.ui){press(b.id);return;}
    active.set(e.pointerId,b.id);
    pressed[b.id]=(pressed[b.id]||0)+1;
    press(b.id);
    vib(6);
    try{canvas.setPointerCapture(e.pointerId);}catch(err){}
    return;
  }
  for(let i=0;i<menu.length;i++){
    const it=menu[i];
    if(p.x>=it.x&&p.x<=it.x+it.w&&p.y>=it.y&&p.y<=it.y+it.h){
      for(let k=0;k<menuNav.length;k++){
        if(menuNav[k].it===it)menuSel=k;
      }
      it.act();
      return;
    }
  }
});
canvas.addEventListener('pointermove',e=>{
  const gs=gest.get(e.pointerId);
  if(!gs||state!=='play')return;
  const p=pt(e);
  const cs=(P&&P.view)?P.view.cs:30;
  const dx=p.x-gs.lx,dy=p.y-gs.ly;
  gs.lx=p.x;
  gs.ly=p.y;
  const tdx=p.x-gs.x0,tdy=p.y-gs.y0;
  if(!gs.moved){
    if(Math.hypot(tdx,tdy)<=cs*0.35)return;
    gs.moved=true;
    gs.mode=Math.abs(tdx)>=Math.abs(tdy)?'h':'v';
  }
  if(gs.mode==='h'){
    gs.ax+=dx;
    const st=cs*0.8;
    while(gs.ax>st){gs.ax-=st;press('right');release('right');}
    while(gs.ax<-st){gs.ax+=st;press('left');release('left');}
  }else if(dy>0){
    gs.ay+=dy;
    const st=cs*1.1;
    while(gs.ay>st){gs.ay-=st;press('down');release('down');}
  }
});
function endGesture(e){
  const gs=gest.get(e.pointerId);
  if(!gs)return;
  gest.delete(e.pointerId);
  clearTimeout(gs.timer);
  if(gs.done||state!=='play'||e.type==='pointercancel')return;
  const cs=(P&&P.view)?P.view.cs:30;
  const dt=performance.now()-gs.t0;
  if(!gs.moved){
    if(dt<320){press('rotR');release('rotR');}
  }else if(gs.mode==='v'&&gs.ly-gs.y0<-cs*2.5&&dt<400){
    press('hard');
  }
}
function endPointer(e){
  endGesture(e);
  const id=active.get(e.pointerId);
  if(id){
    active.delete(e.pointerId);
    pressed[id]=Math.max(0,(pressed[id]||1)-1);
    release(id);
  }
}
canvas.addEventListener('pointerup',endPointer);
canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('contextmenu',e=>e.preventDefault());

const keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotR',KeyX:'rotR',KeyZ:'rotL',ControlLeft:'rotL',ControlRight:'rotL',Space:'hard',KeyC:'hold',ShiftLeft:'hold',ShiftRight:'hold'};
window.addEventListener('keydown',e=>{
  audio();
  const c=e.code;
  if(state!=='play'){
    if(c==='ArrowUp'||c==='ArrowDown'||c==='ArrowLeft'||c==='ArrowRight'||c==='Space'||c==='Enter'||c==='Escape'){
      e.preventDefault();
      if(!e.repeat)menuKey(c);
    }else if(c==='KeyP'&&state==='pause'){
      menuAction('resume');
    }
    return;
  }
  if(c==='KeyP'||c==='Escape'){
    e.preventDefault();
    if(!e.repeat)togglePause();
    return;
  }
  if(c==='KeyM'){
    if(!e.repeat)muted=!muted;
    return;
  }
  const a=keyMap[c];
  if(a){
    e.preventDefault();
    if(e.repeat)return;
    press(a);
  }
});
window.addEventListener('keyup',e=>{
  const a=keyMap[e.code];
  if(a)release(a);
});
window.addEventListener('blur',()=>{
  if(state==='play'&&!VS)togglePause();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&state==='play'&&!VS)togglePause();
});
window.addEventListener('resize',layout);
window.addEventListener('orientationchange',()=>setTimeout(layout,200));

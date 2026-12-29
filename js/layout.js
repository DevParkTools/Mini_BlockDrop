'use strict';
function layout(){
  W=window.innerWidth;
  H=window.innerHeight;
  dpr=DPQuality.ratio;
  canvas.width=Math.round(W*dpr);
  canvas.height=Math.round(H*dpr);
  canvas.style.width=W+'px';
  canvas.style.height=H+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  btns=[];
  L={land:W>H,cs:20};
  if(P){
    const battle=!!A;
    const modern=P.cfg.mode!=='classic';
    const land=W>H;
    const ur=Math.max(15,Math.min(W,H)*0.035);
    let cs,bx,by;
    if(!battle&&(!land||!touch)){
      layoutDs(modern,land,ur);
    }else if(land){
      const asc=touch?0.5:0.7;
      if(battle)cs=Math.min(H*0.94/VIS,W/(2*(10.4+10*asc)));
      else cs=Math.min(H*0.94/VIS,W/(touch?24:22));
      bx=battle?W/2-5*cs:(W-COLS*cs)/2;
      by=(H-VIS*cs)/2;
      const nc=modern?(touch?3:6):1;
      L={land:true,cs:cs,
        holdBox:modern?{x:bx-4.6*cs,y:by,w:4*cs,h:3.6*cs,cell:cs*0.62}:null,
        nextBox:{x:bx+COLS*cs+0.6*cs,y:by,w:4*cs,h:(1+nc*2.4)*cs+0.2*cs,cell:cs*0.6,step:2.4*cs,horizontal:false,count:nc},
        statsX:bx-4.6*cs,statsY:modern?by+4.7*cs:by+0.9*cs};
      P.view={bx:bx,by:by,cs:cs};
      if(S){
        const sx=L.nextBox.x+L.nextBox.w+0.6*cs;
        const sw=Math.max(80,W-sx-0.6*cs);
        const sy=ur*3.6;
        L.scene={x:sx,y:sy,w:sw,h:Math.max(60,Math.min(sw*0.62,H*0.66-sy))};
      }
      if(battle){
        const acs=cs*asc;
        A.view={bx:bx+COLS*cs+0.6*cs+4*cs+0.8*cs,by:by+1.3*acs,cs:acs};
      }
      btns.push({id:'pause',label:'II',x:W-ur*1.7,y:ur*1.7,r:ur,ui:true});
      btns.push({id:'sound',label:'소리',x:W-ur*4.5,y:ur*1.7,r:ur,ui:true});
      if(touch){
        const r=Math.min(bx*0.16,H*0.085);
        const lx=bx;
        const rx0=bx+COLS*cs;
        const rw=W-rx0;
        btns.push({id:'left',label:'◀',x:lx*0.2,y:H*0.70,r:r});
        btns.push({id:'right',label:'▶',x:lx*0.6,y:H*0.70,r:r});
        btns.push({id:'down',label:'▼',x:lx*0.4,y:H*0.89,r:r});
        btns.push({id:'rotL',label:'↺',x:rx0+rw*0.34,y:H*0.70,r:r});
        btns.push({id:'rotR',label:'↻',x:rx0+rw*0.76,y:H*0.70,r:r});
        if(modern){
          btns.push({id:'hold',label:'홀드',x:rx0+rw*0.34,y:H*0.89,r:r});
          btns.push({id:'hard',label:'드롭',x:rx0+rw*0.76,y:H*0.89,r:r});
        }
      }
    }else{
      const ctrl=touch?Math.min(H*0.25,W*0.62):0;
      const sh=S?Math.min(H*0.18,W*0.55):0;
      const stop=S?sh+8:0;
      if(battle)cs=Math.min(W*0.97/16,(H-ctrl-6)/24.3);
      else cs=Math.min(W*0.94/COLS,(H-ctrl-6-stop)/24.3);
      const content=24.2*cs;
      const y0=stop+Math.max(3,(H-ctrl-stop-content)/2);
      bx=battle?(W-16*cs)/2+0.5*cs:(W-COLS*cs)/2;
      const stripY=y0+1.0*cs;
      by=stripY+3.2*cs;
      const nc=modern?3:1;
      L={land:false,cs:cs,statsY:y0+0.4*cs,
        holdBox:modern?{x:bx,y:stripY,w:3*cs,h:3*cs,cell:cs*0.55}:null,
        nextBox:modern?{x:bx+3.3*cs,y:stripY,w:6.7*cs,h:3*cs,cell:cs*0.48,step:2.23*cs,horizontal:true,count:nc}:{x:bx,y:stripY,w:3*cs,h:3*cs,cell:cs*0.5,step:2.3*cs,horizontal:true,count:1}};
      P.view={bx:bx,by:by,cs:cs};
      if(battle)A.view={bx:bx+10.5*cs,by:by,cs:cs*0.5};
      if(S)L.scene={x:W*0.02,y:4,w:W*0.96,h:sh};
      if(touch){
        const top=H-ctrl;
        const r=Math.min(W*0.088,ctrl*0.23);
        const y1=top+ctrl*0.30;
        const y2=top+ctrl*0.72;
        btns.push({id:'left',label:'◀',x:W*0.115,y:y1,r:r});
        btns.push({id:'right',label:'▶',x:W*0.325,y:y1,r:r});
        btns.push({id:'down',label:'▼',x:W*0.22,y:y2,r:r});
        btns.push({id:'rotL',label:'↺',x:W*0.675,y:y1,r:r});
        btns.push({id:'rotR',label:'↻',x:W*0.885,y:y1,r:r});
        if(modern){
          btns.push({id:'hold',label:'홀드',x:W*0.885,y:y2,r:r});
          btns.push({id:'hard',label:'드롭',x:W*0.675,y:y2,r:r});
        }
        const sr=Math.min(r*0.8,ur*1.2);
        btns.push({id:'pause',label:'II',x:W*0.5,y:y1,r:sr,ui:true});
        btns.push({id:'sound',label:'소리',x:W*0.5,y:y2,r:sr,ui:true});
      }else{
        btns.push({id:'pause',label:'II',x:W-ur*1.7,y:ur*1.7,r:ur,ui:true});
        btns.push({id:'sound',label:'소리',x:W-ur*4.5,y:ur*1.7,r:ur,ui:true});
      }
    }
  }
  tuneButtons();
  buildMenu();
}
function tuneButtons(){
  const at={};
  for(let i=0;i<btns.length;i++){
    const b=btns[i];
    if(b.ui)continue;
    b.r*=OPT.bsz;
    if(OPT.left)b.x=W-b.x;
    at[b.id]=b;
  }
  if(!OPT.left)return;
  for(const p of [['left','right'],['rotL','rotR']]){
    const a=at[p[0]],b=at[p[1]];
    if(a&&b){const x=a.x;a.x=b.x;b.x=x;}
  }
}

function layoutDs(modern,land,ur){
  const ctrl=touch?Math.min(H*0.25,W*0.62):0;
  const topH=H*0.3;
  const band=Math.max(18,Math.min(W,H)*0.045);
  const rh=H-topH-ctrl;
  const cs=Math.min(rh*0.96/(VIS+0.9),W/20.6);
  const bx=(W-COLS*cs)/2;
  const by=topH+(rh-VIS*cs)/2;
  const lw=4.2*cs;
  const sh=topH-band-6;
  const sw=land?Math.min(W*0.94,sh*5):W*0.96;
  const nc=modern?6:1;
  L={land:land,ds:true,cs:cs,band:band,topH:topH,lw:lw,
    scene:{x:(W-sw)/2,y:band+3,w:sw,h:sh},
    holdBox:modern?{x:bx-0.7*cs-lw,y:by,w:lw,h:3.6*cs,cell:cs*0.62}:null,
    nextBox:{x:bx+COLS*cs+0.7*cs,y:by,w:lw,h:(0.9+3.0+(nc-1)*2.0+0.3)*cs,count:nc}};
  P.view={bx:bx,by:by,cs:cs};
  if(touch){
    const top=H-ctrl;
    const r=Math.min(W*0.088,ctrl*0.23);
    const y1=top+ctrl*0.30;
    const y2=top+ctrl*0.72;
    btns.push({id:'left',label:'◀',x:W*0.115,y:y1,r:r});
    btns.push({id:'right',label:'▶',x:W*0.325,y:y1,r:r});
    btns.push({id:'down',label:'▼',x:W*0.22,y:y2,r:r});
    btns.push({id:'rotL',label:'↺',x:W*0.675,y:y1,r:r});
    btns.push({id:'rotR',label:'↻',x:W*0.885,y:y1,r:r});
    if(modern){
      btns.push({id:'hold',label:'홀드',x:W*0.885,y:y2,r:r});
      btns.push({id:'hard',label:'드롭',x:W*0.675,y:y2,r:r});
    }
    const sr=Math.min(r*0.8,ur*1.2);
    btns.push({id:'pause',label:'II',x:W*0.5,y:y1,r:sr,ui:true});
    btns.push({id:'sound',label:'소리',x:W*0.5,y:y2,r:sr,ui:true});
  }else{
    btns.push({id:'pause',label:'II',x:W-ur*1.7,y:H-ur*1.7,r:ur,ui:true});
    btns.push({id:'sound',label:'소리',x:W-ur*4.5,y:H-ur*1.7,r:ur,ui:true});
  }
}

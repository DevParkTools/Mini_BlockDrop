'use strict';
function rr(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y);
  ctx.arcTo(x+w,y,x+w,y+r,r);
  ctx.lineTo(x+w,y+h-r);
  ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
  ctx.lineTo(x+r,y+h);
  ctx.arcTo(x,y+h,x,y+h-r,r);
  ctx.lineTo(x,y+r);
  ctx.arcTo(x,y,x+r,y,r);
  ctx.closePath();
}
function txt(s,x,y,size,color,align,weight){
  ctx.font=(weight||'600')+' '+Math.max(9,size)+'px '+FONT;
  ctx.fillStyle=color;
  ctx.textAlign=align||'left';
  ctx.textBaseline='middle';
  ctx.fillText(s,x,y);
}
function fmt(n){
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}

const blockCache={};
function shade(col,amt){
  const n=parseInt(col.slice(1),16);
  let r=n>>16,g=(n>>8)&255,b=n&255;
  if(amt>0){r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt;}
  else{r*=1+amt;g*=1+amt;b*=1+amt;}
  return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
}
function blockSprite(col,s){
  const px=Math.max(4,Math.round(s*dpr));
  const key=col+'|'+px;
  let c=blockCache[key];
  if(c)return c;
  if(typeof document.createElement!=='function')return null;
  c=document.createElement('canvas');
  c.width=px;
  c.height=px;
  const g=c.getContext('2d');
  const e=Math.max(1,px*0.13);
  const gr=g.createLinearGradient(0,0,px,px);
  gr.addColorStop(0,shade(col,0.3));
  gr.addColorStop(0.5,col);
  gr.addColorStop(1,shade(col,-0.32));
  g.fillStyle=gr;
  g.fillRect(0,0,px,px);
  g.fillStyle='rgba(255,255,255,0.5)';
  g.fillRect(0,0,px,e);
  g.fillRect(0,0,e,px);
  g.fillStyle='rgba(0,0,0,0.36)';
  g.fillRect(0,px-e,px,e);
  g.fillRect(px-e,0,e,px);
  g.fillStyle=shade(col,0.12);
  g.fillRect(e,e,px-2*e,px-2*e);
  g.fillStyle='rgba(255,255,255,0.3)';
  g.beginPath();
  g.ellipse(px*0.38,px*0.32,px*0.26,px*0.12,-0.5,0,6.2832);
  g.fill();
  g.fillStyle='rgba(255,255,255,0.85)';
  g.beginPath();
  g.arc(px*0.22,px*0.2,Math.max(0.8,px*0.04),0,6.2832);
  g.fill();
  g.strokeStyle='rgba(0,0,0,0.5)';
  g.lineWidth=1;
  g.strokeRect(0.5,0.5,px-1,px-1);
  blockCache[key]=c;
  return c;
}
const BLK={};
for(const k in COLORS)BLK[COLORS[k]]='blk_'+k;
function cell(x,y,s,col,a){
  const sp=art(BLK[col])||blockSprite(col,s);
  if(sp){
    ctx.globalAlpha=a;
    ctx.drawImage(sp,x,y,s,s);
    ctx.globalAlpha=1;
    return;
  }
  const e=Math.max(1,s*0.16);
  ctx.globalAlpha=a;
  ctx.fillStyle=col;
  ctx.fillRect(x+0.5,y+0.5,s-1,s-1);
  ctx.fillStyle='rgba(255,255,255,0.3)';
  ctx.fillRect(x+0.5,y+0.5,s-1,e);
  ctx.fillRect(x+0.5,y+0.5,e,s-1);
  ctx.fillStyle='rgba(0,0,0,0.3)';
  ctx.fillRect(x+0.5,y+s-0.5-e,s-1,e);
  ctx.fillRect(x+s-0.5-e,y+0.5,e,s-1);
  ctx.globalAlpha=1;
}
const CLW=CP.map(p=>'clw_'+p[0].slice(1));
const CLS={};
for(const p of CP)for(const c of p)CLS[c]='cls_'+c.slice(1);
function cellClassic(x,y,s,t,lv,a){
  const p=CP[lv%10];
  const role=ROLE[t];
  const i=Math.max(1,s*0.07);
  ctx.globalAlpha=a;
  ctx.fillStyle='#000';
  ctx.fillRect(x,y,s,s);
  const sp=art(role===0?CLW[lv%10]:CLS[role===1?p[0]:p[1]]);
  if(sp){
    ctx.drawImage(sp,x,y,s,s);
    ctx.globalAlpha=1;
    return;
  }
  ctx.fillStyle=role===0?'#fcfcfc':(role===1?p[0]:p[1]);
  ctx.fillRect(x+i,y+i,s-2*i,s-2*i);
  if(role===0){
    ctx.fillStyle=p[0];
    ctx.fillRect(x+s*0.28,y+s*0.28,s*0.44,s*0.44);
  }
  ctx.fillStyle='#fcfcfc';
  ctx.fillRect(x+i,y+i,Math.max(1,s*0.2),Math.max(1,s*0.2));
  ctx.globalAlpha=1;
}
function cellT(g,t,x,y,s,a){
  if(g.cfg.mode==='classic')cellClassic(x,y,s,t,g.level,a);
  else cell(x,y,s,COLORS[t],a);
}

function drawMini(g,t,cx,cy,s,a){
  const m=SHAPES[t];
  const n=m.length;
  let minR=n,maxR=-1,minC=n,maxC=-1;
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){
      if(m[i][j]){
        if(i<minR)minR=i;
        if(i>maxR)maxR=i;
        if(j<minC)minC=j;
        if(j>maxC)maxC=j;
      }
    }
  }
  const ox=cx-(maxC-minC+1)*s/2;
  const oy=cy-(maxR-minR+1)*s/2;
  for(let i=minR;i<=maxR;i++){
    for(let j=minC;j<=maxC;j++){
      if(m[i][j])cellT(g,t,ox+(j-minC)*s,oy+(i-minR)*s,s,a);
    }
  }
}
function panel(x,y,w,h,classic){
  const pi=art('panel');
  if(pi){
    nine(pi,x,y,w,h,Math.min(Math.min(w,h)*0.22,30));
    return;
  }
  rr(x,y,w,h,Math.min(w,h)*0.08);
  ctx.fillStyle=classic?'rgba(0,0,0,0.85)':'rgba(0,0,12,0.55)';
  ctx.fill();
  ctx.strokeStyle=classic?'#fff':'rgba(255,255,255,0.16)';
  ctx.lineWidth=classic?2:1.5;
  ctx.stroke();
}

const DECO=TYPES.map(t=>'deco_'+t);
function drawBubbles(hue){
  const m=Math.min(W,H);
  if(art(DECO[0])){
    const now=performance.now()/1000;
    ctx.globalAlpha=0.22;
    for(let i=0;i<16&&i<bubbles.length;i++){
      const b=bubbles[i];
      const img=art(DECO[i%7]);
      if(!img)continue;
      const d=b.r*m*3.6;
      ctx.save();
      ctx.translate(b.x*W,b.y*H);
      ctx.rotate(b.h+now*(i%2?0.25:-0.2));
      ctx.drawImage(img,-d/2,-d/2,d,d);
      ctx.restore();
    }
    ctx.globalAlpha=1;
    return;
  }
  for(let i=0;i<bubbles.length;i++){
    const b=bubbles[i];
    const h=(b.h+hue)%360;
    const cx=b.x*W,cy=b.y*H,r=b.r*m*1.4;
    ctx.beginPath();
    ctx.arc(cx,cy,r,0,6.2832);
    ctx.fillStyle='hsla('+h+',90%,60%,0.08)';
    ctx.fill();
    ctx.strokeStyle='hsla('+h+',95%,70%,0.35)';
    ctx.lineWidth=1.5;
    ctx.stroke();
  }
}

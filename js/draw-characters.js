'use strict';
function drawHero(x,y,s0,o){
  const t=o.t||0;
  const sp=art(heroFrame(o));
  if(sp){
    const k=s0/1.5;
    ctx.save();
    ctx.translate(x,y);
    if(o.flip){ctx.translate(0,-13*k);ctx.rotate(o.flip);ctx.translate(0,13*k);}
    ctx.drawImage(sp,-22*k,-40*k,44*k,44*k);
    ctx.restore();
    return;
  }
  const u=s0*0.85;
  const OL='#1a1430';
  const air=!!o.air;
  const run=air?0:(o.run===undefined?1:o.run);
  const ph=t*(o.fast||10);
  const bob=run?-Math.abs(Math.sin(ph))*0.9*u:Math.sin(t*3)*0.2*u;
  ctx.save();
  ctx.translate(x,y);
  if(o.flip){ctx.translate(0,-10*u);ctx.rotate(o.flip);ctx.translate(0,10*u);}
  else if(o.dead){ctx.translate(0,-10*u);ctx.rotate(Math.sin(t*10)*0.5);ctx.translate(0,10*u);}
  else ctx.rotate(air?0.08:0.13);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const seg=(x1,y1,x2,y2,w,col)=>{
    ctx.strokeStyle=OL;
    ctx.lineWidth=w+u*0.9;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.strokeStyle=col;
    ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  };
  const hipY=-7*u+bob;
  const shoe=(fx,fy,ang,col)=>{
    ctx.save();
    ctx.translate(fx,fy);
    ctx.rotate(ang);
    rr(-1.8*u,-0.4*u,5.2*u,2.2*u,1.1*u);
    ctx.fillStyle=col;
    ctx.fill();
    ctx.strokeStyle=OL;
    ctx.lineWidth=u*0.8;
    ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.fillRect(-1.2*u,1.1*u,4.2*u,0.5*u);
    ctx.fillStyle='rgba(255,255,255,0.35)';
    ctx.fillRect(1.2*u,0,1.8*u,0.5*u);
    ctx.restore();
  };
  const leg=(i)=>{
    const p=ph+(i?Math.PI:0);
    let a1,a2;
    if(air){
      a1=i?1.15:-0.55;
      a2=i?0.15:-1.9;
    }else if(run){
      a1=Math.sin(p)*0.95;
      a2=a1-(0.55+0.55*Math.sin(p+1.3))*1.1;
    }else{
      a1=i?0.12:-0.12;
      a2=a1;
    }
    const hx=0.2*u;
    const kx=hx+Math.sin(a1)*3*u,ky=hipY+Math.cos(a1)*3*u;
    let fx=kx+Math.sin(a2)*2.8*u,fy=ky+Math.cos(a2)*2.8*u;
    if(fy>-1.7*u)fy=-1.7*u;
    const col=i?'#2c3466':'#1f2650';
    seg(hx,hipY,kx,ky,2.5*u,col);
    seg(kx,ky,fx,fy,2.3*u,col);
    shoe(fx,fy,air?-a2*0.3:-a2*0.35,i?'#e8433a':'#b02f2a');
  };
  const arm=(i)=>{
    const p=ph+(i?0:Math.PI);
    let a1,a2;
    if(o.win||o.cheer){
      a1=i?2.0:3.3;
      a2=(i?2.4:3.3)+Math.sin(t*10+i)*0.3;
    }else if(air){
      a1=i?1.9:-1.0;
      a2=i?1.5:-0.5;
    }else if(run){
      a1=Math.sin(p)*0.95;
      a2=a1+0.8+0.5*Math.sin(p);
    }else{
      a1=i?0.1:-0.1;
      a2=a1+0.3;
    }
    const sx=0.5*u,sy=-12*u+bob;
    const ex=sx+Math.sin(a1)*2.6*u,ey=sy+Math.cos(a1)*2.6*u;
    const hx=ex+Math.sin(a2)*2.4*u,hy=ey+Math.cos(a2)*2.4*u;
    const col=i?'#3b6fe0':'#2c56b8';
    seg(sx,sy,ex,ey,2.1*u,col);
    seg(ex,ey,hx,hy,1.9*u,col);
    ctx.fillStyle='#ffd2a8';
    ctx.strokeStyle=OL;
    ctx.lineWidth=u*0.7;
    ctx.beginPath();ctx.arc(hx,hy,1.2*u,0,6.2832);ctx.fill();ctx.stroke();
  };
  leg(0);
  arm(0);
  rr(-4.9*u,-12.4*u+bob,3.4*u,5.4*u,1.2*u);
  ctx.fillStyle='#b8742e';
  ctx.fill();
  ctx.strokeStyle=OL;
  ctx.lineWidth=u*0.8;
  ctx.stroke();
  ctx.fillStyle='#7a4a1e';
  ctx.fillRect(-4.5*u,-10.6*u+bob,2.6*u,0.8*u);
  rr(-2.6*u,-13*u+bob,5.4*u,6.6*u,1.8*u);
  ctx.fillStyle='#3b6fe0';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle='rgba(170,205,255,0.55)';
  rr(0.9*u,-12.2*u+bob,1.1*u,3.6*u,0.5*u);
  ctx.fill();
  ctx.fillStyle='#ffd23a';
  ctx.fillRect(-2.6*u,-8.3*u+bob,5.4*u,1.1*u);
  ctx.fillStyle='#fff6c0';
  ctx.fillRect(0.6*u,-8.4*u+bob,1.5*u,1.3*u);
  leg(1);
  const tw=Math.sin(t*9);
  const nx=-1.8*u,ny=-13*u+bob;
  seg(nx,ny,nx-3.2*u,ny+0.4*u+tw*0.8*u,1.8*u,'#e8433a');
  seg(nx-3.2*u,ny+0.4*u+tw*0.8*u,nx-6.4*u,ny+0.9*u+Math.sin(t*9+1.2)*1.4*u,1.6*u,'#e8433a');
  const hcx=1*u,hcy=-17.6*u+bob;
  ctx.strokeStyle=OL;
  ctx.lineWidth=u*0.8;
  ctx.fillStyle='#6b3e1f';
  ctx.beginPath();ctx.arc(hcx-4*u,hcy+0.6*u,1.9*u,0,6.2832);ctx.fill();
  ctx.stroke();
  ctx.fillStyle='#ffd2a8';
  ctx.beginPath();ctx.arc(hcx+4.6*u,hcy+0.8*u,0.9*u,0,6.2832);ctx.fill();
  ctx.stroke();
  ctx.beginPath();ctx.arc(hcx,hcy,4.7*u,0,6.2832);
  ctx.fillStyle='#ffd2a8';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle='#e9a878';
  ctx.beginPath();ctx.arc(hcx-1.6*u,hcy+0.6*u,0.9*u,0,6.2832);ctx.fill();
  ctx.fillStyle='rgba(255,120,120,0.5)';
  ctx.beginPath();ctx.arc(hcx+2.1*u,hcy+1.7*u,1*u,0,6.2832);ctx.fill();
  const ex=hcx+2.9*u,ey=hcy-0.3*u;
  if(o.scared){
    ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(ex,ey,1.5*u,0,6.2832);ctx.fill();
    ctx.lineWidth=u*0.5;ctx.stroke();
    ctx.fillStyle='#1b1b2b';
    ctx.beginPath();ctx.arc(ex+0.5*u,ey,0.7*u,0,6.2832);ctx.fill();
    ctx.fillStyle='#7a1b2b';
    ctx.beginPath();ctx.ellipse(hcx+3.7*u,hcy+2.6*u,0.7*u,0.9*u,0,0,6.2832);ctx.fill();
    ctx.fillStyle='#7fd0ff';
    ctx.beginPath();ctx.ellipse(hcx-1.5*u,hcy-3.6*u+Math.abs(Math.sin(t*10))*u,0.6*u,1*u,0,0,6.2832);ctx.fill();
  }else if(o.dead){
    ctx.strokeStyle='#1b1b2b';
    ctx.lineWidth=u*0.55;
    ctx.beginPath();ctx.moveTo(ex-0.9*u,ey-0.9*u);ctx.lineTo(ex+0.9*u,ey+0.9*u);ctx.moveTo(ex+0.9*u,ey-0.9*u);ctx.lineTo(ex-0.9*u,ey+0.9*u);ctx.stroke();
  }else{
    const bl=(t%3.4)>3.28?0.15:1.1;
    ctx.fillStyle='#1b1b2b';
    ctx.beginPath();ctx.ellipse(ex,ey,0.75*u,bl*u,0,0,6.2832);ctx.fill();
    if(bl>0.5){
      ctx.fillStyle='#fff';
      ctx.beginPath();ctx.arc(ex+0.25*u,ey-0.45*u,0.28*u,0,6.2832);ctx.fill();
    }
    ctx.strokeStyle='#a0524a';
    ctx.lineWidth=u*0.5;
    ctx.beginPath();
    if(air||o.win||o.cheer){
      ctx.arc(hcx+3.4*u,hcy+2.5*u,1.0*u,0.1,Math.PI-0.3);
      ctx.fillStyle='#7a1b2b';
      ctx.fill();
    }else{
      ctx.arc(hcx+3.3*u,hcy+2.3*u,0.9*u,0.3,Math.PI-0.5);
    }
    ctx.stroke();
  }
  ctx.beginPath();ctx.arc(hcx,hcy-0.9*u,5.2*u,Math.PI*1.02,Math.PI*1.98);ctx.closePath();
  ctx.fillStyle='#16a89a';
  ctx.fill();
  ctx.strokeStyle=OL;
  ctx.lineWidth=u*0.8;
  ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.35)';
  ctx.beginPath();ctx.ellipse(hcx-1.2*u,hcy-5.2*u,2*u,0.8*u,-0.4,0,6.2832);ctx.fill();
  rr(hcx-5.3*u,hcy-1.6*u,10.6*u,1.4*u,0.7*u);
  ctx.fillStyle='#e8433a';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(hcx+5.8*u,hcy-1.1*u,3.3*u,1*u,0.14,0,6.2832);
  ctx.fillStyle='#0f7f75';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle='#ffd23a';
  ctx.beginPath();ctx.arc(hcx,hcy-6.4*u,1*u,0,6.2832);ctx.fill();
  ctx.lineWidth=u*0.6;
  ctx.stroke();
  arm(1);
  ctx.restore();
}
function drawMon(k,x,y,t,o){
  const OL='#1a1430';
  const sp=art('mon'+k+'_'+((Math.floor((t*8+x*0.07)/6.2832*4)%4+4)%4));
  if(sp){
    ctx.save();
    ctx.translate(x,y);
    if(o.dead){
      const f=Math.min(1,o.dt/0.12);
      ctx.scale(1+f*0.6,1-f*0.85);
      ctx.globalAlpha=Math.max(0,1-o.dt/0.4);
    }
    ctx.fillStyle='rgba(0,0,0,0.22)';
    ctx.beginPath();ctx.ellipse(0,0.3,10,2,0,0,6.2832);ctx.fill();
    if(k===2){
      ctx.fillStyle='rgba(127,233,255,0.2)';
      ctx.beginPath();ctx.arc(0,-13,14,0,6.2832);ctx.fill();
    }
    ctx.drawImage(sp,-15,-27,30,30);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1.3,1.3);
  if(o.dead){
    const f=Math.min(1,o.dt/0.12);
    ctx.scale(1+f*0.6,1-f*0.85);
    ctx.globalAlpha=Math.max(0,1-o.dt/0.4);
  }
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.lineWidth=1.1;
  ctx.strokeStyle=OL;
  const sq=Math.sin(t*8+x*0.07)*0.09;
  ctx.fillStyle='rgba(0,0,0,0.22)';
  ctx.beginPath();ctx.ellipse(0,0.3,8,1.6,0,0,6.2832);ctx.fill();
  const eye=(ex,ey)=>{
    ctx.fillStyle='#fff';
    ctx.beginPath();ctx.ellipse(ex,ey,1.9,2.4,0,0,6.2832);ctx.fill();
    ctx.lineWidth=0.7;ctx.stroke();
    ctx.fillStyle='#1b1b2b';
    ctx.beginPath();ctx.arc(ex-0.5,ey+0.3,0.95,0,6.2832);ctx.fill();
  };
  if(k===0||k===3||k===4){
    const pal=k===0?['#ff7ab6','#ffc0dc','#d94f8c']:(k===3?['#7fd0ff','#d8f3ff','#3d96d4']:['#ff6a2e','#ffb25a','#c2391a']);
    ctx.save();
    ctx.scale(1+sq,1-sq);
    ctx.beginPath();
    ctx.moveTo(-7.5,0);
    ctx.bezierCurveTo(-8.5,-9,-3.5,-12.5,0,-12.5);
    ctx.bezierCurveTo(3.5,-12.5,8.5,-9,7.5,0);
    ctx.closePath();
    ctx.fillStyle=pal[0];
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle=pal[2];
    ctx.beginPath();ctx.moveTo(-7.4,-2);ctx.quadraticCurveTo(0,1.5,7.4,-2);ctx.lineTo(7.5,0);ctx.lineTo(-7.5,0);ctx.closePath();ctx.fill();
    ctx.fillStyle=pal[1];
    ctx.beginPath();ctx.ellipse(-3.2,-8.5,2.2,1.3,-0.6,0,6.2832);ctx.fill();
    ctx.restore();
    if(k===3){
      ctx.fillStyle='#fff';
      ctx.beginPath();ctx.moveTo(-4.5,-11);ctx.quadraticCurveTo(0,-15,4.5,-11);ctx.quadraticCurveTo(2,-9.5,0,-11);ctx.quadraticCurveTo(-2,-9.5,-4.5,-11);ctx.fill();
    }
    if(k===4){
      ctx.fillStyle='#ffd23a';
      for(let i=-1;i<=1;i++){
        ctx.beginPath();ctx.moveTo(i*3.5-1.5,-12);ctx.quadraticCurveTo(i*3.5,-17-Math.sin(t*10+i)*2,i*3.5+1.5,-12);ctx.fill();
      }
    }
    eye(-2.6,-6.5);
    eye(2.6,-6.5);
  }else if(k===1){
    ctx.strokeStyle=OL;
    ctx.lineWidth=1.6;
    for(let i=0;i<3;i++){
      const lx=-4+i*5;
      ctx.beginPath();ctx.moveTo(lx,-2);ctx.lineTo(lx+Math.sin(t*12+i*2)*1.6,0.2);ctx.stroke();
    }
    ctx.lineWidth=1.1;
    ctx.beginPath();ctx.arc(1,-2,8.5,Math.PI,0);ctx.closePath();
    ctx.fillStyle='#ff9a2e';
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle='#c2691a';
    ctx.beginPath();ctx.moveTo(1,-10.4);ctx.lineTo(1,-2);ctx.moveTo(-3.5,-8);ctx.lineTo(-4.5,-2);ctx.moveTo(5.5,-8);ctx.lineTo(6.5,-2);ctx.stroke();
    ctx.fillStyle='#ffc98a';
    ctx.beginPath();ctx.ellipse(-2.5,-7.5,2.6,1.2,-0.5,0,6.2832);ctx.fill();
    ctx.strokeStyle=OL;
    ctx.fillStyle='#f4e6c8';
    for(const sp of [[-4,-8.6],[1,-10.4],[6,-8.4]]){
      ctx.beginPath();ctx.moveTo(sp[0]-1.8,sp[1]+0.6);ctx.lineTo(sp[0],sp[1]-4);ctx.lineTo(sp[0]+1.8,sp[1]+0.6);ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.beginPath();ctx.arc(-8.6,-3.4,3.4,0,6.2832);
    ctx.fillStyle='#7a4a2a';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(-9.6,-4.2,1.2,0,6.2832);ctx.fill();
    ctx.fillStyle='#1b1b2b';
    ctx.beginPath();ctx.arc(-10,-4.1,0.55,0,6.2832);ctx.fill();
  }else{
    const fy=-9+Math.sin(t*3+x*0.05)*2.2;
    ctx.fillStyle='rgba(127,233,255,0.22)';
    ctx.beginPath();ctx.arc(0,fy-2,12,0,6.2832);ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0,fy-9);
    ctx.bezierCurveTo(8,fy-3,7,fy+5,0,fy+4);
    ctx.bezierCurveTo(-7,fy+5,-8,fy-3,0,fy-9);
    ctx.fillStyle='#c9f6ff';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#9fe9ff';
    ctx.beginPath();ctx.moveTo(-3,fy+4);ctx.quadraticCurveTo(Math.sin(t*6)*2,fy+12,3,fy+4);ctx.fill();
    ctx.fillStyle='#1b1b2b';
    ctx.beginPath();ctx.ellipse(-2.4,fy-1.5,1.1,1.8,0,0,6.2832);ctx.ellipse(2.4,fy-1.5,1.1,1.8,0,0,6.2832);ctx.fill();
    ctx.strokeStyle='#1b1b2b';
    ctx.lineWidth=0.7;
    ctx.beginPath();ctx.arc(0,fy+1.4,1.2,0.2,Math.PI-0.2);ctx.stroke();
  }
  ctx.restore();
}

'use strict';
class Scene{
  constructor(){
    this.vw=256;
    this.reset();
  }
  reset(){
    this.t=0;
    this.cam=0;
    this.boost=0;
    this.dist=0;
    this.lastLines=0;
    this.lastLevel=0;
    this.theme=0;
    this.over=false;
    this.fade=0;
    this.cy=0;
    this.cvy=0;
    this.air=false;
    this.flip=0;
    this.flipOn=false;
    this.star=0;
    this.objs=[];
    this.nextX=240;
    this.parts=[];
    this.texts=[];
    this.flash=0;
    this.coins=0;
    this.hud=true;
    this.lastEv=0;
    this.scared=0;
    this.scanT=0;
    this.win=false;
    this.winT=0;
    this.trans=0;
    this.prevTheme=0;
    this.banner=null;
    this.off=1;
    this.goal=0;
    this.twinkle=[];
    for(let i=0;i<40;i++)this.twinkle.push({x:Math.random(),y:Math.random(),p:Math.random()*6.28});
    this.clouds=[];
    for(let i=0;i<8;i++)this.clouds.push({x:Math.random()*600,y:16+Math.random()*50,s:0.7+Math.random()*0.8});
  }
  sync(g){
    this.lastLines=g.lines;
    this.lastLevel=g.level;
    this.off=g.cfg.mode==='classic'?1:0;
    this.theme=((g.level+this.off-1)%THEMES.length+THEMES.length)%THEMES.length;
    this.goal=g.goal||0;
    this.lastEv=g.evId||0;
  }
  setTheme(i,banner){
    if(i===this.theme)return;
    this.prevTheme=this.theme;
    this.theme=i;
    this.trans=1;
    this.flash=0.35;
    if(banner)this.banner={t:0,text:'스테이지 '+(this.lastLevel+this.off),sub:THEMES[i].name};
  }
  addText(text,color){
    this.texts.push({text:text,color:color,t:0});
    if(this.texts.length>3)this.texts.shift();
  }
  burst(x,y,n,kind){
    for(let i=0;i<n;i++){
      if(this.parts.length>120)return;
      this.parts.push({x:x,y:y,vx:(Math.random()-0.5)*90,vy:-40-Math.random()*110,life:0.7+Math.random()*0.5,t:0,kind:kind});
    }
  }
  tick(dt){
    for(let i=this.parts.length-1;i>=0;i--){
      const p=this.parts[i];
      p.t+=dt;
      if(p.t>=p.life){this.parts.splice(i,1);continue;}
      p.x+=p.vx*dt;
      p.y+=p.vy*dt;
      p.vy+=(p.kind==='conf'?40:320)*dt;
    }
    for(let i=this.texts.length-1;i>=0;i--){
      this.texts[i].t+=dt;
      if(this.texts[i].t>1.3)this.texts.splice(i,1);
    }
  }
  spawn(){
    const x=this.nextX;
    const r=Math.random();
    if(r<0.32){
      for(let i=0;i<5;i++)this.objs.push({k:'coin',x:x+i*13,y:GY-12-Math.sin(i/4*Math.PI)*24,got:false});
      this.nextX+=100;
    }else if(r<0.62){
      this.objs.push({k:'slime',x:x,vx:-9,dead:false,dt:0,m:MON[this.theme]});
      this.nextX+=90;
    }else if(r<0.82){
      const w=3+Math.floor(Math.random()*2);
      for(let i=0;i<w;i++){
        this.objs.push({k:'block',x:x+i*12,y:GY-64});
        this.objs.push({k:'coin',x:x+i*12+6,y:GY-26,got:false});
      }
      this.nextX+=w*12+70;
    }else{
      this.objs.push({k:'slime',x:x,vx:-9,dead:false,dt:0,m:MON[this.theme]});
      this.objs.push({k:'slime',x:x+34,vx:-9,dead:false,dt:0,m:MON[this.theme]});
      this.nextX+=120;
    }
  }
  onClear(n){
    this.boost=Math.max(this.boost,[0,0.7,1.3,1.9,3][n]);
    if(!this.air){this.air=true;this.cvy=-215;}
    if(n>=2)this.flipOn=true;
    this.addText(['','+1 라인','+2 라인!','+3 라인!!','싹 다 실었다!!!'][n],['#fff','#fff','#ffe03a','#ff9a2e','#ff4a5e'][n]);
    const cx=this.vw*0.28;
    this.burst(cx,GY+this.cy-12,n*5,'coin');
    if(n>=2){
      for(let i=0;i<this.objs.length;i++){
        const o=this.objs[i];
        const sx=o.x-this.cam;
        if(o.k==='slime'&&!o.dead&&sx>0&&sx<this.vw){
          o.dead=true;
          o.dt=0;
          this.burst(sx,GY-8,6,'spark');
        }
      }
    }
    if(n===4)this.star=3;
  }
  update(dt,g,run){
    if(!run)return;
    this.t+=dt;
    if(g.over&&!this.over){
      this.over=true;
      this.cvy=-150;
      this.air=true;
      this.fade=0;
    }
    if(this.over){
      this.cvy+=520*dt;
      this.cy+=this.cvy*dt;
      this.fade=Math.min(1,this.fade+dt*0.8);
      this.tick(dt);
      return;
    }
    if(g.won&&!this.win){this.win=true;this.air=true;this.cvy=-230;}
    if(this.win){
      this.winT+=dt;
      if(!this.air){this.air=true;this.cvy=-210;this.flipOn=this.winT%2<1;}
      if(Math.random()<dt*40)this.parts.push({x:Math.random()*this.vw,y:-4,vx:(Math.random()-0.5)*30,vy:20+Math.random()*30,life:2.2,t:0,kind:'conf',c:'hsl('+Math.floor(Math.random()*360)+',90%,60%)'});
    }
    if(g.board){
      this.scanT-=dt;
      if(this.scanT<=0){
        this.scanT=0.3;
        let top=ROWS;
        for(let r=0;r<ROWS;r++){
          if(g.board[r].some(Boolean)){top=r;break;}
        }
        this.scared=(ROWS-top)>=15?1:0;
      }
    }
    if(g.ev&&g.ev.id!==this.lastEv){
      this.lastEv=g.ev.id;
      if(g.ev.n>0){
        const ex=this.vw*0.28;
        if(g.ev.tsp>0){
          this.flipOn=true;
          if(!this.air){this.air=true;this.cvy=-235;}
          this.addText('T-스핀!','#c06bff');
          this.burst(ex,GY+this.cy-12,10,'spark');
        }
        if(g.combo>=3){
          this.addText('콤보 '+g.combo,'#4cf05f');
          this.burst(ex,GY+this.cy-16,g.combo*2,'coin');
        }
        if(g.ev.n===4)this.flash=Math.max(this.flash,0.5);
      }
    }
    if(g.lines>this.lastLines){
      const n=g.lines-this.lastLines;
      this.lastLines=g.lines;
      this.onClear(Math.min(4,n));
    }
    if(g.level!==this.lastLevel){
      this.lastLevel=g.level;
      this.setTheme(((g.level+this.off-1)%THEMES.length+THEMES.length)%THEMES.length,true);
    }
    this.boost=Math.max(0,this.boost-dt*0.55);
    const speed=(26+Math.min(g.level,19)*2.5)*(1+this.boost);
    this.cam+=speed*dt;
    this.dist+=speed*dt/8;
    this.star=Math.max(0,this.star-dt);
    this.flash=Math.max(0,this.flash-dt*1.5);
    this.trans=Math.max(0,this.trans-dt/1.4);
    if(this.banner){
      this.banner.t+=dt;
      if(this.banner.t>2.4)this.banner=null;
    }
    if(this.air){
      this.cvy+=520*dt;
      this.cy+=this.cvy*dt;
      if(this.flipOn)this.flip+=dt*9;
      if(this.cy>=0){
        this.cy=0;
        this.cvy=0;
        this.air=false;
        this.flipOn=false;
        this.flip=0;
      }
    }
    while(this.nextX<this.cam+this.vw+40)this.spawn();
    const cxs=this.vw*0.28;
    let jump=false;
    let slimeNear=false;
    for(let i=0;i<this.objs.length;i++){
      const o=this.objs[i];
      if(o.k==='slime'&&!o.dead){
        const d0=o.x-this.cam-cxs;
        if(d0>-12&&d0<120)slimeNear=true;
      }
    }
    for(let i=0;i<this.objs.length;i++){
      const o=this.objs[i];
      const sx=o.x-this.cam;
      if(o.k==='slime'){
        if(o.dead){o.dt+=dt;continue;}
        o.x+=o.vx*dt;
        const d=sx-cxs;
        if(d>0&&d<Math.max(10,speed-o.vx)*0.69)jump=true;
        if(Math.abs(d)<10&&(this.cy>-12||(this.cvy>0&&this.cy>-26))){
          o.dead=true;
          o.dt=0;
          this.burst(sx,GY-8,9,'spark');
          this.burst(sx,GY-1,5,'dust');
          this.addText('+10','#ffe03a');
          if(this.hud!==false)sfx.stomp();
          if(this.air&&this.cvy>0)this.cvy=-95;
        }
      }else if(o.k==='coin'&&!o.got){
        const dx=sx-cxs;
        const cyc=GY+this.cy-10;
        if(Math.abs(dx)<9&&Math.abs(o.y-cyc)<13){
          o.got=true;
          this.coins++;
          this.burst(sx,o.y,2,'spark');
        }
        if(!slimeNear&&o.y<GY-20&&dx>0&&dx<speed*0.3+10)jump=true;
      }
    }
    if(jump&&!this.air){
      this.air=true;
      this.cvy=-190;
    }
    const cam=this.cam;
    this.objs=this.objs.filter(o=>o.x-cam>-40&&!(o.k==='slime'&&o.dead&&o.dt>0.4)&&!(o.k==='coin'&&o.got));
    this.tick(dt);
  }
  rep(sp,par,fn){
    const c=this.cam*par;
    const i0=Math.floor(c/sp)-1;
    const n=Math.ceil(this.vw/sp)+3;
    for(let k=0;k<n;k++){
      const i=i0+k;
      fn(i*sp-c+hsh(i)*sp*0.45,i,hsh(i+91));
    }
  }
  sky2(ti,vw){
    const t=this.t;
    if(ti===1){
      ctx.fillStyle='#c9803c';
      this.rep(130,0.15,(x)=>{
        ctx.beginPath();ctx.moveTo(x-34,GY);ctx.lineTo(x-26,GY-28);ctx.lineTo(x+26,GY-28);ctx.lineTo(x+34,GY);ctx.fill();
        ctx.fillStyle='#e0a060';ctx.fillRect(x-26,GY-28,52,3);ctx.fillStyle='#c9803c';
      });
    }else if(ti===3||ti===5){
      for(let i=0;i<(ti===3?28:10);i++){
        const fy=(t*(ti===3?18:14)+i*29)%GY;
        let fx=(i*43.7+Math.sin(t*(ti===3?0.8:1.5)+i)*(ti===3?5:10)-this.cam*0.4)%vw;
        if(fx<0)fx+=vw;
        ctx.fillStyle=ti===3?'rgba(255,255,255,0.85)':['#e07a2a','#c25a1e','#f2b84a'][i%3];
        if(ti===3)ctx.fillRect(fx,fy,1.6,1.6);else ctx.fillRect(fx,fy,2.6,1.6);
      }
    }else if(ti===4){
      ctx.fillStyle='#3ab5e0';
      ctx.fillRect(0,GY-26,vw,18);
      ctx.fillStyle='rgba(255,255,255,0.55)';
      for(let px=0;px<vw;px+=14)ctx.fillRect(px+((t*6)%14),GY-19+Math.sin(px*0.3+t*2)*2,6,1.2);
    }else if(ti===6){
      ctx.fillStyle='#5a3aa0';
      this.rep(34,0.4,(x,i,r)=>{
        const h=12+r*26;
        ctx.beginPath();ctx.moveTo(x-6,0);ctx.lineTo(x+6,0);ctx.lineTo(x,h);ctx.fill();
      });
    }else if(ti===7){
      this.rep(24,0.25,(x,i,r)=>{
        const h=26+r*40,w=18;
        ctx.fillStyle='#1d1650';
        ctx.fillRect(x,GY-4-h,w,h+4);
        ctx.fillStyle=r<0.5?'#27e3ff':'#ff4ad0';
        ctx.fillRect(x,GY-4-h-1.2,w,1.2);
        for(let j=0;j<h/7;j++){
          for(let q=0;q<3;q++){
            if(hsh(i*13+j*3+q)>0.55){
              ctx.fillStyle=(i+j+q)%2?'#ffd86a':'#ff9ad9';
              ctx.fillRect(x+2+q*5.5,GY-4-h+3+j*7,2.6,3);
            }
          }
        }
      });
    }else if(ti===8){
      ctx.fillStyle='rgba(255,100,200,0.10)';
      ctx.beginPath();ctx.arc(vw*0.5,50,40,0,6.2832);ctx.arc(vw*0.56,62,30,0,6.2832);ctx.fill();
      ctx.fillStyle='rgba(60,220,255,0.10)';
      ctx.beginPath();ctx.arc(vw*0.15,66,32,0,6.2832);ctx.fill();
      const px=vw*0.3,py=40;
      ctx.fillStyle='#5a4cd8';
      ctx.beginPath();ctx.arc(px,py,17,0,6.2832);ctx.fill();
      ctx.fillStyle='rgba(140,128,255,0.55)';
      ctx.beginPath();ctx.ellipse(px-5,py-6,8,5,-0.5,0,6.2832);ctx.fill();
      ctx.strokeStyle='#c9bcff';
      ctx.lineWidth=1.6;
      ctx.beginPath();ctx.ellipse(px,py,29,7,-0.3,0,6.2832);ctx.stroke();
      ctx.fillStyle='#ff9a5e';
      ctx.beginPath();ctx.arc(vw*0.72,28,8,0,6.2832);ctx.fill();
      const k=(t%7)/7;
      if(k<0.12){
        ctx.strokeStyle='rgba(255,255,255,'+(1-k/0.12)+')';
        ctx.lineWidth=1.3;
        ctx.beginPath();ctx.moveTo(vw*(0.9-k*5),10+k*120);ctx.lineTo(vw*(0.9-k*5)+22,10+k*120-10);ctx.stroke();
      }
    }else if(ti===9){
      this.rep(160,0.2,(x)=>{
        ctx.fillStyle='#2a0f10';
        ctx.beginPath();ctx.moveTo(x-52,GY);ctx.lineTo(x-8,GY-50);ctx.lineTo(x+8,GY-50);ctx.lineTo(x+52,GY);ctx.fill();
        ctx.fillStyle='#ff7a2e';
        ctx.beginPath();ctx.moveTo(x-8,GY-50);ctx.lineTo(x+8,GY-50);ctx.lineTo(x+5,GY-45);ctx.lineTo(x-5,GY-45);ctx.fill();
        ctx.strokeStyle='#ff5a1e';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(x,GY-45);ctx.lineTo(x+9,GY-22);ctx.stroke();
        for(let j=0;j<4;j++){
          ctx.fillStyle='rgba(70,50,50,'+(0.55-j*0.1)+')';
          ctx.beginPath();ctx.arc(x+j*2,GY-56-j*9-(t*8)%9,4+j,0,6.2832);ctx.fill();
        }
      });
    }
  }
  props(ti,vw){
    const t=this.t;
    switch(ti){
      case 0:
        this.rep(72,0.6,(x,i,r)=>{
          const h=1+r*0.4;
          ctx.fillStyle='#7a4a2a';ctx.fillRect(x-2,GY-14*h,4,14*h);
          ctx.fillStyle='#3fae5a';
          ctx.beginPath();ctx.arc(x,GY-17*h,9*h,0,6.2832);ctx.arc(x-6*h,GY-12*h,6*h,0,6.2832);ctx.arc(x+6*h,GY-12*h,6*h,0,6.2832);ctx.fill();
          ctx.fillStyle='rgba(255,255,255,0.22)';
          ctx.beginPath();ctx.arc(x-3*h,GY-20*h,4*h,0,6.2832);ctx.fill();
        });
        break;
      case 1:
        this.rep(64,0.6,(x,i,r)=>{
          const h=18+r*10;
          ctx.fillStyle='#4aa05a';
          rr(x-3,GY-h,6,h,3);ctx.fill();
          rr(x-9,GY-h*0.65,4,h*0.35,2);ctx.fill();
          ctx.fillRect(x-9,GY-h*0.4,7,3);
          rr(x+5,GY-h*0.8,4,h*0.35,2);ctx.fill();
          ctx.fillRect(x+2,GY-h*0.5,7,3);
          ctx.fillStyle='rgba(255,255,255,0.22)';
          ctx.fillRect(x-1.5,GY-h+3,1.2,h-5);
        });
        break;
      case 2:
        this.rep(40,0.6,(x,i,r)=>{
          const h=1+r*0.5;
          ctx.fillStyle='#0f2a52';
          for(let j=0;j<3;j++){
            ctx.beginPath();ctx.moveTo(x-(11-j*2)*h,GY-j*9*h);ctx.lineTo(x,GY-(14+j*9)*h);ctx.lineTo(x+(11-j*2)*h,GY-j*9*h);ctx.fill();
          }
          ctx.fillStyle='#1b3a6a';ctx.fillRect(x-1.5,GY-3,3,3);
        });
        break;
      case 3:
        this.rep(56,0.6,(x,i,r)=>{
          if(r>0.75){
            ctx.fillStyle='#fff';
            ctx.beginPath();ctx.arc(x,GY-5,6,0,6.2832);ctx.arc(x,GY-14,4.4,0,6.2832);ctx.fill();
            ctx.fillStyle='#ff8a2e';ctx.fillRect(x,GY-14,5,1.6);
            ctx.fillStyle='#1b1b2b';ctx.fillRect(x-2,GY-15.5,1.2,1.2);ctx.fillRect(x+1,GY-15.5,1.2,1.2);
          }else{
            ctx.fillStyle='#2a5a48';
            for(let j=0;j<3;j++){
              ctx.beginPath();ctx.moveTo(x-(10-j*2),GY-j*9);ctx.lineTo(x,GY-(13+j*9));ctx.lineTo(x+(10-j*2),GY-j*9);ctx.fill();
            }
            ctx.fillStyle='#fff';
            for(let j=0;j<3;j++){
              ctx.beginPath();ctx.moveTo(x-(5-j),GY-(6+j*9));ctx.lineTo(x,GY-(13+j*9));ctx.lineTo(x+(5-j),GY-(6+j*9));ctx.fill();
            }
          }
        });
        break;
      case 4:
        this.rep(90,0.6,(x,i,r)=>{
          ctx.strokeStyle='#8a5a2e';ctx.lineWidth=3;ctx.lineCap='round';
          ctx.beginPath();ctx.moveTo(x,GY);ctx.quadraticCurveTo(x+6,GY-16,x+3,GY-30);ctx.stroke();
          ctx.strokeStyle='#2fb36a';
          for(const a of [-2.7,-2.0,-1.3,-0.6,0.1]){
            const sw=Math.sin(t*2+i)*1.5;
            ctx.beginPath();ctx.moveTo(x+3,GY-30);
            ctx.quadraticCurveTo(x+3+Math.cos(a)*10,GY-30+Math.sin(a)*10-6+sw,x+3+Math.cos(a)*17,GY-30+Math.sin(a)*14+sw);
            ctx.stroke();
          }
          ctx.fillStyle='#7a4a2a';
          ctx.beginPath();ctx.arc(x+2,GY-28,1.6,0,6.2832);ctx.arc(x+5,GY-27,1.6,0,6.2832);ctx.fill();
        });
        break;
      case 5:
        this.rep(66,0.6,(x,i,r)=>{
          const h=1+r*0.4;
          ctx.fillStyle='#6b3e1f';ctx.fillRect(x-2,GY-14*h,4,14*h);
          ctx.fillStyle=r<0.5?'#e07a2a':'#d0501e';
          ctx.beginPath();ctx.arc(x,GY-18*h,9*h,0,6.2832);ctx.arc(x-6*h,GY-12*h,6*h,0,6.2832);ctx.arc(x+6*h,GY-12*h,6*h,0,6.2832);ctx.fill();
          ctx.fillStyle='#f2b84a';
          ctx.beginPath();ctx.arc(x-3*h,GY-20*h,4*h,0,6.2832);ctx.fill();
        });
        break;
      case 6:
        this.rep(46,0.6,(x,i,r)=>{
          for(let j=0;j<3;j++){
            const h=10+r*14+j*4,x0=x+(j-1)*5;
            ctx.fillStyle=j%2?'#b08cff':'#7ad0ff';
            ctx.beginPath();ctx.moveTo(x0-3,GY);ctx.lineTo(x0-2,GY-h*0.8);ctx.lineTo(x0,GY-h);ctx.lineTo(x0+2,GY-h*0.8);ctx.lineTo(x0+3,GY);ctx.fill();
            ctx.fillStyle='rgba(255,255,255,0.45)';
            ctx.fillRect(x0-1.6,GY-h*0.8,1,h*0.6);
          }
        });
        break;
      case 7:
        this.rep(80,0.6,(x,i,r)=>{
          ctx.fillStyle='#2a2060';ctx.fillRect(x-0.8,GY-26,1.6,26);
          ctx.fillStyle='rgba(255,106,213,0.14)';
          ctx.beginPath();ctx.moveTo(x-2,GY-26);ctx.lineTo(x-14,GY);ctx.lineTo(x+14,GY);ctx.lineTo(x+2,GY-26);ctx.fill();
          ctx.fillStyle='rgba(255,106,213,0.28)';
          ctx.beginPath();ctx.arc(x,GY-27,6.5,0,6.2832);ctx.fill();
          ctx.fillStyle='#ff9ae6';
          ctx.beginPath();ctx.arc(x,GY-27,3,0,6.2832);ctx.fill();
        });
        break;
      case 8:
        this.rep(50,0.6,(x,i,r)=>{
          const h=6+r*6;
          ctx.fillStyle='#d6c8ff';ctx.fillRect(x-1.2,GY-h,2.4,h);
          ctx.fillStyle='rgba(140,124,255,0.28)';
          ctx.beginPath();ctx.ellipse(x,GY-h,8.5,6,0,Math.PI,0);ctx.fill();
          ctx.fillStyle='#7a5cff';
          ctx.beginPath();ctx.ellipse(x,GY-h,6,4,0,Math.PI,0);ctx.fill();
          ctx.fillStyle='#d0c8ff';
          ctx.fillRect(x-3,GY-h-2,1.4,1.4);ctx.fillRect(x+1,GY-h-3,1.4,1.4);
        });
        break;
      case 9:
        this.rep(60,0.6,(x,i,r)=>{
          ctx.fillStyle='#2a1a1a';
          ctx.beginPath();ctx.ellipse(x,GY,9+r*5,6+r*4,0,Math.PI,0);ctx.fill();
          ctx.strokeStyle='#ff6a1e';ctx.lineWidth=1.2;
          ctx.beginPath();ctx.moveTo(x-3,GY-2);ctx.lineTo(x,GY-6);ctx.lineTo(x+3,GY-3);ctx.stroke();
        });
        for(let i=0;i<14;i++){
          const ex=(i*47+t*12)%vw,ey=GY-((t*18+i*21)%110);
          ctx.fillStyle='rgba(255,160,60,0.85)';
          ctx.fillRect(ex,ey,1.4,1.4);
        }
        break;
    }
  }
  weather(ti,vw){
    const t=this.t;
    if(ti===3||ti===5){
      const snow=ti===3;
      for(let i=0;i<(snow?28:10);i++){
        const fy=(t*(snow?18:14)+i*29)%GY;
        let fx=(i*43.7+Math.sin(t*(snow?0.8:1.5)+i)*(snow?5:10)-this.cam*0.4)%vw;
        if(fx<0)fx+=vw;
        ctx.fillStyle=snow?'rgba(255,255,255,0.9)':(i%3===0?'#e07a2a':(i%3===1?'#c25a1e':'#f2b84a'));
        ctx.beginPath();ctx.ellipse(fx,fy,snow?1.1:1.8,snow?1.1:1,snow?0:t*3+i,0,6.2832);ctx.fill();
      }
    }else if(ti===9){
      ctx.fillStyle='rgba(255,160,60,0.85)';
      for(let i=0;i<14;i++){
        const ex=(i*47+t*12)%vw,ey=GY-((t*18+i*21)%110);
        ctx.fillRect(ex,ey,1.4,1.4);
      }
    }
  }
  hills(vw,color,base,amp,period,par,off){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(0,GY);
    for(let px=0;px<=vw+4;px+=4){
      const wx=px+this.cam*par+off;
      ctx.lineTo(px,base-Math.abs(Math.sin(wx/period))*amp);
    }
    ctx.lineTo(vw+4,GY);
    ctx.closePath();
    ctx.fill();
  }
  strip(img,par,w,y,h){
    let x=-((this.cam*par)%w);
    if(x>0)x-=w;
    for(;x<this.vw;x+=w)ctx.drawImage(img,x,y,w+0.4,h);
  }
  bg(th,vw){
    const ti=THEMES.indexOf(th),air=DPGfx.on&&th.orb?themeAir(ti):null;
    if(air){
      ctx.fillStyle=th.sky[1];
      ctx.fillRect(0,GY,vw,VH-GY);
      ctx.drawImage(air[0],0,0,vw,GY);
    }else{
      const g=ctx.createLinearGradient(0,0,0,GY);
      g.addColorStop(0,th.sky[0]);
      g.addColorStop(1,th.sky[1]);
      ctx.fillStyle=g;
      ctx.fillRect(0,0,vw,VH);
    }
    if(th.stars){
      for(let i=0;i<this.twinkle.length;i++){
        const t=this.twinkle[i];
        ctx.globalAlpha=0.4+0.6*Math.abs(Math.sin(this.t*2+t.p));
        ctx.fillStyle='#fff';
        ctx.fillRect(t.x*vw,t.y*GY*0.8,1.2,1.2);
      }
      ctx.globalAlpha=1;
    }
    const orb=art('orb'+ti);
    if(orb)ctx.drawImage(orb,vw*0.8-30,18,60,40);
    else if(th.orb){
      ctx.fillStyle=th.orb;
      ctx.beginPath();
      ctx.arc(vw*0.8,36,11,0,6.2832);
      ctx.fill();
    }
    const cw=vw+120;
    ctx.fillStyle=th.cloud;
    ctx.globalAlpha=0.9;
    for(let i=0;i<this.clouds.length;i++){
      const c=this.clouds[i];
      const sx=(((c.x-this.cam*0.15)%cw)+cw)%cw-60;
      if(air){ctx.drawImage(air[1+i%2],sx-26*c.s,c.y-20*c.s,70*c.s,35*c.s);continue;}
      const cl=art('cloud'+ti);
      if(cl){ctx.drawImage(cl,sx+9*c.s-23*c.s,c.y-18*c.s,46*c.s,27*c.s);continue;}
      ctx.beginPath();
      ctx.arc(sx,c.y,8*c.s,0,6.2832);
      ctx.arc(sx+9*c.s,c.y-4*c.s,10*c.s,0,6.2832);
      ctx.arc(sx+19*c.s,c.y,7*c.s,0,6.2832);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    if(air&&!th.stars)DPGfx.flare(ctx,vw*0.8,38,vw*0.45,GY*0.75,30,0.45,th.orb);
    if(this.warm!==ti){this.warm=ti;warmTheme(ti);}
    const far=art('far'+ti),near=art('near'+ti),gnd=art('ground'+ti);
    if(far&&near&&gnd){
      if(ti===8){
        const k=(this.t%7)/7;
        if(k<0.12){
          ctx.strokeStyle='rgba(255,255,255,'+(1-k/0.12)+')';
          ctx.lineWidth=1.3;
          ctx.beginPath();ctx.moveTo(vw*(0.9-k*5),10+k*120);ctx.lineTo(vw*(0.9-k*5)+22,k*120);ctx.stroke();
        }
      }
      this.strip(far,0.3,384,GY-118,118);
      this.strip(near,0.6,384,GY-118,118);
      this.weather(ti,vw);
      this.strip(gnd,1,64,GY-8,42);
      return;
    }
    this.sky2(ti,vw);
    this.hills(vw,th.far,GY-6,36,32,0.3,40);
    this.hills(vw,th.near,GY,24,22,0.6,0);
    this.props(ti,vw);
    ctx.fillStyle=th.gBody;
    ctx.fillRect(0,GY,vw,VH-GY);
    ctx.fillStyle=th.gTop;
    ctx.fillRect(0,GY,vw,6);
    const o8=this.cam%10;
    for(let px=-o8;px<vw;px+=10){ctx.beginPath();ctx.moveTo(px,GY);ctx.lineTo(px+2,GY-3);ctx.lineTo(px+4,GY);ctx.fill();}
    ctx.fillStyle='rgba(255,255,255,0.2)';
    ctx.fillRect(0,GY,vw,1.2);
    ctx.fillStyle='rgba(0,0,0,0.16)';
    const off=this.cam%16;
    for(let px=-off;px<vw;px+=16)ctx.fillRect(px,GY+6,1,VH-GY-6);
    for(let py=GY+14;py<VH;py+=12)ctx.fillRect(0,py,vw,1);
  }
  draw(x,y,w,h){
    const s=h/VH;
    const vw=w/s;
    this.vw=vw;
    const th=THEMES[this.theme];
    ctx.save();
    rr(x,y,w,h,Math.min(w,h)*0.03);
    ctx.clip();
    ctx.translate(x,y);
    ctx.scale(s,s);
    if(this.trans>0){
      const pr=1-this.trans;
      const wx=vw*(pr*pr*(3-2*pr));
      this.bg(THEMES[this.prevTheme],vw);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,wx,VH);
      ctx.clip();
      this.bg(th,vw);
      ctx.restore();
      ctx.fillStyle='rgba(255,255,255,0.85)';
      ctx.fillRect(wx-1.5,0,3,VH);
    }else this.bg(th,vw);
    for(let i=0;i<this.objs.length;i++){
      const o=this.objs[i];
      const sx=o.x-this.cam;
      if(sx<-20||sx>vw+20)continue;
      if(o.k==='block'&&art('brick')){
        ctx.drawImage(art('brick'),sx,o.y,12,12);
      }else if(o.k==='coin'&&art('coin0')){
        const cf=art('coin'+(Math.floor((this.t*12+o.x*0.1)%8+8)%8));
        if(cf)ctx.drawImage(cf,sx-7,o.y-7,14,14);
      }else if(o.k==='block'){
        ctx.fillStyle='#b9a27a';
        ctx.fillRect(sx,o.y,12,12);
        ctx.fillStyle='#d8c59b';
        ctx.fillRect(sx,o.y,12,2);
        ctx.fillRect(sx,o.y,2,12);
        ctx.fillStyle='#8a7550';
        ctx.fillRect(sx,o.y+10,12,2);
        ctx.fillRect(sx+10,o.y,2,12);
        ctx.fillStyle='#a38c63';
        ctx.fillRect(sx+4,o.y+4,4,4);
      }else if(o.k==='coin'){
        const ws=Math.abs(Math.cos(this.t*6+o.x*0.2));
        ctx.fillStyle='#ffd23a';
        ctx.beginPath();
        ctx.ellipse(sx,o.y,4*ws+0.8,5,0,0,6.2832);
        ctx.fill();
        ctx.strokeStyle='#c58a00';
        ctx.lineWidth=1;
        ctx.stroke();
      }else if(o.k==='slime'){
        drawMon(o.m||0,sx,GY,this.t,o);
      }
    }
    const cxs=vw*0.28;
    if(this.star>0){
      ctx.fillStyle='hsla('+((this.t*400)%360)+',100%,65%,0.4)';
      ctx.beginPath();ctx.arc(cxs,GY+this.cy-11,17,0,6.2832);ctx.fill();
    }
    drawHero(cxs,GY+this.cy,1.5,{t:this.t,run:1,fast:(this.scared?16:10)*(1+this.boost*0.25),air:this.air,flip:this.flip,scared:!!this.scared&&!this.over&&!this.win,dead:this.over,win:this.win,cheer:this.boost>0.5});
    if(this.scared&&!this.over&&!this.win){
      const bb=Math.abs(Math.sin(this.t*10))*2;
      const ty=GY+this.cy-46-bb;
      rr(cxs-6,ty,12,16,3);
      ctx.fillStyle='#fff';
      ctx.fill();
      ctx.strokeStyle='#1a1430';
      ctx.lineWidth=1;
      ctx.stroke();
      ctx.fillStyle='#ff4a5e';
      ctx.fillRect(cxs-1,ty+3,2,7);
      ctx.fillRect(cxs-1,ty+12,2,2);
    }
    for(let i=0;i<this.parts.length;i++){
      const p=this.parts[i];
      ctx.globalAlpha=Math.max(0,1-p.t/p.life);
      if(p.kind==='coin'&&art('coin0')){
        ctx.drawImage(art('coin0'),p.x-4,p.y-4,8,8);
      }else if(p.kind==='coin'){
        ctx.fillStyle='#ffd23a';
        ctx.beginPath();
        ctx.arc(p.x,p.y,2.6,0,6.2832);
        ctx.fill();
      }else if(p.kind==='conf'){
        ctx.fillStyle=p.c;
        ctx.fillRect(p.x,p.y,3,2);
      }else if(p.kind==='dust'){
        ctx.fillStyle='#e8dcc0';
        ctx.beginPath();
        ctx.arc(p.x,p.y,1.6+p.t*3,0,6.2832);
        ctx.fill();
      }else{
        ctx.fillStyle='#fff6a8';
        ctx.fillRect(p.x,p.y,2,2);
      }
    }
    ctx.globalAlpha=1;
    for(let i=0;i<this.texts.length;i++){
      const t=this.texts[i];
      const k=this.texts.length-1-i;
      ctx.globalAlpha=Math.max(0,1-t.t/1.3);
      txt(t.text,cxs+22,GY-46-t.t*14-k*12,13,t.color,'left','800');
    }
    ctx.globalAlpha=1;
    if(this.banner){
      const b=this.banner,k=b.t/2.4;
      const al=k<0.12?k/0.12:(k>0.8?(1-k)/0.2:1);
      const e=k<0.15?1-Math.pow(1-k/0.15,3):1;
      const bxx=vw/2-(1-e)*vw*0.5;
      ctx.globalAlpha=Math.max(0,Math.min(1,al));
      ctx.fillStyle='rgba(0,0,0,0.5)';
      ctx.fillRect(0,53,vw,38);
      ctx.fillStyle=th.gTop;
      ctx.fillRect(0,53,vw,2);
      ctx.fillRect(0,89,vw,2);
      txt(b.text,bxx,67,20,'#fff','center','900');
      txt(b.sub,bxx,82,10,'#ffe9a0','center','700');
      ctx.globalAlpha=1;
    }
    if(this.hud){
      ctx.fillStyle='rgba(0,0,0,0.35)';
      ctx.fillRect(0,0,vw,14);
      txt('스테이지 '+(this.lastLevel+this.off)+' · '+th.name,4,7,9.5,'#fff','left','700');
      txt('● '+this.coins+'   '+Math.floor(this.dist)+'m',vw-4,7,9.5,'#ffe9a0','right','700');
    }
    if(this.goal){
      ctx.fillStyle='rgba(0,0,0,0.35)';
      ctx.fillRect(0,VH-14,vw,14);
      txt('라인 '+this.lastLines+' / '+this.goal,4,VH-7,9.5,'#fff','left','700');
    }
    if(this.flash>0){
      ctx.fillStyle='rgba(255,255,255,'+(this.flash*0.15)+')';
      ctx.fillRect(0,0,vw,VH);
    }
    if(this.fade>0){
      ctx.fillStyle='rgba(0,0,0,'+(this.fade*0.5)+')';
      ctx.fillRect(0,0,vw,VH);
    }
    ctx.restore();
    rr(x,y,w,h,Math.min(w,h)*0.03);
    ctx.strokeStyle='rgba(255,255,255,0.85)';
    ctx.lineWidth=3;
    ctx.stroke();
  }
}

const AIRC={};
let airAt=0;
function mixHex(a,b,k){
  const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);
  const m=s=>Math.round((p>>s&255)*(1-k)+(q>>s&255)*k);
  return '#'+(m(16)<<16|m(8)<<8|m(0)|1<<24).toString(16).slice(1);
}
function themeAir(ti){
  const a=AIRC[ti]||(AIRC[ti]=[]);
  if(a.length===3)return a;
  const now=performance.now();
  if(now-airAt<30)return null;
  const th=THEMES[ti];
  if(a.length===0)a.push(DPGfx.sky({top:th.sky[0],low:th.sky[1],sun:th.orb,x:0.8,y:0.32,mie:th.stars?0.3:0.6}));
  else a.push(DPGfx.cloud(ti*7+a.length*3,th.cloud,mixHex(th.cloud,th.sky[0],0.6)));
  airAt=performance.now();
  return a.length===3?a:null;
}
function burstRows(g,rows){
  const v=g.view;
  for(let k=0;k<rows.length;k++){
    const y=v.by+(rows[k]-HIDDEN+0.5)*v.cs;
    for(let i=0;i<14;i++){
      if(particles.length>320)break;
      particles.push({x:v.bx+Math.random()*COLS*v.cs,y:y,vx:(Math.random()-0.5)*v.cs*10,vy:(Math.random()-0.8)*v.cs*8,life:0.7+Math.random()*0.5,t:0,c:COLORS[TYPES[Math.floor(Math.random()*7)]],s:v.cs*(0.12+Math.random()*0.18)});
    }
  }
}
function burstPiece(g){
  if(g.cfg.mode==='classic')return;
  const v=g.view;
  const cur=g.cur;
  const n=cur.m.length;
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){
      if(!cur.m[i][j])continue;
      for(let k=0;k<2;k++){
        if(particles.length>320)return;
        particles.push({x:v.bx+(cur.x+j+0.5)*v.cs,y:v.by+(cur.y+i-HIDDEN+0.5)*v.cs,vx:(Math.random()-0.5)*v.cs*4,vy:(Math.random()-0.3)*v.cs*3,life:0.35,t:0,c:COLORS[cur.t],s:v.cs*0.1});
      }
    }
  }
}

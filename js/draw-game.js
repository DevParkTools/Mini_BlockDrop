'use strict';
const dropTrails=[],dropRib=new DPGfx.Ribbon(5);
function addDropTrail(g,d){
  const cur=g.cur,n=cur.m.length;
  if(dropTrails.length>24)dropTrails.splice(0,8);
  for(let j=0;j<n;j++){
    for(let i=0;i<n;i++){
      if(!cur.m[i][j])continue;
      dropTrails.push({g,c:cur.x+j,y0:Math.max(0,cur.y+i-d-HIDDEN),y1:cur.y+i-HIDDEN,t:performance.now(),col:COLORS[cur.t]});
      break;
    }
  }
}
function drawDropTrails(g,bx,by,cs){
  const now=performance.now();
  for(let i=dropTrails.length-1;i>=0;i--){
    const q=dropTrails[i],k=(now-q.t)/320;
    if(k>=1){dropTrails.splice(i,1);continue;}
    if(q.g!==g||q.y1<=q.y0)continue;
    dropRib.clear();
    const x=bx+(q.c+0.5)*cs,a=by+(q.y0+(q.y1-q.y0)*k)*cs,b=by+q.y1*cs;
    for(let j=0;j<5;j++)dropRib.push(x,a+(b-a)*j/4);
    dropRib.draw(ctx,cs*0.46*(1-k*0.6),q.col,0.7*(1-k),'#ffffff');
  }
}
function drawBoardAO(g,bx,by,cs){
  const b=g.board,z=cs*0.42;
  for(let r=HIDDEN;r<ROWS;r++){
    const row=b[r];
    for(let c=0;c<COLS;c++){
      if(row[c])continue;
      const x=bx+c*cs,y=by+(r-HIDDEN)*cs;
      if(r>HIDDEN&&b[r-1][c])ctx.drawImage(DPGfx.edge(0),x,y,cs,z);
      if(c<COLS-1&&row[c+1])ctx.drawImage(DPGfx.edge(1),x+cs-z,y,z,cs);
      if(r<ROWS-1&&b[r+1][c])ctx.drawImage(DPGfx.edge(2),x,y+cs-z,cs,z);
      if(c>0&&row[c-1])ctx.drawImage(DPGfx.edge(3),x,y,z,cs);
    }
  }
}
function drawGame(g,hue){
  const v=g.view;
  const bx=v.bx,by=v.by,cs=v.cs;
  const classic=g.cfg.mode==='classic';
  if(classic){
    ctx.fillStyle='#000';
    ctx.fillRect(bx,by,COLS*cs,VIS*cs);
    ctx.strokeStyle='#fcfcfc';
    ctx.lineWidth=Math.max(2,cs*0.14);
    ctx.strokeRect(bx-ctx.lineWidth/2,by-ctx.lineWidth/2,COLS*cs+ctx.lineWidth,VIS*cs+ctx.lineWidth);
  }else{
    const bf=L.ds?null:tint('panel','hsl('+hue+',85%,68%)');
    if(bf)nine(bf,bx-cs*0.5,by-cs*0.5,(COLS+1)*cs,(VIS+1)*cs,cs*1.5);
    const fgd=ctx.createLinearGradient(0,by,0,by+VIS*cs);
    fgd.addColorStop(0,'rgba(2,6,24,0.8)');
    fgd.addColorStop(1,'rgba(10,24,56,0.8)');
    ctx.fillStyle=fgd;
    ctx.fillRect(bx,by,COLS*cs,VIS*cs);
    const sdw=ctx.createLinearGradient(bx,0,bx+cs*0.7,0);
    sdw.addColorStop(0,'rgba(0,0,0,0.5)');
    sdw.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sdw;
    ctx.fillRect(bx,by,cs*0.7,VIS*cs);
    const sdw2=ctx.createLinearGradient(bx+COLS*cs,0,bx+COLS*cs-cs*0.7,0);
    sdw2.addColorStop(0,'rgba(0,0,0,0.5)');
    sdw2.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sdw2;
    ctx.fillRect(bx+COLS*cs-cs*0.7,by,cs*0.7,VIS*cs);
    ctx.strokeStyle='rgba(255,255,255,0.09)';
    ctx.lineWidth=1;
    ctx.beginPath();
    for(let i=1;i<COLS;i++){ctx.moveTo(bx+i*cs,by);ctx.lineTo(bx+i*cs,by+VIS*cs);}
    for(let j=1;j<VIS;j++){ctx.moveTo(bx,by+j*cs);ctx.lineTo(bx+COLS*cs,by+j*cs);}
    ctx.stroke();
    ctx.strokeStyle='hsla('+hue+',100%,60%,0.16)';
    for(let i=3;i>0;i--){
      ctx.lineWidth=2+i*cs*0.2;
      ctx.strokeRect(bx-1,by-1,COLS*cs+2,VIS*cs+2);
    }
    ctx.strokeStyle='hsla('+hue+',100%,72%,0.85)';
    ctx.lineWidth=2;
    ctx.strokeRect(bx-1,by-1,COLS*cs+2,VIS*cs+2);
    let total=0;
    for(let i=0;i<g.pending.length;i++)total+=g.pending[i];
    if(total>0){
      const bh=Math.min(total,VIS)*cs;
      ctx.fillStyle=total>=4?'#ff4a5e':'#ffb347';
      ctx.fillRect(bx-cs*0.5,by+VIS*cs-bh,cs*0.32,bh);
      ctx.strokeStyle='rgba(255,255,255,0.5)';
      ctx.lineWidth=1;
      ctx.strokeRect(bx-cs*0.5,by+VIS*cs-bh,cs*0.32,bh);
    }
  }
  for(let r=HIDDEN;r<ROWS;r++){
    for(let c=0;c<COLS;c++){
      const t=g.board[r][c];
      if(t)cellT(g,t,bx+c*cs,by+(r-HIDDEN)*cs,cs,1);
    }
  }
  if(!classic&&DPGfx.on){drawBoardAO(g,bx,by,cs);drawDropTrails(g,bx,by,cs);}
  if(!classic&&g.flashT>0&&g.flashCells){
    ctx.fillStyle='rgba(255,255,255,'+(g.flashT/0.28*0.6)+')';
    for(let i=0;i<g.flashCells.length;i++){
      const fc=g.flashCells[i];
      if(fc[0]>=HIDDEN)ctx.fillRect(bx+fc[1]*cs,by+(fc[0]-HIDDEN)*cs,cs,cs);
    }
  }
  const cur=g.cur;
  if(cur&&!g.clearing){
    const n=cur.m.length;
    const col=COLORS[cur.t];
    if(g.cfg.ghost&&OPT.ghost){
      let gy=cur.y;
      while(!g.collides(cur.m,cur.x,gy+1))gy++;
      if(gy!==cur.y){
        for(let i=0;i<n;i++){
          for(let j=0;j<n;j++){
            if(!cur.m[i][j])continue;
            const ry=gy+i;
            if(ry<HIDDEN)continue;
            const px=bx+(cur.x+j)*cs,py=by+(ry-HIDDEN)*cs;
            ctx.globalAlpha=0.14;
            ctx.fillStyle=col;
            ctx.fillRect(px+1,py+1,cs-2,cs-2);
            ctx.globalAlpha=0.6;
            ctx.strokeStyle=col;
            ctx.lineWidth=2;
            ctx.strokeRect(px+2,py+2,cs-4,cs-4);
            ctx.globalAlpha=1;
          }
        }
      }
    }
    ctx.save();
    if(!classic){
      ctx.shadowColor=col;
      ctx.shadowBlur=cs*0.7;
    }
    for(let i=0;i<n;i++){
      for(let j=0;j<n;j++){
        if(!cur.m[i][j])continue;
        const ry=cur.y+i;
        if(ry<HIDDEN)continue;
        cellT(g,cur.t,bx+(cur.x+j)*cs,by+(ry-HIDDEN)*cs,cs,1);
      }
    }
    ctx.restore();
  }
  if(g.clearing){
    const p=Math.min(1,g.clearing.t/g.clearing.dur);
    const nr=g.clearing.rows.length;
    const ccol=['#fff','#fff','#7fe3ff','#ffe03a','#ff4a5e'][Math.min(nr,4)];
    for(let k=0;k<nr;k++){
      const r=g.clearing.rows[k];
      if(r<HIDDEN)continue;
      const ry=by+(r-HIDDEN)*cs;
      const w=COLS*cs*(1-p*p*0.6);
      ctx.fillStyle='rgba(255,255,255,'+(0.9*(1-p*p))+')';
      ctx.fillRect(bx+(COLS*cs-w)/2,ry,w,cs);
      const sx=bx+(p*1.7-0.7)*COLS*cs;
      const lg=ctx.createLinearGradient(sx,0,sx+COLS*cs*0.6,0);
      lg.addColorStop(0,'rgba(255,255,255,0)');
      lg.addColorStop(0.5,ccol);
      lg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx,ry,COLS*cs,cs);
      ctx.clip();
      ctx.fillStyle=lg;
      ctx.globalAlpha=0.9;
      ctx.fillRect(sx,ry,COLS*cs*0.6,cs);
      ctx.restore();
    }
    if(nr>=3){
      const mr=g.clearing.rows[Math.floor(nr/2)];
      ctx.save();
      ctx.globalAlpha=1-p;
      ctx.strokeStyle=ccol;
      ctx.lineWidth=cs*0.3*(1-p)+1;
      ctx.beginPath();
      ctx.arc(bx+COLS*cs/2,by+(mr-HIDDEN+0.5)*cs,p*cs*9,0,6.2832);
      ctx.stroke();
      if(nr===4){
        ctx.fillStyle='rgba(255,255,255,'+(0.3*(1-p))+')';
        ctx.fillRect(bx,by,COLS*cs,VIS*cs);
      }
      ctx.restore();
    }
  }
  if(g.human&&(g.cd>0||g.go>0)){
    const ccx=bx+COLS*cs/2,ccy=by+VIS*cs*0.4;
    ctx.save();
    ctx.shadowColor='#27e3ff';
    ctx.shadowBlur=cs*0.8;
    if(g.cd>0){
      const n=Math.ceil(g.cd-0.2);
      if(n>0){
        const ph=n-(g.cd-0.2);
        ctx.globalAlpha=1-Math.max(0,ph-0.7)/0.3;
        txt(String(n),ccx,ccy,cs*4*(1.5-0.5*Math.min(1,ph*3)),'#fff','center','900');
      }
    }else{
      ctx.globalAlpha=Math.min(1,g.go/0.4);
      txt('시작!',ccx,ccy,cs*2.4*(1+Math.max(0,g.go-0.5)*1.2),'#7fe3ff','center','900');
    }
    ctx.restore();
  }
  const cx=bx+COLS*cs/2;
  const cy=by+VIS*cs*0.36;
  for(let i=0;i<g.popups.length;i++){
    const p=g.popups[i];
    const a=Math.max(0,1-p.t/1.4);
    const k=g.popups.length-1-i;
    ctx.globalAlpha=a;
    ctx.save();
    const pc=p.sz>=1.5?'hsl('+((performance.now()/3)%360)+',100%,65%)':p.col;
    const py=cy-p.t*cs*0.8+k*cs*1.25;
    const ps=cs*(k===0?1.0:0.78)*p.sz*(1+0.7*Math.max(0,1-p.t*5));
    if(p.sz>=1.4){
      ctx.fillStyle='rgba(0,0,0,0.45)';
      ctx.fillRect(bx,py-ps*0.7,COLS*cs,ps*1.4);
    }
    ctx.shadowColor=pc;
    ctx.shadowBlur=cs*0.5*p.sz;
    txt(p.text,cx,py,ps,pc,'center','900');
    ctx.restore();
    ctx.globalAlpha=1;
  }
}

'use strict';
function drawMenu(){
  if(state==='play')return;
  const cx=W/2;
  const m=Math.min(W,H);
  const blink=0.6+0.4*Math.sin(performance.now()/350);
  if(state!=='title'){
    ctx.fillStyle=state==='help'?'rgba(2,4,16,1)':((state==='over'||state==='pause')?'rgba(0,0,8,0.86)':'rgba(0,0,8,0.5)');
    ctx.fillRect(0,0,W,H);
  }
  if(state==='over'&&confetti.length)drawConfetti();
  if(state==='setupC'||state==='setupB'||state==='setupM'||state==='pause'){
    let y2=0,bwp=0;
    for(let i=0;i<menu.length;i++){y2=Math.max(y2,menu[i].y+menu[i].h);bwp=Math.max(bwp,menu[i].w);}
    const hue=state==='setupB'?340:(state==='setupM'?130:(state==='setupC'?40:210));
    const pw=bwp+Math.min(W,H)*0.1,px=cx-pw/2,py=state==='pause'?H*0.12:menuHdr.top,ph2=y2+Math.min(W,H)*0.05-py;
    ctx.save();
    ctx.shadowColor='rgba(0,0,0,0.6)';
    ctx.shadowBlur=24;
    rr(px,py,pw,ph2,Math.min(W,H)*0.035);
    const pg=ctx.createLinearGradient(0,py,0,py+ph2);
    pg.addColorStop(0,'hsla('+hue+',45%,22%,0.94)');
    pg.addColorStop(1,'hsla('+hue+',50%,9%,0.96)');
    ctx.fillStyle=pg;
    ctx.fill();
    ctx.restore();
    const mp=tint('panel','hsl('+hue+',80%,66%)');
    if(mp)nine(mp,px-8,py-8,pw+16,ph2+16,Math.min(W,H)*0.09);
    else{
      rr(px,py,pw,ph2,Math.min(W,H)*0.035);
      ctx.strokeStyle='hsla('+hue+',80%,65%,0.8)';
      ctx.lineWidth=2.5;
      ctx.stroke();
    }
    ctx.fillStyle='hsla('+hue+',80%,60%,0.9)';
    rr(px+pw*0.3,py+Math.min(W,H)*0.012,pw*0.4,Math.min(W,H)*0.008,4);
    ctx.fill();
  }
  const hs=Math.min(W*0.1,m*0.11);
  const ds=Math.min(W*0.034,m*0.04);
  const head=(t,yy)=>txt(t,cx,yy,hs,'#fff','center','900');
  const desc=(t,yy)=>{
    const parts=t.split(' · ');
    for(let i=0;i<parts.length;i++)txt(parts[i],cx,yy+i*ds*1.5,ds,'rgba(255,255,255,0.75)','center','600');
  };
  if(state==='title'){
    const lw=Math.min(W*0.92,H*0.33/0.47),lh=lw*0.47;
    const e=Math.min(1,titleT/0.6);
    const off=e<1?-lh*2*Math.pow(1-e,2)+Math.sin(e*9)*lh*0.05*(1-e):Math.sin(titleT*2)*lh*0.015;
    const li=art('title');
    if(li)ctx.drawImage(li,cx-lw/2,H*0.2+off-lh/2,lw,lh);
    txt('옆집 상대 전적 '+wins+'승 '+losses+'패',cx,H*0.455,Math.min(W*0.036,m*0.04),'#fff','center','600');
  }else if(state==='setupC'){
    head('옛날 이사',menuHdr.ty);
    desc('홀드·하드 드롭 없음 · 레벨 0~19',menuHdr.dy);
  }else if(state==='help'){
    const hs2=Math.min(W*0.036,H*0.034,22);
    const lh=hs2*1.35;
    const rows=[['키보드'],'← → 이동 · ↓ 소프트 드롭','↑ / X 시계 회전 · Z 반시계 회전','Space 하드 드롭 · C / Shift 홀드','P / Esc 일시정지 · M 소리',['터치'],'화면 하단 버튼으로 모든 조작이 가능합니다','◀ ▶ 이동 · ▼ 소프트 드롭','↺ ↻ 회전 · 드롭(하드 드롭) · 홀드','필드 터치: 좌우 드래그 이동 · 탭 회전','아래로 드래그 소프트 드롭 · 위로 스와이프 드롭 · 길게 눌러 홀드','II 일시정지 · 소리',['규칙'],'스탠더드: 10줄마다 레벨 상승, 200줄 클리어','클래식: 홀드·하드 드롭 없음','VS COM: 2줄 이상 지우면 상대에게 방해 줄'];
    txt('도움말',cx,H*0.07,hs2*1.5,'#fff','center','900');
    let yy=H*0.15;
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      if(typeof r==='string')txt(r,cx,yy,hs2,'rgba(255,255,255,0.9)','center','500');
      else{
        yy+=lh*0.3;
        txt(r[0],cx,yy,hs2*1.1,'#ffe03a','center','800');
      }
      yy+=lh;
    }
  }else if(state==='setupB'){
    head('옆집과 대결',menuHdr.ty);
    desc('두 줄 이상 정리하면 옆집으로 짐이 넘어가요 · 먼저 넘치는 쪽이 패배',menuHdr.dy);
  }else if(state==='setupM'){
    head('엄마 말씀',menuHdr.ty);
    desc(cfgSel.mSub===0?'시간 안에 시킨 대로 정리 · 실패하면 짐이 더 나와요':'잔소리 10개를 빨리 해결 · 시간이 짧을수록 좋은 기록',menuHdr.dy);
  }else if(state==='pause'){
    head('일시정지',H*0.22);
  }else if(state==='over'){
    const mid=Math.min(W*0.05,m*0.058);
    const sm=Math.min(W*0.036,m*0.042);
    if(A){
      txt(result==='win'?'우리가 먼저 출발!':'짐이 넘쳤다',cx,H*0.18,Math.min(W*0.11,m*0.13),result==='win'?'#4cf05f':'#ff4a5e','center','900');
      txt('라인 '+P.lines+'   공격 '+P.sent,cx,H*0.33,mid,'#fff','center','700');
      txt(DIFF_NAMES[AI.diff]+'   '+wins+'승 '+losses+'패',cx,H*0.42,sm,'rgba(255,255,255,0.8)','center','600');
    }else{
      const clr=result==='clear';
      txt(clr?'다 들어갔다!':'짐이 넘쳤다',cx,H*0.08,Math.min(W*0.1,m*0.11)*(clr?1+0.08*Math.sin(overT*6):1),clr?'#4cf05f':'#ff4a5e','center','900');
      const st=P.st;
      const modern=P.cfg.mode!=='classic';
      const ta=mode==='mission'&&S&&S.ta;
      const rowsT=[];
      if(mode==='mission'&&S)rowsT.push(['미션',Math.min(S.index,S.total),' / '+S.total]);
      rowsT.push(['점수',P.score,'']);
      rowsT.push(['라인',P.lines,P.goal?' / '+P.goal:'']);
      rowsT.push(['레벨',P.level,'']);
      rowsT.push(['시간',fmtTime(ta?S.t:P.elapsed),'']);
      rowsT.push(['테트리스',st.tetris,'']);
      if(modern){
        rowsT.push(['T-스핀',st.tspin,'']);
        rowsT.push(['최대 콤보',st.combo,'']);
      }
      rowsT.push(['블록 수',st.pieces,'']);
      if(!ta)rowsT.push(['최고 점수',hi,'']);
      const nr=rowsT.length;
      const y0=H*0.235;
      const sp=Math.min(H*0.058,H*0.54/nr);
      const rf=Math.min(sp*0.68,W*0.05,26);
      const half=Math.min(W*0.36,260);
      for(let i=0;i<nr;i++){
        const t=overT-0.3-i*0.28;
        if(t<0)break;
        const k=Math.min(1,t/0.7);
        const ez=1-Math.pow(1-k,3);
        const yy=y0+i*sp;
        ctx.fillStyle=i%2?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.1)';
        ctx.fillRect(cx-half-8,yy-sp*0.45,half*2+16,sp*0.9);
        const r=rowsT[i];
        txt(r[0],cx-half,yy,rf,'rgba(255,255,255,0.75)','left','600');
        const vt=typeof r[1]==='number'?fmt(Math.round(r[1]*ez))+r[2]:r[1];
        txt(vt,cx+half,yy,rf*1.1,r[0]==='점수'?'#7fe3ff':(r[0]==='최고 점수'?'#ffe03a':'#fff'),'right','800');
      }
      if(newRec&&overT>0.3+nr*0.28+0.4){
        ctx.globalAlpha=blink;
        txt('신기록!',cx,H*0.155,rf*1.3,'#ffe03a','center','900');
        ctx.globalAlpha=1;
      }
    }
  }
  const cur=menuNav[Math.min(menuSel,menuNav.length-1)];
  for(let i=0;i<menuRows.length;i++){
    const r=menuRows[i];
    if(cur&&cur.row===r){
      rr(r.x-6,r.y-2,r.w+12,r.h+4,10);
      ctx.strokeStyle='#27e3ff';
      ctx.lineWidth=2;
      ctx.stroke();
    }
    txt(r.cap,cx,r.y+r.h*0.2,Math.min(r.h*0.24,H*0.026),'#ffe9a8','center','700');
    if(r.val)txt(String(r.val()),cx,r.y+r.h*0.7,r.h*0.4,'#ffe03a','center','900');
  }
  for(let i=0;i<menu.length;i++){
    const it=menu[i];
    const isSel=!!(cur&&cur.it===it);
    const chosen=!!(it.chosen&&it.chosen());
    if(it.card&&art('btn')){
      const bc=tint('btn','hsl('+it.hue+',72%,'+(isSel?'54%':'40%')+')');
      nine(bc,it.x,it.y,it.w,it.h,Math.min(it.w,it.h)*0.24);
      if(isSel){
        rr(it.x+1,it.y+1,it.w-2,it.h-2,it.h*0.16);
        ctx.strokeStyle='#fff';
        ctx.lineWidth=3;
        ctx.stroke();
      }
      const ls=Math.min(it.h*0.26,it.w*0.19);
      txt(it.label,it.x+it.w/2,it.y+it.h*0.4,ls,'#fff','center','900');
      txt(it.sub,it.x+it.w/2,it.y+it.h*0.68,ls*0.5,'rgba(255,255,255,0.85)','center','600');
      continue;
    }
    if(it.card){
      const cg=ctx.createLinearGradient(0,it.y,0,it.y+it.h);
      cg.addColorStop(0,'hsla('+it.hue+',70%,'+(isSel?'45%':'30%')+',0.95)');
      cg.addColorStop(1,'hsla('+it.hue+',70%,'+(isSel?'25%':'15%')+',0.95)');
      rr(it.x,it.y,it.w,it.h,it.h*0.14);
      ctx.fillStyle=cg;
      ctx.fill();
      ctx.strokeStyle=isSel?'#fff':'rgba(255,255,255,0.35)';
      ctx.lineWidth=isSel?3:1.5;
      ctx.stroke();
      const ls=Math.min(it.h*0.26,it.w*0.19);
      txt(it.label,it.x+it.w/2,it.y+it.h*0.42,ls,'#fff','center','900');
      txt(it.sub,it.x+it.w/2,it.y+it.h*0.74,ls*0.5,'rgba(255,255,255,0.75)','center','600');
      continue;
    }
    const col=it.kind==='primary'?(isSel?'#6dff8a':'#3fe066'):(chosen?'#2fbfe6':(isSel?'#7d90e0':(it.kind==='ghost'?'#333b66':'#46549a')));
    const mb=tint('btn',col);
    if(mb){
      nine(mb,it.x,it.y,it.w,it.h,Math.min(it.w,it.h)*0.36);
      if(isSel){
        rr(it.x,it.y,it.w,it.h,it.h*0.25);
        ctx.strokeStyle='#fff';
        ctx.lineWidth=2.5;
        ctx.stroke();
      }
      ctx.globalAlpha=isSel?blink+0.2:1;
      if(it.kind==='primary')txt(it.label,it.x+it.w/2,it.y+it.h*0.46,it.h*0.52,'#06280f','center','900');
      else if(it.s2){
        txt(it.label,it.x+it.w/2,it.y+it.h*0.37,it.h*0.43,'#fff','center','900');
        txt(it.s2,it.x+it.w/2,it.y+it.h*0.72,Math.min(it.h*0.2,it.w*0.22),'rgba(255,255,255,0.85)','center','600');
      }else txt(it.label,it.x+it.w/2,it.y+it.h*0.46,it.h*(it.label.length>3?0.38:0.52),'#fff','center','800');
      ctx.globalAlpha=1;
      continue;
    }
    rr(it.x,it.y,it.w,it.h,it.h*0.25);
    if(it.kind==='primary'){
      const pg2=ctx.createLinearGradient(0,it.y,0,it.y+it.h);
      pg2.addColorStop(0,isSel?'#6dff8a':'#3fdc66');
      pg2.addColorStop(1,isSel?'#22b84a':'#14933a');
      ctx.fillStyle=pg2;
      ctx.fill();
      ctx.strokeStyle=isSel?'#fff':'rgba(255,255,255,0.7)';
      ctx.lineWidth=isSel?3:2;
      ctx.stroke();
      txt(it.label,it.x+it.w/2,it.y+it.h/2,it.h*0.55,'#06280f','center','900');
      continue;
    }
    ctx.fillStyle=chosen?'rgba(39,227,255,0.32)':(isSel?'rgba(255,255,255,0.22)':(it.kind==='ghost'?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.1)'));
    ctx.fill();
    ctx.strokeStyle=(isSel||chosen)?'#27e3ff':'rgba(255,255,255,0.35)';
    ctx.lineWidth=(isSel||chosen)?3:1.5;
    ctx.stroke();
    ctx.globalAlpha=isSel?blink+0.2:1;
    if(it.s2){
      txt(it.label,it.x+it.w/2,it.y+it.h*0.4,it.h*0.45,'#fff','center','900');
      txt(it.s2,it.x+it.w/2,it.y+it.h*0.78,Math.min(it.h*0.2,it.w*0.24),chosen?'#bff4ff':'rgba(255,255,255,0.65)','center','600');
    }else txt(it.label,it.x+it.w/2,it.y+it.h/2,it.h*(it.label.length>3?0.4:0.55),it.kind==='ghost'?'rgba(255,255,255,0.8)':'#fff','center','800');
    ctx.globalAlpha=1;
  }
  if(!touch&&state!=='play'&&state!=='over'&&state!=='title'&&state!=='help'&&state!=='pause'){
    const s=Math.min(W*0.024,m*0.028);
    txt('↑↓ 선택   ←→ 변경   Enter 확인',cx,H*0.93,s,'rgba(255,255,255,0.55)','center','500');
  }
}

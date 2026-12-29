let vsQuitAt=0;
function vsQuit(){
 const n=Date.now();
 if(n-vsQuitAt<2500){mp.leave();return;}
 vsQuitAt=n;
 mp.toast('한 번 더 누르면 대전을 그만둡니다');
}

let VS=null,vsRun=false,vsT=0,vsCells='';
function vsSend(dt){
  vsT-=dt;
  if(vsT>0)return;
  vsT=0.08;
  let b='';
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)b+=P.board[r][c]||'.';
  const c=P.cur,o={c:c?[c.t,c.r,c.x,c.y]:0,p:P.pending.reduce((a,v)=>a+v,0),s:P.sent,l:P.lines,v:P.level};
  if(b!==vsCells){vsCells=b;o.b=b;}
  VS.send(o);
}
function vsShow(d){
  if(d.b){
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=d.b[r*COLS+c];A.board[r][c]=t==='.'?0:t;}
  }
  A.pending.length=0;
  if(d.p)A.pending.push(d.p);
  A.sent=d.s;A.lines=d.l;A.level=d.v;
  if(!d.c||!SHAPES[d.c[0]]){A.cur=null;return;}
  const [t,r,x,y]=d.c;
  if(!A.cur||A.cur.t!==t||A.cur.r!==r){
    let m=SHAPES[t].map(q=>q.slice());
    for(let i=0;i<r;i++)m=rotM(m,1);
    A.cur={t:t,m:m,r:r,x:x,y:y,serial:0};
  }
  A.cur.x=x;A.cur.y=y;
}
function vsFinish(){
  if(!vsRun)return;
  vsRun=false;
  if(!AI)vsSend(1);
  VS.result(!P.over);
}
const mp=DPMulti.setup({
  game:'Mini_BlockDrop',version:1,title:'이삿짐 떠넘기기 대결',desc:'두 줄 이상 정리하면 상대 트렁크로 짐이 넘어갑니다. 먼저 넘치는 쪽이 집니다.',
  rule:'custom',time:0,
  theme:{accent:'#ffe03a',accentInk:'#2b1d1a',bg:'#fff3dc',ink:'#2b1d1a',line:'#2b1d1a'},
  launcher:{text:'이사 대결',css:'left:12px;top:calc(env(safe-area-inset-top,0px) + 12px)',when:()=>state==='title'},
  onPrepare(m){
    VS=m;vsRun=false;vsT=0;vsCells='';
    startBattle();
    P=new Game(MODERN,true,0,{kind:'vs',rand:m.rand});
    P.cd=0;
    if(m.mode==='ai'){
      P.onAttack=n=>A.receive(n);
      A.onAttack=n=>P.receive(n);
      AI=new Ai(A,[0,2,3][m.level]);
    }else{
      AI=null;
      A.cur=null;
      P.onAttack=n=>VS.send({a:n});
    }
    layout();
  },
  onStart(){vsRun=true;P.go=0.8;sfx.levelup();},
  onData(d){
    if(!VS||!A||AI)return;
    if(d.a)P.receive(Math.min(10,d.a|0));
    else if(d.s!==undefined)vsShow(d);
  },
  onEnd(){vsRun=false;P.releaseAll();},
  onExit(){VS=null;vsRun=false;menuAction('menu');}
});
DPRotate.button({css:'left:128px;top:14px',when:()=>(state==='title'||state==='pause')&&!mp.busy});

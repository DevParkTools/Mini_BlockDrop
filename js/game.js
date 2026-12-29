'use strict';
class Game{
  constructor(cfg,human,startLevel,opt){
    this.cfg=cfg;
    this.human=human;
    this.startLevel=startLevel||0;
    this.opt=opt||{};
    this.view={bx:0,by:0,cs:10};
    this.popups=[];
    this.onAttack=null;
    this.reset();
  }
  reset(){
    const cfg=this.cfg;
    this.board=newBoard();
    this.queue=[];
    this.lastType=null;
    this.hold=null;
    this.canHold=true;
    this.cur=null;
    this.score=0;
    this.lines=0;
    this.combo=-1;
    this.b2b=false;
    this.level=cfg.mode==='classic'?this.startLevel:(this.opt.level||1);
    this.baseLevel=this.opt.level||1;
    this.goal=this.opt.goal||0;
    this.won=false;
    this.evId=0;
    this.ev=null;
    this.st={tetris:0,tspin:0,combo:0,pieces:0};
    this.cd=this.human?3.2:0;
    this.go=0;
    this.first=Math.min(this.startLevel*10+10,Math.max(100,this.startLevel*10-50));
    this.clearing=null;
    this.wait=0;
    this.needSpawn=false;
    this.fallT=0;
    this.lockT=0;
    this.lockResets=0;
    this.lowestY=0;
    this.lastRot=false;
    this.kickIdx=0;
    this.dasDir=0;
    this.dasT=0;
    this.dasRep=false;
    this.held={left:false,right:false,down:false};
    this.armed={hold:false,rotR:false,rotL:false};
    this.pending=[];
    this.sent=0;
    this.elapsed=0;
    this.over=false;
    this.serial=0;
    if(this.opt.height)this.addRows(this.opt.height*2);
    this.spawn(this.nextPiece());
  }
  fillQueue(){
    if(this.cfg.mode==='classic'){
      while(this.queue.length<2){
        const r=Math.floor(Math.random()*8);
        let t=r<7?TYPES[r]:null;
        if(t===null||t===this.lastType)t=TYPES[Math.floor(Math.random()*7)];
        this.lastType=t;
        this.queue.push(t);
      }
      return;
    }
    while(this.queue.length<14){
      const b=TYPES.slice();
      for(let i=b.length-1;i>0;i--){
        const j=Math.floor((this.opt.rand||Math.random)()*(i+1));
        const t=b[i];b[i]=b[j];b[j]=t;
      }
      for(let i=0;i<b.length;i++)this.queue.push(b[i]);
    }
  }
  nextPiece(){
    this.fillQueue();
    return this.queue.shift();
  }
  collides(m,x,y){
    const n=m.length;
    const b=this.board;
    for(let i=0;i<n;i++){
      for(let j=0;j<n;j++){
        if(!m[i][j])continue;
        const bx=x+j,by=y+i;
        if(bx<0||bx>=COLS||by<0||by>=ROWS)return true;
        if(b[by][bx])return true;
      }
    }
    return false;
  }
  canAct(){
    return !this.over&&!this.clearing&&!!this.cur;
  }
  grounded(){
    return this.collides(this.cur.m,this.cur.x,this.cur.y+1);
  }
  interval(){
    if(this.cfg.mode==='classic')return NES_FRAMES[Math.min(this.level,29)]/60;
    return DS_FPR[Math.min(Math.max(this.level,1),20)-1]/60;
  }
  lockDelay(){
    return 0.5;
  }
  spawn(t,fromHold){
    const cfg=this.cfg;
    const m=SHAPES[t].map(r=>r.slice());
    let top=0;
    while(!m[top].some(v=>v))top++;
    const classic=cfg.mode==='classic';
    const p={t:t,m:m,r:0,x:Math.floor((COLS-m.length)/2),y:(classic?HIDDEN:1)-top,serial:++this.serial};
    this.fillQueue();
    this.cur=p;
    if(this.collides(p.m,p.x,p.y)){
      this.gameOver();
      return;
    }
    this.fallT=0;
    this.lockT=0;
    this.lockResets=0;
    this.lastRot=false;
    this.kickIdx=0;
    if(!classic&&!this.collides(p.m,p.x,p.y+1))p.y++;
    this.lowestY=p.y;
    if(this.human&&cfg.irs&&!fromHold){
      if(this.armed.hold&&this.canHold&&cfg.hold){
        this.armed.hold=false;
        this.doHold();
        return;
      }
      if(this.armed.rotR){
        this.armed.rotR=false;
        this.rotate(1,true);
      }else if(this.armed.rotL){
        this.armed.rotL=false;
        this.rotate(-1,true);
      }
    }
  }
  gameOver(){
    this.over=true;
    this.clearing=null;
  }
  resetLock(){
    if(this.cfg.lock>0&&this.grounded()&&(this.cfg.infinity||this.lockResets<15)){
      this.lockT=0;
      this.lockResets++;
    }
  }
  move(dx){
    if(!this.canAct())return false;
    if(this.collides(this.cur.m,this.cur.x+dx,this.cur.y))return false;
    this.cur.x+=dx;
    this.lastRot=false;
    this.resetLock();
    if(this.human)sfx.move();
    return true;
  }
  rotate(dir,silent){
    if(!this.canAct()||this.cur.t==='O')return;
    const cur=this.cur;
    const from=cur.r;
    const to=(from+dir+4)%4;
    const nm=rotM(cur.m,dir);
    const kicks=this.cfg.kicks?(cur.t==='I'?KI:KJ)[from+'>'+to]:[[0,0]];
    for(let i=0;i<kicks.length;i++){
      const nx=cur.x+kicks[i][0];
      const ny=cur.y-kicks[i][1];
      if(!this.collides(nm,nx,ny)){
        cur.m=nm;cur.x=nx;cur.y=ny;cur.r=to;
        cur.rot=true;
        this.lastRot=true;
        this.kickIdx=i;
        if(cur.y>this.lowestY){this.lowestY=cur.y;this.lockResets=0;}
        this.resetLock();
        if(this.human&&!silent)sfx.rotate();
        return;
      }
    }
  }
  hardDrop(){
    if(!this.cfg.hard||!this.canAct())return;
    const cur=this.cur;
    let d=0;
    while(!this.collides(cur.m,cur.x,cur.y+1)){cur.y++;d++;}
    if(d>1&&this.cfg.mode!=='classic')addDropTrail(this,d);
    if(d>0)this.lastRot=false;
    this.score+=d*2;
    burstPiece(this);
    if(this.human){sfx.hard();fxShake(this.view.cs*0.14);}
    this.lock();
  }
  doHold(){
    if(!this.cfg.hold||!this.canAct()||!this.canHold)return;
    const t=this.cur.t;
    if(this.hold){
      const h=this.hold;
      this.hold=t;
      this.spawn(h,true);
    }else{
      this.hold=t;
      this.spawn(this.nextPiece(),true);
    }
    this.canHold=false;
    if(this.human)sfx.hold();
  }
  tspinType(){
    const cx=this.cur.x,cy=this.cur.y;
    const b=this.board;
    const occ=(x,y)=>x<0||x>=COLS||y>=ROWS||(y>=0&&!!b[y][x]);
    const a=occ(cx,cy),bb=occ(cx+2,cy),c=occ(cx,cy+2),d=occ(cx+2,cy+2);
    const cnt=(a?1:0)+(bb?1:0)+(c?1:0)+(d?1:0);
    if(cnt<3)return 0;
    const f=[[a,bb],[bb,d],[c,d],[a,c]][this.cur.r];
    if((f[0]&&f[1])||this.kickIdx===4)return 2;
    return 1;
  }
  tickFlash(dt){
    if(this.flashT>0){
      this.flashT-=dt;
      if(this.flashT<=0&&this.flashCells)this.flashCells.length=0;
    }
  }
  addPopup(text,col,sz){
    this.popups.push({text:text,col:col||'#fff',t:0,sz:sz||1});
    if(this.popups.length>4)this.popups.shift();
  }
  tickPopups(dt){
    this.tickFlash(dt);
    for(let i=this.popups.length-1;i>=0;i--){
      this.popups[i].t+=dt;
      if(this.popups[i].t>1.4)this.popups.splice(i,1);
    }
  }
  lock(){
    const cfg=this.cfg;
    const classic=cfg.mode==='classic';
    const cur=this.cur;
    this.downBlock=this.held.down;
    let tsp=0;
    if(!classic&&cur.t==='T'&&this.lastRot)tsp=this.tspinType();
    let allHidden=true;
    const n0=cur.m.length;
    for(let i=0;i<n0;i++){
      for(let j=0;j<n0;j++){
        if(!cur.m[i][j])continue;
        const by=cur.y+i;
        if(by>=HIDDEN)allHidden=false;
        if(by>=0){
          this.board[by][cur.x+j]=cur.t;
          (this.flashCells||(this.flashCells=[])).push([by,cur.x+j]);
        }
      }
    }
    this.flashT=0.28;
    if(this.human)sfx.lock();
    const full=[];
    for(let r=0;r<ROWS;r++){
      if(this.board[r].every(Boolean))full.push(r);
    }
    const n=full.length;
    const lvl=this.level;
    this.evId++;
    this.ev={id:this.evId,n:n,t:cur.t,rot:!!cur.rot,tsp:tsp};
    this.st.pieces++;
    if(n===4)this.st.tetris++;
    if(classic){
      this.score+=[0,40,100,300,1200][n]*(lvl+1);
      if(n>0){
        this.lines+=n;
        if(this.lines>=this.first)this.level=this.startLevel+1+Math.floor((this.lines-this.first)/10);
      }
    }else{
      let pts=0;
      let label='';
      if(tsp===2){
        pts=[400,800,1200,1600][n];
        label='T-스핀'+(n?' '+NAMES[n]:'');
      }else if(tsp===1){
        pts=[100,200,400][Math.min(n,2)];
        label='T-스핀 미니'+(n?' '+NAMES[n]:'');
      }else{
        pts=[0,100,300,500,800][n];
        label=n?NAMES[n]:'';
      }
      pts*=lvl;
      if(label)this.addPopup(label,tsp?COLORS.T:(n===4?COLORS.I:'#fff'),n===4?1.7:(tsp?1.4:1));
      if(n>0){
        const diff=n===4||tsp>0;
        const b2bBefore=this.b2b;
        if(diff&&b2bBefore){
          pts=Math.floor(pts*1.5);
          this.addPopup('백투백','#ffe03a');
        }
        this.b2b=diff;
        this.combo++;
        if(this.combo>this.st.combo)this.st.combo=this.combo;
        if(tsp>0)this.st.tspin++;
        if(this.combo>0){
          pts+=50*this.combo*lvl;
          this.addPopup('콤보 '+this.combo,'#4cf05f');
        }
        const perfect=this.board.every((row,r)=>full.indexOf(r)>=0||!row.some(Boolean));
        if(perfect){
          pts+=[0,800,1200,1800,2000][n]*lvl;
          this.addPopup('트렁크 텅 빔','#ff9a2e',1.6);
        }
        this.lines+=n;
        let atk=this.opt.kind==='vs'?attackDS(n,tsp,b2bBefore):attackFor(n,tsp,b2bBefore,this.combo,perfect);
        while(atk>0&&this.pending.length){
          const p0=this.pending[0];
          if(p0<=atk){atk-=p0;this.pending.shift();}
          else{this.pending[0]=p0-atk;atk=0;}
        }
        if(atk>0&&this.onAttack){
          this.sent+=atk;
          this.addPopup('짐 떠넘기기 '+atk,'#ff4a5e');
          this.onAttack(atk);
        }
      }else{
        this.combo=-1;
      }
      this.score+=pts;
    }
    if(this.goal&&this.lines>=this.goal)this.won=true;
    this.cur=null;
    this.canHold=true;
    if(n>0){
      this.flashT=0;
      this.clearing={rows:full,t:0,dur:[0,0.3,0.34,0.42,0.6][Math.min(n,4)]};
      if(this.human){
        sfx.clear(n);
        if(n>=3)fxShake(this.view.cs*(n===4?0.6:0.3));
        if(n===4){fx.flash=0.6;sfx.boom();}
      }
      burstRows(this,full);
    }else{
      if(allHidden){this.gameOver();return;}
      if(!classic){
        this.insertGarbage();
        if(this.over)return;
      }
      this.queueSpawn(cfg.are);
    }
  }
  queueSpawn(w){
    if(w<=0){
      this.spawn(this.nextPiece());
    }else{
      this.needSpawn=true;
      this.wait=w;
    }
  }
  finishClear(){
    const rows=this.clearing.rows;
    const nb=[];
    for(let r=0;r<ROWS;r++){
      if(rows.indexOf(r)<0)nb.push(this.board[r]);
    }
    while(nb.length<ROWS)nb.unshift(new Array(COLS).fill(0));
    this.board=nb;
    this.clearing=null;
    this.queueSpawn(this.cfg.areClear);
  }
  receive(n){
    if(this.over)return;
    let total=0;
    for(let i=0;i<this.pending.length;i++)total+=this.pending[i];
    if(total>=22)return;
    this.pending.push(n);
    if(this.human)sfx.garbage();
  }
  insertGarbage(){
    let cap=8;
    const holes=[];
    while(cap>0&&this.pending.length){
      const k=this.pending[0];
      const take=Math.min(k,cap);
      const hole=Math.floor(Math.random()*COLS);
      for(let i=0;i<take;i++)holes.push(hole);
      if(take===k)this.pending.shift();
      else this.pending[0]=k-take;
      cap-=take;
    }
    const cnt=holes.length;
    if(!cnt)return;
    for(let r=0;r<cnt;r++){
      if(this.board[r].some(Boolean)){this.gameOver();return;}
    }
    const nb=this.board.slice(cnt);
    for(let i=0;i<cnt;i++){
      const row=new Array(COLS).fill('G');
      row[holes[i]]=0;
      nb.push(row);
    }
    this.board=nb;
  }
  addRows(n){
    if(n<=0)return;
    for(let r=0;r<n;r++){
      if(this.board[r].some(Boolean)){this.gameOver();return;}
    }
    const nb=this.board.slice(n);
    for(let i=0;i<n;i++){
      const row=new Array(COLS).fill('G');
      row[Math.floor(Math.random()*COLS)]=0;
      nb.push(row);
    }
    this.board=nb;
    if(this.cur){
      let k=0;
      while(this.collides(this.cur.m,this.cur.x,this.cur.y)&&k<n+2){this.cur.y--;k++;}
      if(this.collides(this.cur.m,this.cur.x,this.cur.y))this.gameOver();
    }
  }
  removeRows(n){
    const nb=this.board.slice(0,ROWS-n);
    for(let i=0;i<n;i++)nb.unshift(new Array(COLS).fill(0));
    this.board=nb;
  }
  inputPress(a){
    if(a==='left'||a==='right'){
      this.held[a]=true;
      this.dasDir=a==='left'?-1:1;
      this.dasT=0;
      this.dasRep=false;
      if(this.canAct())this.move(this.dasDir);
    }else if(a==='down'){
      this.held.down=true;
      this.downBlock=false;
      if(this.cur&&this.canAct()&&!this.grounded()){
        this.cur.y++;
        this.lastRot=false;
        this.score+=1;
        this.fallT=0;
        this.lockT=0;
        if(this.cur.y>this.lowestY){this.lowestY=this.cur.y;this.lockResets=0;}
      }
    }else if(a==='rotR'){
      this.armed.rotR=true;
      this.rotate(1);
    }else if(a==='rotL'){
      this.armed.rotL=true;
      this.rotate(-1);
    }else if(a==='hard'){
      this.hardDrop();
    }else if(a==='hold'){
      this.armed.hold=true;
      this.doHold();
    }
  }
  inputRelease(a){
    if(a==='left'||a==='right'||a==='down'){
      this.held[a]=false;
      if(a==='down')this.downBlock=false;
      if(a!=='down'){
        this.dasDir=this.held.left?-1:(this.held.right?1:0);
        this.dasT=0;
        this.dasRep=false;
      }
    }else if(a==='rotR'||a==='rotL'||a==='hold'){
      this.armed[a]=false;
    }
  }
  releaseAll(){
    this.held.left=this.held.right=this.held.down=false;
    this.armed.hold=this.armed.rotR=this.armed.rotL=false;
    this.dasDir=0;
    this.dasT=0;
    this.dasRep=false;
  }
  updateDas(dt){
    if(!this.dasDir)return;
    this.dasT+=dt;
    if(!this.dasRep){
      if(this.dasT>=this.cfg.das*DAS_K[OPT.das]){
        this.dasRep=true;
        this.dasT=0;
        if(this.cur)this.move(this.dasDir);
      }
    }else if(this.cur){
      while(this.dasT>=this.cfg.arr){
        this.dasT-=this.cfg.arr;
        if(!this.move(this.dasDir)){this.dasT=0;break;}
      }
    }else{
      this.dasT=Math.min(this.dasT,this.cfg.arr);
    }
  }
  update(dt){
    if(this.over)return;
    const cfg=this.cfg;
    this.elapsed+=dt;
    if(cfg.mode==='modern'){
      const k=this.opt.kind;
      if(k==='marathon')this.level=Math.min(20,this.baseLevel+Math.floor(this.lines/10));
      else if(k==='stage'||k==='mission')this.level=this.opt.level||1;
      else this.level=Math.min(20,Math.max(1+Math.floor(this.lines/10),1+Math.floor(this.elapsed/40)));
    }
    if(this.lvSeen===undefined)this.lvSeen=this.level;
    else if(this.level!==this.lvSeen){
      if(this.level>this.lvSeen&&this.human){
        this.addPopup('속도 올려!','#ffe03a');
        fx.flash=Math.max(fx.flash,0.45);
        sfx.levelup();
      }
      this.lvSeen=this.level;
    }
    if(this.clearing){
      this.clearing.t+=dt;
      if(this.clearing.t>=this.clearing.dur)this.finishClear();
      return;
    }
    if(this.needSpawn){
      this.wait-=dt;
      if(this.wait<=0){
        this.needSpawn=false;
        this.spawn(this.nextPiece());
      }
    }
    this.updateDas(dt);
    if(!this.cur||this.over)return;
    const iv=this.interval();
    const soft=cfg.mode==='classic'?cfg.soft:Math.max(0.07,iv/10);
    const interval=(this.held.down&&!this.downBlock)?Math.min(iv,soft):iv;
    this.fallT+=dt;
    if(interval<iv&&this.fallT>interval)this.fallT=interval;
    let n=0;
    while(this.fallT>=interval&&n<24&&this.cur){
      this.fallT-=interval;
      n++;
      if(!this.grounded()){
        this.cur.y++;
        this.lastRot=false;
        if(this.held.down&&!this.downBlock)this.score+=1;
        if(this.cur.y>this.lowestY){this.lowestY=this.cur.y;this.lockResets=0;}
        this.lockT=0;
      }else if(cfg.lock===0){
        this.lock();
        return;
      }else{
        this.fallT=0;
        break;
      }
    }
    if(this.cur&&cfg.lock>0){
      if(this.grounded()){
        this.fallT=0;
        this.lockT+=dt;
        if(this.lockT>=this.lockDelay())this.lock();
      }else{
        this.lockT=0;
      }
    }
  }
}

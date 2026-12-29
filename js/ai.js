'use strict';
class Ai{
  constructor(g,diff){
    this.g=g;
    this.diff=diff;
    this.interval=[0.5,0.32,0.18,0.09,0.04][diff];
    this.think=[0.8,0.55,0.3,0.15,0.06][diff];
    this.noise=[2.4,1.5,0.7,0.25,0][diff];
    this.rand=[0.22,0.12,0.05,0.01,0][diff];
    this.useHold=diff>=2;
    this.t=this.think;
    this.plan=null;
    this.planFor=-1;
    this.fails=0;
  }
  rate(m,x,y){
    const b=this.g.board;
    const n=m.length;
    const cells=[];
    for(let i=0;i<n;i++){
      for(let j=0;j<n;j++){
        if(m[i][j]){
          b[y+i][x+j]=1;
          cells.push([y+i,x+j]);
        }
      }
    }
    let full=0;
    const rows=[];
    for(let r=0;r<ROWS;r++){
      if(b[r].every(Boolean))full++;
      else rows.push(b[r]);
    }
    let agg=0,holes=0,bump=0,prev=-1;
    const R=rows.length;
    for(let c=0;c<COLS;c++){
      let idx=-1;
      for(let k=0;k<R;k++){
        if(rows[k][c]){idx=k;break;}
      }
      const h=idx<0?0:R-idx;
      agg+=h;
      if(idx>=0){
        for(let k=idx+1;k<R;k++){
          if(!rows[k][c])holes++;
        }
      }
      if(prev>=0)bump+=Math.abs(h-prev);
      prev=h;
    }
    for(let i=0;i<cells.length;i++)b[cells[i][0]][cells[i][1]]=0;
    let s=-0.51*agg+0.76*full-0.36*holes-0.18*bump;
    if(this.diff>=3&&full===4)s+=1.5;
    return s;
  }
  evalAll(type){
    const g=this.g;
    const res=[];
    let m=SHAPES[type].map(r=>r.slice());
    const maxR=type==='O'?1:4;
    for(let r=0;r<maxR;r++){
      for(let x=-2;x<COLS;x++){
        if(g.collides(m,x,0))continue;
        let y=0;
        while(!g.collides(m,x,y+1))y++;
        res.push({r:r,x:x,score:this.rate(m,x,y)});
      }
      m=rotM(m,1);
    }
    return res;
  }
  pick(list){
    if(!list.length)return null;
    if(Math.random()<this.rand)return list[Math.floor(Math.random()*list.length)];
    let best=null,bs=-1e9;
    for(let i=0;i<list.length;i++){
      const s=list[i].score+(Math.random()-0.5)*2*this.noise;
      if(s>bs){bs=s;best=list[i];}
    }
    return best;
  }
  choose(){
    const g=this.g;
    const a=this.pick(this.evalAll(g.cur.t));
    if(this.useHold&&g.canHold){
      const alt=g.hold||g.queue[0];
      const b=this.pick(this.evalAll(alt));
      if(b&&(!a||b.score>a.score+0.3)){
        g.doHold();
        return null;
      }
    }
    if(!a)return {drop:true};
    return a;
  }
  update(dt){
    const g=this.g;
    if(g.over||g.clearing||!g.cur)return;
    this.t-=dt;
    if(this.t>0)return;
    if(g.cur.serial!==this.planFor){
      this.planFor=g.cur.serial;
      this.fails=0;
      const p=this.choose();
      if(p===null){
        this.planFor=-1;
        this.t=this.think*0.5;
        return;
      }
      this.plan=p;
      this.t=this.think;
      return;
    }
    this.t=this.interval;
    const cur=g.cur;
    const plan=this.plan;
    if(plan.drop){g.hardDrop();return;}
    const bx=cur.x,br=cur.r;
    if(cur.r!==plan.r){
      const d=(plan.r-cur.r+4)%4;
      g.rotate(d===3?-1:1);
    }else if(cur.x<plan.x){
      g.move(1);
    }else if(cur.x>plan.x){
      g.move(-1);
    }else{
      g.hardDrop();
      return;
    }
    if(cur.x===bx&&cur.r===br){
      this.fails++;
      if(this.fails>3)g.hardDrop();
    }else{
      this.fails=0;
    }
  }
}

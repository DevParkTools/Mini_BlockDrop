'use strict';
class MissionBoard{
  constructor(g,ta,tl){
    this.g=g;
    this.ta=ta;
    this.tl=tl;
    this.total=ta?10:40;
    this.index=0;
    this.t=0;
    this.done=false;
    this.m=null;
    this.limit=0;
    this.timeLeft=0;
    this.flash=0;
    this.flashText='';
    this.flashCol='#4cf05f';
    this.lastEv=0;
    this.pendingOk=false;
    this.newMission();
  }
  diff(){
    return this.ta?this.tl*4-2:this.g.opt.level;
  }
  newMission(){
    const d=this.diff();
    const sets=[['J','L'],['S','Z'],['T'],['O'],['I']];
    const r=Math.random();
    let m;
    if(r<0.25){
      const n=Math.min(10,4+Math.floor(d/4));
      m={type:'total',target:n,text:n+'줄 지우기'};
    }else if(r<0.5){
      const set=sets[Math.floor(Math.random()*sets.length)];
      const n=set[0]==='O'?Math.min(4,2+Math.floor(d/8)):Math.min(7,3+Math.floor(d/5));
      m={type:'piece',set:set,target:n,text:set.join('·')+' 가구로 '+n+'줄 지우기'};
    }else if(r<0.75){
      const k=d<6?2:2+Math.floor(Math.random()*2);
      const times=d>=16?2:1;
      m={type:'multi',k:k,target:times,text:'한 번에 '+k+'줄 지우기'+(times>1?' ×'+times:'')};
    }else if(r<0.88){
      const k=d<10?2:2+Math.floor(Math.random()*2);
      m={type:'noI',k:k,target:1,text:'책장 없이 한 번에 '+k+'줄 지우기'};
    }else{
      const n=d>=14?2:1;
      m={type:'norot',target:n,text:'회전하지 않고 '+n+'줄 지우기'};
    }
    m.progress=0;
    this.m=m;
    this.limit=Math.max(38,80-d*2);
    this.timeLeft=this.limit;
  }
  onEv(ev){
    if(ev.n<=0)return;
    const m=this.m;
    if(m.type==='total')m.progress+=ev.n;
    else if(m.type==='piece'){if(m.set.indexOf(ev.t)>=0)m.progress+=ev.n;}
    else if(m.type==='multi'){if(ev.n>=m.k)m.progress+=1;}
    else if(m.type==='noI'){if(ev.n>=m.k&&ev.t!=='I')m.progress+=1;}
    else if(m.type==='norot'){if(!ev.rot)m.progress+=ev.n;}
    if(m.progress>=m.target)this.pendingOk=true;
  }
  success(){
    const g=this.g;
    this.index++;
    this.flash=1.4;
    this.flashText='엄마 만족!';
    this.flashCol='#4cf05f';
    g.score+=500*Math.max(1,this.diff());
    if(this.index>=this.total){this.done=true;return;}
    if(!this.ta){
      g.removeRows(4);
      g.opt.level=Math.min(20,1+Math.floor(this.index/2));
    }
    this.newMission();
  }
  fail(){
    this.flash=1.4;
    this.flashText='베란다 짐 +5줄';
    this.flashCol='#ff4a5e';
    this.g.addRows(5);
    this.newMission();
  }
  update(dt,g,run){
    if(!run||this.done)return;
    this.flash=Math.max(0,this.flash-dt);
    if(g.over)return;
    this.t+=dt;
    if(g.ev&&g.ev.id!==this.lastEv){
      this.lastEv=g.ev.id;
      this.onEv(g.ev);
    }
    if(g.clearing)return;
    if(this.pendingOk){
      this.pendingOk=false;
      this.success();
      return;
    }
    if(!this.ta){
      this.timeLeft-=dt;
      if(this.timeLeft<=0)this.fail();
    }
  }
  draw(x,y,w,h){
    const g=this.g;
    ctx.save();
    rr(x,y,w,h,Math.min(w,h)*0.04);
    ctx.clip();
    const bp=tint('panel','#8fe8a8');
    if(bp)nine(bp,x,y,w,h,Math.min(w,h)*0.2);
    else{
      ctx.fillStyle='#15281c';
      ctx.fillRect(x,y,w,h);
    }
    ctx.fillStyle='rgba(255,255,255,0.04)';
    for(let i=0;i<h;i+=8)ctx.fillRect(x,y+i,w,1);
    const fs=Math.max(9,h*0.1);
    const head=this.ta?'타임 어택 · 난이도 '+this.tl:'미션 마라톤 · 레벨 '+g.level;
    txt(head,x+w*0.04,y+h*0.12,fs,'#bfe8c8','left','700');
    txt('미션 '+Math.min(this.index+1,this.total)+' / '+this.total,x+w*0.96,y+h*0.12,fs,'#bfe8c8','right','700');
    const m=this.m;
    const mw=w*0.9;
    const words=m.text;
    let lines=[words];
    if(words.length>13&&words.indexOf(' ')>=0){
      const mid=Math.floor(words.length/2);
      const c1=words.lastIndexOf(' ',mid),c2=words.indexOf(' ',mid);
      const cut=(c1<=0)?c2:((c2<0||mid-c1<=c2-mid)?c1:c2);
      lines=[words.slice(0,cut),words.slice(cut+1)];
    }
    let size=h*(lines.length>1?0.14:0.17);
    for(let i=0;i<lines.length;i++){
      ctx.font='800 '+size+'px '+FONT;
      while(ctx.measureText(lines[i]).width>mw&&size>9){
        size-=1;
        ctx.font='800 '+size+'px '+FONT;
      }
    }
    const baseY=y+h*(lines.length>1?0.33:0.42);
    for(let i=0;i<lines.length;i++)txt(lines[i],x+w/2,baseY+i*size*1.2,size,'#fff','center','800');
    if(m.target>1)txt(m.progress+' / '+m.target,x+w/2,y+h*0.69,h*0.13,'#ffe03a','center','800');
    if(this.ta){
      txt(fmtTime(this.t),x+w/2,y+h*0.86,h*0.14,'#fff','center','800');
    }else{
      const frac=Math.max(0,this.timeLeft/this.limit);
      ctx.fillStyle='rgba(255,255,255,0.15)';
      ctx.fillRect(x+w*0.04,y+h*0.82,w*0.92,h*0.07);
      ctx.fillStyle=frac>0.5?'#4cf05f':(frac>0.25?'#ffb347':'#ff4a5e');
      ctx.fillRect(x+w*0.04,y+h*0.82,w*0.92*frac,h*0.07);
      txt(Math.ceil(this.timeLeft)+'초',x+w*0.96,y+h*0.74,fs,'#fff','right','700');
    }
    if(this.flash>0){
      ctx.fillStyle='rgba(0,0,0,'+Math.min(0.5,this.flash*0.4)+')';
      ctx.fillRect(x,y,w,h);
      ctx.globalAlpha=Math.min(1,this.flash*1.5);
      txt(this.flashText,x+w/2,y+h*0.5,h*0.16,this.flashCol,'center','900');
      ctx.globalAlpha=1;
    }
    ctx.restore();
    if(!bp){
      rr(x,y,w,h,Math.min(w,h)*0.04);
      ctx.strokeStyle='rgba(255,255,255,0.85)';
      ctx.lineWidth=3;
      ctx.stroke();
    }
  }
}
function fmtTime(t){
  const m=Math.floor(t/60),sec=Math.floor(t%60),c=Math.floor((t*100)%100);
  return (m<10?'0':'')+m+':'+(sec<10?'0':'')+sec+'.'+(c<10?'0':'')+c;
}

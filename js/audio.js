'use strict';
let ac=null,muted=false,musicOn=false;
function audio(){
  if(!ac){
    try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ac=null;}
  }
  if(ac&&ac.state==='suspended')ac.resume();
  return ac;
}
function tone(f,d,type,v,delay,slide){
  const k=musicOn?OPT.bgm:OPT.sfx;
  if(muted||!ac||k<=0)return;
  const t=ac.currentTime+(delay||0);
  const o=ac.createOscillator();
  const gn=ac.createGain();
  o.type=type||'square';
  o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  gn.gain.setValueAtTime((v||0.05)*k,t);
  gn.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(gn);
  gn.connect(ac.destination);
  o.start(t);
  o.stop(t+d+0.02);
}
const sfx={
  move(){tone(300,0.04,'square',0.02);},
  rotate(){tone(520,0.05,'triangle',0.04);},
  lock(){tone(140,0.09,'sine',0.09,0,70);},
  hard(){vib(15);tone(220,0.12,'sawtooth',0.05,0,60);},
  hold(){tone(420,0.08,'triangle',0.05,0,620);},
  garbage(){vib(40);tone(120,0.18,'sawtooth',0.06,0,50);},
  select(){tone(660,0.06,'triangle',0.05);},
  stomp(){tone(380,0.07,'square',0.05,0,820);tone(980,0.05,'triangle',0.04,0.05);},
  clear(n){
    vib(12+n*8);
    const base=[523,587,659,784,1047];
    for(let i=0;i<=Math.min(n,4);i++)tone(base[i],0.12,'triangle',0.06,i*0.06);
  },
  over(){
    for(let i=0;i<5;i++)tone(440-i*60,0.2,'sawtooth',0.05,i*0.12);
  },
  levelup(){
    const nt=[523,659,784,1047,1319];
    for(let i=0;i<nt.length;i++)tone(nt[i],0.14,'square',0.04,i*0.07);
  },
  win(){
    const nt=[523,659,784,1047,784,1047,1319,1568];
    for(let i=0;i<nt.length;i++)tone(nt[i],0.18,'square',0.04,i*0.11);
  },
  boom(){
    tone(90,0.45,'sawtooth',0.08,0,35);
    tone(60,0.5,'sine',0.1,0,30);
  }
};

const SCALES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],pen:[0,2,4,7,9],lyd:[0,2,4,6,7,9,11]};
const MUS=[
  {root:60,sc:'maj',bpm:126,prog:[0,4,5,3],lead:'square',bass:'triangle'},
  {root:57,sc:'dor',bpm:108,prog:[0,0,3,4],lead:'triangle',bass:'triangle'},
  {root:62,sc:'min',bpm:96,prog:[0,5,3,4],lead:'sine',bass:'triangle'},
  {root:65,sc:'pen',bpm:100,prog:[0,2,3,1],lead:'triangle',bass:'sine'},
  {root:67,sc:'lyd',bpm:128,prog:[0,1,4,0],lead:'square',bass:'triangle'},
  {root:64,sc:'min',bpm:112,prog:[0,3,5,4],lead:'triangle',bass:'triangle'},
  {root:59,sc:'dor',bpm:92,prog:[0,2,5,4],lead:'sine',bass:'sine'},
  {root:69,sc:'min',bpm:138,prog:[0,5,3,6],lead:'sawtooth',bass:'square'},
  {root:62,sc:'lyd',bpm:100,prog:[0,4,1,5],lead:'sine',bass:'triangle'},
  {root:57,sc:'min',bpm:146,prog:[0,6,5,4],lead:'sawtooth',bass:'square'}
];
const M={on:false,next:0,step:0,bar:0,th:0,notes:null,danger:0,buf:null};
function degNote(m,d){
  const sc=SCALES[m.sc],n=sc.length;
  return m.root+sc[((d%n)+n)%n]+12*Math.floor(d/n);
}
function mtof(n){return 440*Math.pow(2,(n-69)/12);}
function rngSeed(a){
  let t=a>>>0;
  return ()=>{
    t+=0x6D2B79F5;
    let r=Math.imul(t^(t>>>15),1|t);
    r^=r+Math.imul(r^(r>>>7),61|r);
    return((r^(r>>>14))>>>0)/4294967296;
  };
}
function noiseHit(delay,d,v){
  if(muted||!ac||OPT.bgm<=0)return;
  if(!M.buf){
    M.buf=ac.createBuffer(1,Math.floor(ac.sampleRate*0.25),ac.sampleRate);
    const ch=M.buf.getChannelData(0);
    for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  }
  const t=ac.currentTime+delay;
  const src=ac.createBufferSource();
  const gn=ac.createGain();
  const hp=ac.createBiquadFilter();
  hp.type='highpass';
  hp.frequency.value=6000;
  src.buffer=M.buf;
  gn.gain.setValueAtTime(v*OPT.bgm,t);
  gn.gain.exponentialRampToValueAtTime(0.0001,t+d);
  src.connect(hp);
  hp.connect(gn);
  gn.connect(ac.destination);
  src.start(t);
  src.stop(t+d+0.02);
}
function musicWant(){
  if(state==='play'&&P){
    if(S instanceof Scene)return S.theme;
    return ((P.level-1)%THEMES.length+THEMES.length)%THEMES.length;
  }
  if(!P&&TS)return TS.theme;
  return -1;
}
function buildBar(){
  const m=MUS[M.th];
  const n=SCALES[m.sc].length;
  const chord=m.prog[M.bar%4];
  const rnd=rngSeed(M.th*131+(M.bar%8)*17+7);
  const notes=new Array(16).fill(0);
  const pick=[0,2,4,7];
  for(let st=0;st<16;st+=2){
    if(rnd()<(st%4===0?0.9:0.6)){
      let d=chord+pick[Math.floor(rnd()*4)];
      if(rnd()<0.25)d+=1;
      notes[st]=degNote(m,d+n);
    }
  }
  M.notes=notes;
  if(state==='play'&&P){
    let top=ROWS;
    for(let r=0;r<ROWS;r++){
      if(P.board[r].some(Boolean)){top=r;break;}
    }
    M.danger=Math.max(0,Math.min(1,(ROWS-top-10)/10));
  }else{
    M.danger=0;
  }
}
function playStep(st,time){
  const m=MUS[M.th];
  const n=SCALES[m.sc].length;
  const chord=m.prog[M.bar%4];
  const delay=Math.max(0,time-ac.currentTime);
  const sd=60/m.bpm/4*(1-0.22*M.danger);
  if(st===0||st===6||st===8||st===14)tone(mtof(degNote(m,chord-n)),sd*3,m.bass,0.045,delay);
  if(st===0||st===8)tone(120,0.1,'sine',0.06,delay,45);
  if(st===4||st===12)noiseHit(delay,0.09,0.03);
  if(st%4===2)noiseHit(delay,0.03,0.018);
  if(M.notes[st])tone(mtof(M.notes[st]),sd*1.8,m.lead,0.02,delay);
  if(st===0){
    for(let i=0;i<3;i++)tone(mtof(degNote(m,chord+i*2)),sd*14,'sine',0.012,delay);
  }
}
function musicTick(){
  if(muted||!ac||ac.state!=='running'){M.on=false;return;}
  const want=musicWant();
  if(want<0){M.on=false;return;}
  const now=ac.currentTime;
  if(!M.on||M.next<now-0.5){
    M.on=true;
    M.next=now+0.08;
    M.step=0;
    M.bar=0;
    M.th=want;
    M.notes=null;
  }
  while(M.next<now+0.25){
    if(M.step===0){
      M.th=want;
      buildBar();
    }
    musicOn=true;
    playStep(M.step,M.next);
    musicOn=false;
    M.next+=60/MUS[M.th].bpm/4*(1-0.22*M.danger);
    M.step=(M.step+1)%16;
    if(M.step===0)M.bar++;
  }
}

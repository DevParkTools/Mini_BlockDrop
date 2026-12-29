'use strict';
DPQuality.onChange(layout);
const optRow=(tab,type,label,k,o)=>Object.assign({tab,type,label,get:()=>type==='toggle'?!!OPT[k]:OPT[k],set:v=>{OPT[k]=+v;}},o);
DPSettings.setup({
  theme:{bg:'#fff3dc',text:'#2b1d1a',accent:'#ffc928',accentText:'#2b1d1a',line:'#2b1d1a',off:'#d8c3a5'},
  onChange(){saveOpt();layout();},
  onOpen(){if(state==='play'&&!VS)togglePause();},
  rows:[
    optRow('sound','range','배경음','bgm'),
    optRow('sound','range','효과음','sfx',{done:()=>sfx.select()}),
    {tab:'sound',type:'toggle',label:'소리 끄기',get:()=>muted,set:v=>{muted=v;}},
    optRow('screen','toggle','화면 흔들림','shake'),
    DPGfx.row,
    optRow('control','toggle','화면 밀기','swipe',{hint:'밀어서 이동, 톡 치면 회전, 위로 튕기면 드롭, 길게 누르면 홀드',when:()=>touch}),
    optRow('control','choice','좌우 반복 속도','das',{options:[[0,'느림'],[1,'보통'],[2,'빠름']]}),
    optRow('control','range','버튼 크기','bsz',{min:.8,max:1.3,when:()=>touch}),
    optRow('control','range','버튼 진하기','bop',{min:.2,max:1,when:()=>touch}),
    optRow('control','toggle','왼손 모드','left',{when:()=>touch}),
    optRow('control','toggle','진동','vib',{when:()=>touch}),
    optRow('game','toggle','놓일 자리 표시','ghost'),
    {tab:'game',type:'button',label:'도움말',text:'보기',close:true,when:()=>!VS&&(state==='title'||state==='pause'),run:()=>menuAction('help')},
    {tab:'game',type:'button',label:'대전 그만두기',text:'나가기',danger:true,close:true,when:()=>!!VS,run:()=>mp.leave()}
  ]
});

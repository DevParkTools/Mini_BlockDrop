'use strict';
function buildMenu(){
  menu=[];
  menuRows=[];
  menuNav=[];
  const bw=Math.min(W*0.72,480),bh=Math.min(H*0.072,54),gap=bh*0.28,cx=W/2;
  const m0=Math.min(W,H),hs0=Math.min(W*0.1,m0*0.11),ds0=Math.min(W*0.034,m0*0.04);
  menuHdr.top=H*0.02;
  menuHdr.ty=menuHdr.top+m0*0.05+hs0*0.55;
  menuHdr.dy=menuHdr.ty+hs0*0.75;
  const hb=menuHdr.dy+ds0*2.7;
  let y=0;
  const add=(id,label,kind)=>{
    const it={label:label,kind:kind||'',x:cx-bw/2,y:y,w:bw,h:(kind==='primary'?bh*1.2:bh),act:()=>menuAction(id)};
    menu.push(it);
    menuNav.push({it:it,btn:true});
    y+=it.h+gap;
  };
  const tog=(cap,labels,get,set,subs)=>{
    const n=labels.length;
    const w=(bw-gap*(n-1))/n;
    const rh=bh*(subs?2.55:1.95);
    const row={cap:cap,x:cx-bw/2,y:y,w:bw,h:rh};
    for(let i=0;i<n;i++){
      menu.push({label:labels[i],s2:subs?subs[i]:'',x:cx-bw/2+i*(w+gap),y:y+bh*(subs?0.95:0.85),w:w,h:subs?bh*1.4:bh,chosen:()=>get()===i,act:()=>{set(i);sfx.select();buildMenu();}});
    }
    row.left=()=>{set(Math.max(0,get()-1));sfx.select();buildMenu();};
    row.right=()=>{set(Math.min(n-1,get()+1));sfx.select();buildMenu();};
    menuRows.push(row);
    menuNav.push({row:row});
    y+=rh+gap;
  };
  const stp=(cap,get,set,lo,hi2)=>{
    const row={cap:cap,x:cx-bw/2,y:y,w:bw,h:bh*1.95,val:get};
    const dec=()=>{set(Math.max(lo,get()-1));sfx.select();};
    const inc=()=>{set(Math.min(hi2,get()+1));sfx.select();};
    menu.push({label:'◀',x:cx-bw/2,y:y+bh*0.85,w:bh*1.4,h:bh,act:dec});
    menu.push({label:'▶',x:cx+bw/2-bh*1.4,y:y+bh*0.85,w:bh*1.4,h:bh,act:inc});
    row.left=dec;
    row.right=inc;
    menuRows.push(row);
    menuNav.push({row:row});
    y+=bh*1.95+gap;
  };
  if(state==='title'){
    const pad=Math.min(W,H)*0.03;
    const top=H*0.5+pad*1.2;
    const ah=H*0.5-pad*2.4;
    const aw=W-pad*2;
    const defs=[['standard','우리 집','끝없는 짐'],['battle','옆집','짐 떠넘기기'],['mission','엄마 말씀','시키는 대로'],['classic','옛날 이사','손으로만']];
    const land=W>H;
    const cw=land?(aw-pad*3)/4:(aw-pad)/2;
    const ch=land?Math.min(ah,cw*0.8):(ah-pad)/2;
    for(let i=0;i<4;i++){
      const d=defs[i];
      const it={label:d[1],sub:d[2],card:true,hue:[28,4,130,210][i],x:land?pad+i*(cw+pad):pad+(i%2)*(cw+pad),y:land?top+(ah-ch)/2:top+Math.floor(i/2)*(ch+pad),w:cw,h:ch,act:()=>menuAction(d[0])};
      menu.push(it);
      menuNav.push({it:it,btn:true});
    }
    const hz=Math.max(34,Math.min(W,H)*0.08);
    const hit={label:'?',x:W-pad-hz,y:pad,w:hz,h:hz,act:()=>menuAction('help')};
    menu.push(hit);
    const sit={label:'설정',x:W-pad*1.4-hz*2.7,y:pad,w:hz*1.7,h:hz,act:()=>menuAction('set')};
    menu.push(sit);
    menuNav.push({it:sit,btn:true});
    menuNav.push({it:hit,btn:true});
  }else if(state==='setupC'){
    y=hb;
    stp('시작 레벨',()=>cfgSel.level,v=>{cfgSel.level=v;},0,19);
    add('start','시작','primary');
    add('back','뒤로','ghost');
  }else if(state==='setupB'){
    y=hb;
    add('net','친구 · 무작위 대결');
    tog('옆집 상대',['1','2','3','4','5'],()=>cfgSel.diff,v=>{cfgSel.diff=v;},['알바','아빠','5년 차','팀장','사장']);
    add('start','시작','primary');
    add('back','뒤로','ghost');
  }else if(state==='setupM'){
    y=hb;
    tog('모드',['마라톤','타임 어택'],()=>cfgSel.mSub,v=>{cfgSel.mSub=v;});
    if(cfgSel.mSub===1)stp('난이도',()=>cfgSel.mLevel,v=>{cfgSel.mLevel=v;},1,5);
    add('start','시작','primary');
    add('back','뒤로','ghost');
  }else if(state==='pause'){
    y=H*0.36;
    add('resume','계속','primary');
    add('restart','다시 시작');
    add('set','설정');
    add('help','도움말');
    add('menu','메뉴');
  }else if(state==='help'){
    y=H-bh-6;
    add('helpBack','뒤로');
  }else if(state==='over'){
    y=A?H*0.62:H*0.8;
    add('restart','재도전');
    add('menu','메뉴');
  }
  if(state==='setupC'||state==='setupB'||state==='setupM'){
    let bot=0;
    for(let i=0;i<menu.length;i++)bot=Math.max(bot,menu[i].y+menu[i].h);
    const sh2=Math.max(0,(H-(bot+m0*0.05)-menuHdr.top)*0.45);
    for(let i=0;i<menu.length;i++)menu[i].y+=sh2;
    for(let i=0;i<menuRows.length;i++)menuRows[i].y+=sh2;
    menuHdr.ty+=sh2;
    menuHdr.dy+=sh2;
    menuHdr.top+=sh2;
  }
  if(menuSel>=menuNav.length)menuSel=Math.max(0,menuNav.length-1);
}

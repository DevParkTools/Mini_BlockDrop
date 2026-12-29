'use strict';
function rotM(m,dir){
  const n=m.length;
  const r=[];
  for(let i=0;i<n;i++){
    r.push([]);
    for(let j=0;j<n;j++){
      r[i].push(dir>0?m[n-1-j][i]:m[j][n-1-i]);
    }
  }
  return r;
}
function newBoard(){
  const b=[];
  for(let r=0;r<ROWS;r++)b.push(new Array(COLS).fill(0));
  return b;
}
function attackFor(n,tsp,b2bBefore,combo,perfect){
  let a=0;
  if(tsp===2)a=[0,2,4,6][n];
  else if(tsp===1)a=[0,0,1,2][Math.min(n,3)];
  else a=[0,0,1,2,4][n];
  if(n>0&&b2bBefore&&(n===4||tsp>0))a+=1;
  a+=ATK_COMBO[Math.min(Math.max(combo,0),11)];
  if(perfect)a+=10;
  return a;
}

function attackDS(n,tsp,b2b){
  if(tsp===2&&n===3)return b2b?8:5;
  if(n===4)return b2b?5:4;
  return [0,0,1,2][n]||0;
}

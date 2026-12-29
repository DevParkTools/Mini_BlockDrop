'use strict';
let W=0,H=0,dpr=1,L={},btns=[],menu=[],menuRows=[],menuNav=[];
const menuHdr={ty:0,dy:0,top:0};
let state='title',mode='classic',menuSel=0;
let P=null,A=null,AI=null,S=null,result=null;
let TS=null,TT=0,TC=0,helpFrom='title';
let overT=0,tickRows=0,newRec=false,titleT=0,iris=0,cdLast=0;
const confetti=[];
const fx={shake:0,flash:0};
function fxShake(v){v*=.4;if(OPT.shake&&v>fx.shake)fx.shake=v;}
const TG={over:false,lines:0,level:5,goal:0,cfg:{mode:'modern'}};
let hi=0,wins=0,losses=0;
const his={classic:0,standard:0,mission:0};
const cfgSel={level:0,diff:2,sSub:0,sLevel:1,sHeight:0,mSub:0,mLevel:1};
const pressed={};
const active=new Map();
const gest=new Map();
const particles=[];
try{
  his.classic=parseInt(localStorage.getItem('blockfall_hi_classic')||'0',10)||0;
  his.standard=parseInt(localStorage.getItem('blockfall_hi_standard')||'0',10)||0;
  his.mission=parseInt(localStorage.getItem('blockfall_hi_mission')||'0',10)||0;
}catch(e){}

const bubbles=[];
for(let i=0;i<34;i++){
  bubbles.push({x:Math.random(),y:Math.random(),r:0.015+Math.random()*0.05,vx:(Math.random()-0.5)*0.01,vy:-0.01-Math.random()*0.03,h:Math.random()*360});
}
const OPT={bgm:1,sfx:1,shake:1,vib:1,bsz:1,bop:.94,left:0,swipe:1,das:1,ghost:1};
try{Object.assign(OPT,JSON.parse(localStorage.getItem('blockfall_set')||'{}'));}catch(e){}
function saveOpt(){try{localStorage.setItem('blockfall_set',JSON.stringify(OPT));}catch(e){}}
function vib(ms){if(OPT.vib&&touch&&navigator.vibrate)navigator.vibrate(ms);}
const DAS_K=[1.35,1,0.7];

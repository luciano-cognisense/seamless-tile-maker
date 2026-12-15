// Coastal enemy positions are body centres in tiles. Positive Y points down.
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ids={bird:'cv_puffin',fish:'cv_fish'};
const names={bird:'Papagaio-do-mar',fish:'Peixe saltador'};
const kind=o=>o.id===ids.bird?'bird':o.id===ids.fish?'fish':null;
const presets={
 bird:{radius:2,speed:1.6,sense:3,warning:.55,cooldown:1.5,depth:1.8},
 fish:{radius:1.5,speed:1.1,sense:2.5,warning:.65,cooldown:2,depth:3.0}
};
const ranges={radius:[.1,6],speed:[.25,4],sense:[.5,8],warning:[.15,2],cooldown:[.25,5],depth:[.25,5]};
function config(type,raw){
 const out={};
 for(const [k,[a,b]] of Object.entries(ranges))
  out[k]=Number.isFinite(raw?.[k])?clamp(raw[k],a,b):presets[type][k];
 return out;
}
function water(p,x){
 const c=Math.floor(x);
 const row=p.camadas.agua?.findIndex(r=>r[c]==='~')??-1;
 return row<0?null:row+1.08;
}
function clear(p,x,y,type){
 const c=Math.floor(x),r=Math.floor(y);
 if(x<.45||x>p.cols-.45||y<.5||y>p.rows-.4)return false;
 if(type==='fish')return Math.abs((water(p,x)??-10)-y)<.001;
 return p.camadas.agua?.[r]?.[c]!=='~'&&p.camadas.frente[r]?.[c]==='.';
}
function create(o,p){
 const type=kind(o)||o.kind;
 if(!Object.hasOwn(presets,type))throw Error('Unknown enemy kind');
 if(!Number.isFinite(o.x)||!Number.isFinite(o.y))throw Error('Invalid anchor');
 const cfg=config(type,o.patrol||o),x=o.x,y=o.y;
 const fish=type==='fish',seam=p?.gruta?.seam??(p?.gruta?.destino?.x-2.5);
 const limit=p?(x<seam?seam:p.cols):Infinity,edge=p?(x>=seam?seam:0):-Infinity;
 const dead=!!p&&(!clear(p,x,y,type)||x<edge+.45||x>limit-.45);
 let lo=Math.max(edge+.45,x-cfg.radius),hi=Math.min(limit-.45,x+cfg.radius);
 if(p&&!dead){
  // A patrol stops before a break in the water or an occupied sky cell.
  for(let c=Math.floor(x)-1;c>=Math.floor(lo);c--)if(!clear(p,c+.5,y,type)){lo=Math.min(x,c+1.4);break}
  for(let c=Math.floor(x)+1;c<=Math.floor(hi);c++)if(!clear(p,c+.5,y,type)){hi=Math.max(x,c-.4);break}
 }
 const depth=Math.max(0,Math.min(cfg.depth,fish?y-.35:(p?.rows??Infinity)-.35-y));
 return {...cfg,kind:type,source:o,home:x,baseY:y,x,y,lo,hi,reach:depth,vertical:Math.max(2.5,depth+.55),
  dir:o.f?-1:1,state:'patrol',timer:0,elapsed:0,dead};
}
function arc(e,u,start=e.home,dir=e.dir){
 return {x:clamp(start+dir*e.speed*u,e.lo,e.hi),
  y:e.baseY+(e.kind==='bird'?1:-1)*e.reach*Math.sin(Math.PI*u)};
}
const duration=.9;
function step(e,s,dt){
 if(e.dead)return;
 dt=clamp(dt,0,.05);e.elapsed+=dt;
 if(e.state==='patrol'){
  e.x+=e.dir*e.speed*dt;
  if(e.x>=e.hi||e.x<=e.lo){e.x=clamp(e.x,e.lo,e.hi);e.dir*=-1}
  e.y=e.baseY+(e.kind==='bird'?.10*Math.sin(e.elapsed*5):.06*Math.sin(e.elapsed*4));
  if(Math.abs(s.x-e.x)<=e.sense&&Math.abs(s.y-e.baseY)<=e.vertical){
   e.state='warning';e.timer=e.warning;e.dir=s.x<e.x?-1:1;e.y=e.baseY;
  }
 }else if(e.state==='warning'){
  e.timer-=dt;
  if(e.timer<=0){e.state='attack';e.timer=0;e.attackX=e.x}
 }else if(e.state==='attack'){
  e.timer+=dt;
  const u=clamp(e.timer/duration,0,1);
  Object.assign(e,arc(e,u,e.attackX));
  if(u===1){e.state='recover';e.timer=e.cooldown;e.y=e.baseY}
 }else{
  e.timer-=dt;if(e.timer<=0)e.state='patrol';
 }
}
function contact(e,s,previousY,height){
 if(e.dead||e.state!=='attack'||Math.abs(s.x-e.x)>=.51||s.y<=e.y-.25||s.y-height>=e.y+.25)return '';
 return s.vy>0&&previousY<=e.y-.15?'stomp':'hurt';
}
function draw(g,e,it,x,y,t,zoom){
 if(!it?.sheet||e.dead)return;
 const flying=e.kind==='bird',attack=e.state==='attack',alert=e.state==='warning';
 const frame=flying?Math.floor(e.elapsed*it.fps)%it.frames:attack?2:alert?1:0;
 g.save();g.translate(x,y);
 if(alert){
  const r=Math.max(9,t*.17),cy=-.82*t;
  g.fillStyle='#221937';g.beginPath();g.arc(0,cy,r+3,0,7);g.fill();
  g.strokeStyle='#ffe475';g.lineWidth=3;g.beginPath();g.arc(0,cy,r,-Math.PI/2,Math.PI*(1.5-2*e.timer/e.warning));g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1a6';g.font='900 '+(1.5*r)+'px system-ui';g.fillText('!',0,cy);
 }
 if(!flying&&attack){
  const u=e.timer/duration;
  // Ripples are pinned to the surface at the point the fish crosses it.
  if(e.reach>.41){
   const enter=Math.asin(.41/e.reach)/Math.PI;
   const at=u<.5?enter:1-enter,age=(u-at)*duration;
   if(age>=0&&age<.25){
    const cx=(arc(e,at,e.attackX).x-e.x)*t,cy=(e.baseY-.41-e.y)*t;
    g.save();g.globalAlpha=1-age*4;g.strokeStyle='#d2ffff';g.lineWidth=.035*t;
    g.beginPath();g.ellipse(cx,cy,(.25+age*1.8)*t,.07*t,0,0,Math.PI*2);g.stroke();
    g.fillStyle='#beffff';
    for(const d of [-1,1])for(const j of [1,2,3]){
     g.beginPath();g.arc(cx+d*(.1+j*age)*t,cy-(age*(j+1)-age*age*12)*t,.028*t,0,Math.PI*2);g.fill();
    }
    g.restore();
   }
  }
 }
 g.scale(e.dir*zoom,zoom);
 if(attack){
  g.rotate((flying?.5:-.92)*Math.cos(Math.PI*e.timer/duration));
  g.shadowColor='#ff572b';g.shadowBlur=t*.14;
 }
 if(e.state==='recover')g.globalAlpha=.65;
 g.drawImage(it.sheet,frame*it.fw,0,it.fw,it.fh,-it.anc[0],-it.anc[1],it.fw,it.fh);
 g.restore();
}
// Use a separate in-memory variant of 1-1. The campaign JSON stays unchanged.
function example(p){
 const targets=[{id:ids.bird,x:11.4,y:3.85,f:1,z:'frente',patrol:config('bird',{radius:1.85,depth:1.85,sense:3.5})},
  {id:ids.fish,x:6.6,y:water(p,6.6),f:0,z:'frente',patrol:config('fish',{depth:3.25,sense:3.1,radius:1.25})}];
 return {...p,nome:'Enseada · Fauna costeira',objetos:[...targets,...p.objetos],
  marcadores:[...p.marcadores,...targets.map(o=>({tipo:'inimigo',c:Math.floor(o.x),r:Math.floor(o.y)}))]};
}
function metadata(e){
 return {kind:e.kind,...config(e.kind,e),home:e.home,baseY:e.baseY,reach:e.reach,vertical:e.vertical,lo:e.lo,hi:e.hi,dir:e.dir,enabled:!e.dead};
}
const api={create,step,presets,config,kind,names,ids,water,clear,arc,contact,draw,example,metadata};
root.CaveBestiary=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

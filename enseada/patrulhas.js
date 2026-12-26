// Units are tiles and seconds. A patrol is relative to the sprite's anchor.
(function(root){
 'use strict';
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 function config(raw){
  const p=raw||{},read=(k,d,a,b)=>Number.isFinite(p[k])?clamp(p[k],a,b):d;
  return {mode:['patrol','guard','still'].includes(p.mode)?p.mode:'patrol',
   radius:read('radius',.87,.1,6),speed:read('speed',1.3,.25,4),pause:read('pause',0,0,2),sense:read('sense',3,.5,8),hearing:read('hearing',3.5,0,8)};
 }
 function route(o,floors){
  const p=config(o.patrol),x=o.x;
  const floor=floors.filter(b=>!b.moving&&b.r-b.l>=.8&&x>=b.l&&x<=b.r&&Math.abs(b.y+.09-o.y)<.45)
   .sort((a,b)=>Math.abs(a.y+.09-o.y)-Math.abs(b.y+.09-o.y))[0];
  const home=floor?clamp(x,floor.l+.4,floor.r-.4):x;
  const radius=p.mode==='still'?0:p.radius;
  const lo=floor?Math.max(floor.l+.4,home-radius):home;
  const hi=floor?Math.min(floor.r-.4,home+radius):home;
  return {...p,home,x:home,y:floor?.y??o.y-.09,lo,hi,floor,source:o,dir:o.f?-1:1,wait:0,alert:false,noiseTime:0,noiseX:home,dead:!floor};
 }
 function metadata(e){
  const {mode,radius,speed,pause,sense,hearing,home,lo,hi,y,dir,dead}=e;
  return {mode,radius,speed,pause,sense,hearing,home,lo,hi,y,dir,enabled:!dead};
 }
 function advance(e,s,dt){
  if(e.dead||e.mode==='still')return;
  if(e.noiseTime>0){
   e.noiseTime=Math.max(0,e.noiseTime-dt);e.alert=false;e.wait=0;
   const dx=e.noiseX-e.x;if(Math.abs(dx)>.001)e.dir=Math.sign(dx);
   e.x+=clamp(dx,-e.speed*dt,e.speed*dt);return;
  }
  if(e.mode==='guard'){
   const seen=Math.abs(s.x-e.home)<=e.sense&&Math.abs(s.y-e.y)<=1;
   if(seen&&!e.alert)e.wait=.3;
   e.alert=seen;
   if(!seen)e.wait=0;
   const target=seen?clamp(s.x,e.lo,e.hi):e.home;
   const dx=target-e.x;
   if(Math.abs(dx)>.001)e.dir=Math.sign(dx);
   if(e.wait>0){e.wait=Math.max(0,e.wait-dt);return}
   e.x+=clamp(dx,-e.speed*dt,e.speed*dt);
   return;
  }
  if(e.wait>0){e.wait=Math.max(0,e.wait-dt);return}
  if(e.hi<=e.lo)return;
  e.x+=e.dir*e.speed*dt;
  if(e.x>e.hi||e.x<e.lo){e.x=clamp(e.x,e.lo,e.hi);e.dir*=-1;e.wait=e.pause}
 }
 function distract(e,x,y){
  if(e.dead||e.kind||e.mode==='still'||!e.hearing||Math.hypot(x-e.x,y-e.y)>e.hearing)return false;
  e.noiseX=clamp(x,e.lo,e.hi);e.noiseTime=2.4;e.alert=false;e.wait=0;return true;
 }
 const api={config,route,advance,metadata,distract};
 root.CavePatrol=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

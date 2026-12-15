// Deterministic motion for coastal flying and aquatic enemies.
// Coordinates in tiles, positive Y down; time in seconds.
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const presets={bird:{radius:2,speed:1.6,sense:3,warning:.55,cooldown:1.5,depth:1.2},fish:{radius:1.5,speed:1.1,sense:2,warning:.65,cooldown:2,depth:1.5}};
function create(o){
 const kind=o.kind;if(!presets[kind])throw Error('Unknown enemy kind');
 if(!Number.isFinite(o.x)||!Number.isFinite(o.y))throw Error('Invalid anchor');
 const p=presets[kind],cfg={};
 for(const k of Object.keys(p))cfg[k]=Number.isFinite(o[k])?clamp(o[k],.1,8):p[k];
 return {...cfg,kind,home:o.x,baseY:o.y,x:o.x,y:o.y,dir:o.f?-1:1,state:'patrol',timer:0,elapsed:0,dead:false};
}
function step(e,s,dt){
 if(e.dead)return;
 dt=clamp(dt,0,.05);e.elapsed+=dt;
 const seen=Math.abs(s.x-e.x)<=e.sense&&Math.abs(s.y-e.baseY)<=2.5;
 if(e.state==='patrol'){
 e.x+=e.dir*e.speed*dt;
 if(Math.abs(e.x-e.home)>=e.radius){e.x=clamp(e.x,e.home-e.radius,e.home+e.radius);e.dir*=-1}
 e.y=e.baseY+(e.kind==='bird'? .12*Math.sin(e.elapsed*5):.08*Math.sin(e.elapsed*4));
 if(seen){e.state='warning';e.timer=e.warning;e.dir=s.x<e.x?-1:1}
 }else if(e.state==='warning'){
 e.timer-=dt;if(e.timer<=0){e.state='attack';e.timer=0;e.attackX=e.x}
 }else if(e.state==='attack'){
 e.timer+=dt;const u=clamp(e.timer/.9,0,1);
 e.x=clamp(e.attackX+e.dir*e.speed*u,e.home-e.radius,e.home+e.radius);
 e.y=e.baseY+(e.kind==='bird'?1:-1)*e.depth*Math.sin(Math.PI*u);
 if(u===1){e.state='recover';e.timer=e.cooldown;e.y=e.baseY}
 }else if(e.state==='recover'){
 e.timer-=dt;if(e.timer<=0)e.state='patrol';
 }
}
const api={create,step,presets};root.CaveBestiary=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

const assert=require('node:assert/strict');
const Play=require('../playtest.js'),J=require('../enseada/saltos.js');
const p=require('../campanha/mundo-1/1-1.json').fases[0];
const create=()=>Play.create(structuredClone(p)),tick=(r,n,keys={})=>{for(let i=0;i<n;i++)r.step(1/60,keys);};
const r=create();tick(r,60,{right:true});assert.ok(r.s.tools.has('stone'));assert.equal(r.s.shield,1);
tick(r,1,{throw:true,down:true});tick(r,29);assert.ok(r.s.broken.size>=1,'first crate can be hit with stones from safe ground');
assert.equal(r.boxes.length,6);assert.equal(r.coin.filter(o=>o.id==='cv_cristal').length,2);
assert.equal(r.enemies.length,2);assert.ok(r.enemies.every(e=>e.floor&&e.hi-e.lo>1));
assert.ok(r.place({id:'t6:37',x:40.5,y:6}));tick(r,1);assert.ok(r.s.checkpoint);
r.respawn();assert.equal(r.s.x,40.5);assert.equal(r.s.y,6);
const jumps=[
 [{id:'t5:12',x:21.2,y:5},{id:'t3:23',x:24.5},16,44],
 [{id:'t3:23',x:25.3,y:3},{id:'t3:27',x:28.5},0,44],
 [{id:'t5:47',x:51.3,y:5},{id:'t2:51',x:53},16,24],
 [{id:'t3:27',x:29,y:3},{id:'t6:23',x:30},0,20],
 [{id:'t2:51',x:54.2,y:2},{id:'t5:47',x:56.5},0,32]
];
for(const [from,to,delay,hold] of jumps){const a=J.trace(p,from,{delay,hold,dir:1});assert.equal(a.landing?.id,to.id);assert.ok(a.landing.margin>=.2,from.id+' -> '+to.id);assert.ok(!a.died);}
const surfaces=create().surfaces();
for(const [id,x,to,hold] of [['t6:23',30.3,'b0',52],['b0',34.9,'t6:37',44],['t5:47',57.5,'b1',52],['b1',62,'t6:64',40]]){
 const y=surfaces.find(f=>f.id===id).y,a=J.trace(p,{id,x,y},{delay:0,hold,dir:1});
 assert.equal(a.landing?.id,to);assert.ok(a.landing.margin>=.2);assert.ok(!a.died);
}
console.log('1-1: quatro saltos simples com barcos OK');
console.log('1-1: coleta de pedras/Nilo, arremesso, checkpoint, patrulhas e 5 saltos de exploração/retorno OK');

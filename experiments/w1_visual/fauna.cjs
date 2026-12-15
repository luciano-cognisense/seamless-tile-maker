'use strict';
const assert=require('node:assert/strict');
const B=require('../../enseada/bestiario.js');
const Play=require('../../playtest.js');
const Jumps=require('../../enseada/saltos.js');
const coast=require('../../enseada/travessia.json').fases[0];
const farol=require('../../enseada/farol.json').fases[0];
const before=JSON.stringify(coast);
const stage=JSON.parse(JSON.stringify(B.example(coast)));
const [bird,fish]=stage.objetos,dt=1/60;
assert.equal(JSON.stringify(coast),before);
assert.equal(Play.create(coast).enemies.length,3);
assert.equal(Play.create(farol).enemies.length,1);
assert.equal(Play.create(stage).enemies.length,5);
assert.equal(B.kind({id:'peixe'}),null);
assert.equal(B.create({...bird,y:6.25},stage).dead,true);
assert.equal(B.create({...fish,y:3},stage).dead,true);
assert.equal(B.water({...stage,camadas:{agua:[]}},4),null);
assert.equal(B.config('fish',{warning:-1}).warning,.15);
assert.equal(B.config('fish',{radius:Infinity}).radius,1.5);
assert.ok(Play.create(stage).place({id:'t6:0',x:1.5}));
for(const o of [bird,fish]){
 const e=B.create(o,stage);
 assert.ok(!e.dead);
 for(let i=0;i<500;i++){
  B.step(e,{x:90,y:2},dt);
  assert.ok(e.x>=e.lo&&e.x<=e.hi);
  assert.equal(e.state,'patrol');
 }
 const target={x:e.home,y:e.baseY};
 B.step(e,target,dt);assert.equal(e.state,'warning');
 assert.equal(B.contact(e,{x:e.x,y:e.y+.1,vy:0},e.y,.78),'');
 const warningAt=e.x;
 let ticks=0;
 while(e.state==='warning'&&ticks++<200)B.step(e,target,dt);
 assert.ok(Math.abs(ticks*dt-e.warning)<.02);
 assert.equal(e.state,'attack');
 let peak=0;
 for(let i=0;i<54;i++){
  B.step(e,target,dt);
  const sample=B.arc(e,(i+1)/54,warningAt,e.dir);
  assert.ok(Math.hypot(e.x-sample.x,e.y-sample.y)<1e-6);
  peak=Math.max(peak,(e.y-e.baseY)*(o===fish?-1:1));
  if(i===26){
   assert.equal(B.contact(e,{x:e.x,y:e.y+.1,vy:0},e.y,.78),'hurt');
   assert.equal(B.contact(e,{x:e.x,y:e.y-.2,vy:4},e.y-.26,.78),'stomp');
  }
 }
 assert.ok(Math.abs(peak-o.patrol.depth)<1e-6);
 assert.equal(e.state,'recover');
 for(let i=0;i<Math.floor(e.cooldown/dt)-1;i++)B.step(e,target,dt);
 assert.equal(e.state,'recover');
 B.step(e,target,.04);assert.equal(e.state,'patrol');
 for(const shield of [0,2]){
  const r=Play.create(stage);
  Object.assign(r.s,{x:o===bird?10.5:6.7,y:o===bird?6:6.95,ground:true,shield});
  for(let i=0;i<164;i++)r.step(dt,{});
  assert.equal(r.s.hits,1);
  assert.equal(r.s.deaths,shield?0:1);
  assert.equal(r.s.shield,shield?1:0);
 }
}
const start={id:'t6:0',x:3.6};
const trace=Jumps.trace(stage,start,{delay:20});
const replay=Jumps.playback(stage,start,trace);
const first=replay.seek(18).enemies.slice(0,2).map(e=>[e.x,e.y,e.state]);
replay.seek(0);
assert.deepEqual(replay.seek(18).enemies.slice(0,2).map(e=>[e.x,e.y,e.state]),first);
assert.equal(JSON.stringify(coast),before);
console.log('Fauna: patrol, placement, warnings, attack arcs, recovery, contact, Nilo and replay passed');

'use strict';
const assert=require('node:assert/strict');
const Play=require('../../playtest.js');
const J=require('../../enseada/saltos.js');
const stage=require('../../enseada/bestiario.js').example(require('../../enseada/travessia.json').fases[0]);
const original=JSON.stringify(stage);
const boat={id:'b1',x:7.9},pier={id:'t6:0',x:3.6};
const sample=(p,delay)=>Array.from({length:J.horizon+1},(_,n)=>J.trial(stage,p,{delay},n));
const simple=sample(boat,0),double=sample(boat,28);
assert.equal(simple.length,181);
const a=J.windows(simple,boat.id),b=J.windows(double,boat.id);
assert.deepEqual([a.count,a.best.start,a.best.end,a.mid],[78,0,77,38]);
assert.deepEqual([b.count,b.best.start,b.best.end,b.mid],[23,0,22,11]);
assert.equal(J.outcome(double[23],boat.id),'edge');
assert.equal(J.outcome(simple[78],boat.id),'enemy');
assert.equal(J.windows(simple,boat.id,'t5:13').count,0);
assert.equal(J.windows(double,boat.id,'t5:13').count,23);
assert.equal(J.windows(double,boat.id,'t6:9').mid,null);
assert.equal(J.windows([],boat.id).mid,null);
assert.equal(J.outcome({...double[0],second:null},boat.id),'miss');
assert.equal(J.outcome(simple[0],simple[0].landing.id),'miss');
// Adjacent successes on different platforms must not form one window.
const mix=J.windows([simple[0],double[1],double[2]],boat.id);
assert.deepEqual([mix.bands.length,mix.best.start,mix.best.end],[2,1,2]);
assert.notEqual(simple[0].path[0].y,simple[38].path[0].y);
const bird=J.trial(stage,pier,{delay:28},48);
assert.equal(bird.stage,'after');
assert.equal(bird.impact.kind,'Papagaio-do-mar');
assert.ok(bird.touch<bird.frames);
assert.equal(J.outcome(bird,pier.id),'enemy');
assert.equal(simple[78].stage,'flight');
assert.equal(simple[156].stage,'wait');
assert.equal(simple[156].frames,83);
assert.equal(simple[156].impact.kind,'Peixe saltador');
const slip=J.trial(stage,{...pier,x:2},{delay:28},0);
assert.equal(slip.failure,'slip');
assert.equal(J.outcome(slip,pier.id),'miss');
for(const [from,t] of [[boat,simple[38]],[boat,double[11]],[boat,simple[78]],[boat,simple[156]],[pier,bird],[{...pier,x:2},slip]]){
 const clip=J.playback(stage,from,t);
 assert.equal(clip.max,t.frames);
 if(t.touch){
  const r=clip.seek(t.touch);
  assert.equal(r.s.x,t.end.x);
  assert.equal(r.s.y,t.end.y);
  assert.ok(r.s.ground);
 }
 for(let pass=0;pass<2;pass++){
  const {s}=clip.seek(clip.max);
  assert.equal(s.deaths,Number(t.died));
  assert.equal(s.hits,t.hits);
  assert.equal(s.stomps,t.stomps);
  assert.ok(Math.abs(s.time-t.frames/60)<1e-8);
  if(t.impact)assert.deepEqual({x:s.x,y:s.y}, {x:t.impact.x,y:t.impact.y});
  clip.seek(0);
 }
}
// Outside the inspector normal play respawns immediately.
const live=Play.create(stage);
live.place(boat);
for(let n=0;n<83;n++)live.step(1/60,{});
assert.equal(live.s.deaths,1);
assert.notEqual(live.s.x,boat.x);
assert.equal(JSON.stringify(stage),original);
console.log('Launch windows: 362 trials, landing filters, moving start, wait, flight, recovery, replay and normal respawn passed.');

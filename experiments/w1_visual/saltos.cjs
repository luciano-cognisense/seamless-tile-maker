const {create}=require('../../playtest.js');
const {pick,trace,scan,target}=require('../../enseada/saltos.js');
const assert=require('node:assert/strict');
const coast=require('../../enseada/travessia.json').fases[0];
const tower=require('../../enseada/farol.json').fases[0];
const village=require('../../fase_demo_mundo3.json').fases[1];
const original=JSON.stringify([coast,tower,village]);
const close=(v,expected)=>assert(Math.abs(v-expected)<.005,v+' != '+expected);
const floors=create(coast).surfaces();
const exit=pick(floors,{x:3.6,y:6});
assert(!pick(floors,{x:3,y:1}));
assert.equal(exit.id,'t6:0');
const single=trace(coast,exit),twice=trace(coast,exit,{delay:28});
close(single.height,2.42);close(twice.height,4.09);
assert(single.landing.moving);assert(!twice.landing.moving);
close(single.landing.margin,.23);close(twice.landing.margin,.67);
assert.equal(trace(coast,{...exit,x:4.45}).reason,'Queda');
assert(trace(coast,{...exit,x:4.13}).landing.margin<0);
assert.equal(trace(coast,exit,{dir:-1}).landing.id,exit.id);
assert(!trace(village,pick(create(village).surfaces(),{x:1.5,y:9}),{delay:28}).second);
const zone=pick(create(tower).surfaces(),{x:17.6,y:19});
const a=trace(tower,zone,{hold:48}),b=trace(tower,zone,{hold:48,delay:28});
assert(a.landing.moving&&b.landing.moving&&a.landing.id===b.landing.id);
assert(b.end.y<a.end.y);close(a.end.y,18.23);
const goal=pick(floors,{x:10,y:6});
const match=target(scan(coast,exit,{},true),goal);
assert(match.delay>0);
assert.equal(trace(coast,exit,match).landing.id,goal.id);
assert.equal(target([],goal),undefined);
// Replay samples in the interactive engine, frame by frame, including a
// braking input, a running start and moving collisions. Camera is independent.
for(const [phase,sample,t] of [[coast,exit,single],[coast,exit,twice],[coast,exit,trace(coast,exit,{run:true,hold:44,delay:36})],[tower,zone,b]]){
 const r=create({...phase,camera:{zoom:1.3,x:.32,y:.6}});
 assert(r.place(sample));if(t.run)r.s.vx=r.runSpeed;
 for(let i=0;i<t.path.length-1;i++){
  r.step(1/60,{right:i<t.hold,jump:i+1!==t.delay});
  close(r.s.x,t.path[i+1].x);close(r.s.y,t.path[i+1].y);
 }
 assert(r.s.ground);
}
assert.equal(JSON.stringify([coast,tower,village]),original);
console.log('PASS: jump lab, reach, margin, steering, lifts, boats, single-only level, replay and isolation');

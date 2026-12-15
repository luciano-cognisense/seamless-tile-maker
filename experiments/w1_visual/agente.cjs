'use strict';
const assert=require('node:assert/strict');
const Play=require('../../playtest.js');
const Route=require('../../enseada/percurso.js');
const Agent=require('../../enseada/agente.js');
const coast=require('../../enseada/travessia.json').fases[0];
const fauna=require('../../enseada/bestiario.js').example(coast);
const tower=require('../../enseada/farol.json').fases[0];
function run(it){
 let state;
 do{state=it.next()}while(!state.done);
 return state.value;
}
// Real input playback: ordinary live step, no place(), checkpoint loading,
// invincibility, coordinate writes, or replay-only freezing of fatal frames.
function verify(phase,a){
 const r=Play.create(phase),s=r.s;
 assert.equal(s.shield,0);
 assert.equal(s.time,0);
 assert.ok(a.won);
 for(let i=0;i<a.tape.length;i++){
  const k=a.tape[i];
  assert.ok([0,1,2,4,5,6].includes(k));
  assert.ok(!s.won);
  r.step(1/60,{left:!!(k&1),right:!!(k&2),jump:!!(k&4)});
  assert.equal(s.deaths,0);
  if(a.clean)assert.equal(s.hits,0);
 }
 assert.equal(s.won,true);
 assert.equal(s.hits,a.hits);
 assert.equal(s.stomps,a.stomps);
 assert.equal(s.x,a.x);
 assert.equal(s.y,a.y);
 assert.ok(Math.abs(s.time-a.tape.length/60)<1e-8);
 assert.equal(a.events.at(-1).label,'Chegada');
 assert.equal(a.events.at(-1).frame,a.tape.length);
 const clip=Agent.playback(phase,a);
 clip.seek(clip.max);
 const finalCamera={...clip.view};
 for(const e of a.events.slice().reverse()){
  const frame=clip.seek(e.frame).s;
  assert.deepEqual([frame.x,frame.y],[e.x,e.y]);
  if(e.type==='hit')assert.ok(frame.hurt);
  if(e.type==='lift')assert.ok(frame.onLift);
 }
 assert.equal(clip.seek(-1).s.time,0);
 assert.equal(clip.seek(clip.max+1).s.won,true);
 assert.deepEqual(clip.view,finalCamera);
}
for(const stage of [coast,fauna,tower]){
 const original=JSON.stringify(stage),map=run(Route.analyze(stage));
 const free=run(Agent.solve(stage,map)),clean=run(Agent.solve(stage,map,{clean:true}));
 for(const a of [free,clean]){
  verify(JSON.parse(original),JSON.parse(JSON.stringify(a)));
  assert.ok(a.checkpoint);
  assert.ok(a.doubles>0&&a.jumps>=a.doubles);
  if(stage===tower)assert.equal(a.events.filter(e=>e.type==='lift').length,2);
  assert.ok(a.attempts<=420);
 }
 assert.ok(free.hits>0);
 const strict=Agent.review(stage,free.tape,true);
 assert.equal(strict.won,false);
 assert.equal(strict.hits,1);
 assert.equal(strict.tape.length,free.events.find(e=>e.type==='hit').frame);
 assert.equal(run(Agent.solve(stage,map,{limit:1})).won,false);
 assert.equal(Agent.review(stage,clean.tape.slice(0,-1),true).won,false);
 assert.equal(JSON.stringify(stage),original);
 console.log(stage.nome,'frames',free.tape.length,clean.tape.length,'hits',free.hits,clean.hits);
}
function flat(row,start,end){
 const blank=Array(10).fill('.'.repeat(row.length));
 return {cols:row.length,rows:10,objetos:[],camadas:{frente:blank.map((v,i)=>i===6?row:v),agua:blank,fundo:blank},
  marcadores:[{tipo:'inicio',c:start,r:5},{tipo:'fim',c:end,r:5}]};
}
for(const p of [flat('============',1,10),flat('=====...=====',10,2)]){
 const map=run(Route.analyze(p));
 verify(p,run(Agent.solve(p,map)));
}
const broken=flat('=====..................=====',1,26);
const missing=run(Agent.solve(broken,run(Route.analyze(broken))));
assert.equal(missing.won,false);
assert.equal(missing.deaths,1);
assert.equal(missing.reason,'Queda');
assert.equal(Agent.playback(broken,missing).seek(missing.tape.length).s.deaths,1);
assert.throws(()=>run(Agent.solve(broken,{error:'Sem início'})),/Sem início/);
console.log('Continuous playtest, branching, replay, damage, export round trip, gaps and flags passed.');

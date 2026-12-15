'use strict';
const assert=require('node:assert/strict');
const Route=require('../../enseada/percurso.js');
const J=require('../../enseada/saltos.js');
const coast=require('../../enseada/travessia.json').fases[0];
const fauna=require('../../enseada/bestiario.js').example(coast);
const tower=require('../../enseada/farol.json').fases[0];
const cave=require('../../enseada/travessia-gruta-prototipo.json').fases[0];
function run(phase){
 const initial=JSON.stringify(phase),it=Route.analyze(phase);
 let trials=0,progress=0,step;
 for(step=it.next();!step.done;step=it.next()){
  assert.equal(step.value.trials,++trials);
  assert.ok(step.value.progress>=progress);
  progress=step.value.progress;
 }
 const map=step.value;
 assert.equal(map.trials,trials);
 assert.equal(JSON.stringify(phase),initial);
 let floor=map.start;
 for(const e of map.edges){
  assert.equal(e.b,floor);
  floor=e.to;
  if(e.grade==='gap'){assert.ok(!e.a);continue}
  assert.equal(e.total,13);
  assert.equal(e.a.landing.id,e.to.id);
  assert.ok(['safe','edge'].includes(J.outcome(e.a,e.from.id,e.to.id)));
  const clip=J.playback(phase,e.from,e.a);
  const s=clip.seek(clip.end).s;
  assert.deepEqual([s.x,s.y],[e.a.end.x,e.a.end.y]);
  assert.equal(clip.seek(clip.max).s.hits,0);
 }
 if(!map.error)assert.equal(floor,map.end);
 return map;
}
const bay=run(fauna),farol=run(tower);
assert.deepEqual(bay.edges.filter(e=>e.grade==='hard').map(e=>[e.good,e.threats]),[[2,['Peixe saltador']],[3,['Siri']]]);
assert.deepEqual(farol.edges.filter(e=>e.to.lift).map(e=>e.good),[2,2]);
assert.ok(farol.edges.some(e=>e.a?.hold===0&&e.to.y<e.b.y));
assert.ok(farol.edges.some(e=>e.b.lift&&e.a.wait>0));
assert.ok([...bay.edges,...farol.edges].every(e=>e.grade!=='gap'));
assert.ok(Route.layout(cave).floors.every(f=>f.l<coast.cols));
for(const [i,expected] of [[1,23],[8,34]]){
 const e=bay.edges[i];
 const samples=Array.from({length:181},(_,n)=>J.trial(fauna,e.from,e.a,n));
 assert.equal(J.windows(samples,e.from.id,e.to.id).count,expected);
}
const synthetic=(row,start,finish)=>{
 const blank='.'.repeat(row.length),empty=Array(10).fill(blank);
 return {cols:row.length,rows:10,travessia:false,objetos:[],marcadores:[{tipo:'inicio',c:start,r:5},{tipo:'fim',c:finish,r:5}],
  camadas:{agua:empty,fundo:empty,frente:empty.map((v,i)=>i===6?row:v)}};
};
const broken=run(synthetic('=====...=====..............=====...=====',1,38));
assert.deepEqual(broken.edges.map(e=>e.grade),['open','gap','open']);
const reverse=run(synthetic('=====...=====',10,2));
assert.equal(reverse.edges[0].a.dir,-1);
assert.equal(run(synthetic('========',1,6)).edges.length,0);
assert.ok(run(synthetic('........',1,6)).error);
assert.ok(run({...fauna,marcadores:[]}).error);
console.log('Route map passed: independent landings, timing handoff, lifts, tower, seam, reverse direction, gaps and missing markers.');

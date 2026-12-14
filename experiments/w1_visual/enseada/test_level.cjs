const assert = require('node:assert/strict');
const {create,record}=require('../../../playtest.js');
const p=require('../../../enseada/travessia.json').fases[0];
// Replay directional, jump and attack inputs, never teleport the player.
function run(path,crystals){
 const r=create(p),s=r.s;let hold=0;
 for(let tick=0;tick<1800&&!s.won&&!s.deaths;tick++){
  if(s.ground&&path.length&&s.x>=(path[0][0]??path[0]))hold=path.shift()[1]||30;
  r.step(1/60,{action:tick%13===0,right:true,jump:hold-->0});
 }
 assert(s.won&&s.checkpoint&&s.ground);assert.equal(s.deaths,0);
 assert.equal([...s.coins].filter(o=>o.id==='cv_cristal').length,crystals);
 assert.equal(r.boxes.length,8);
 const result=record(r);
 assert.equal(result.best,crystals>=2?8:7);
 assert.equal(result.diamond,crystals>=2);
 assert.equal(result.complete,crystals===3);
 assert(record(r,{...result,best:8,crystals:r.coin.filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y)}).complete);
 console.log('PASS: caixas',result.best,'diamante',result.diamond,'100%',result.complete);
 r.respawn();assert.equal(s.x,45.5);
 console.log('PASS: chegada,',crystals,'cristal(is) e checkpoint');
}
run([3.6,8.03,11.82,[16.2,3],[19.5,9],[23.3,5],[27.4,4],32.4,37.09,42.1,50.48,57.71,62.12,[65.54,4],69,73.6,78.1,82.84,89.64],1);
run([3.6,8.03,11.82,16.5,22.1,26.18,32.6,37.08,42.1,50.48,57.71,62.12,65.54,68.86,73.6,78.1,82.84,89.64],3);
// A short hop misses a crystal without losing the box reward.
run([3.6,8.03,11.82,16.5,[22.1,1],26.18,32.6,37.08,42.1,50.48,57.71,62.12,65.54,68.86,73.6,78.1,82.84,89.64],2);
const r=create(p);
for(let i=0;i<150&&!r.s.deaths;i++)r.step(1/60,{right:true});
assert.equal(r.s.deaths,1);assert.equal(r.s.x,1.5);
// The first animation timestamp can predate setup after heavy image decoding.
const initial=create(p);
initial.step(-.12,{});
for(let i=0;i<100;i++)initial.step(1/60,{});
assert.equal(initial.s.deaths,0);
assert.equal(initial.s.x,1.5);
assert.equal(initial.s.y,6);
const tide=require('../../../enseada/tide.js');
const boats=p.objetos.filter(o=>tide.ship(o.id));
assert.equal(boats.length,5);
for(const o of boats){
 const sim=create(p),pos=sim.s;
 pos.x=o.x;pos.y=6.1;
 let low=9,high=0;
 for(let i=0;i<480;i++){
  sim.step(1/60,{});
  if(i<40)continue;
  const surface=o.y+o.hit.y-o.hit.h/2+tide.bob(o.x,pos.time);
  assert.equal(pos.deaths,0);assert(pos.ground);
  assert(Math.abs(pos.y-surface)<1e-6);
  low=Math.min(low,pos.y);high=Math.max(high,pos.y)
 }
 assert(high-low>.11);
 sim.step(1/60,{jump:true});assert(pos.vy<0&&!pos.ground);
}
console.log('PASS: cinco conveses móveis, contato contínuo e salto');

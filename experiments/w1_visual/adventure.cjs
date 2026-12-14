const assert = require('node:assert/strict');
const {create,camera,controls} = require('../../playtest.js');
const coast = require('../../enseada/travessia.json').fases[0];
const tower = require('../../enseada/farol.json').fases[0];
function fixture(level,x,y,inventory=0){
 const r=create(level,inventory);
 Object.assign(r.s,{x,y});
 r.step(1/60,{});
 assert(r.s.ground);
 return r;
}
function leap(r,count){
 const from=r.s.y;let top=from;
 const views=[.9,1,1.3].map(z=>camera(r,z,null,0));
 for(let tick=0;tick<115;tick++){
  const jump=tick<28||count>1&&tick>28&&(tick<51||count===3&&tick>51);
  r.step(1/60,{jump});top=Math.min(top,r.s.y);
  for(let i=0;i<views.length;i++){
   const v=views[i]=camera(r,views[i].z,views[i],1/60);
   assert(r.s.y-v.y>1.46,'top clipped');
   assert(r.s.y-v.y<9/v.z,'floor clipped');
   assert(v.x>=0&&v.x+16/v.z<=r.W+.0001);
  }
 }
 assert(r.s.ground);
 return from-top;
}
for(const [level,x,y] of [[coast,25,3],[tower,66,4],[tower,41.38,14]]){
 const h=[1,2,3].map(n=>leap(fixture(level,x,y),n));
 assert(h[1]>4&&h[0]<2.5&&h[2]<=h[1]+.0001);
 console.log('Jump heights, single / double / extra press',h.map(a=>a.toFixed(2)));
}
let r=fixture(tower,41.38,14);
leap(r,1);assert.equal(r.s.inventory,0);
leap(r,2);assert.equal(r.s.inventory,1);
const act=r=>{r.step(1/60,{action:true});r.step(1/60,{})};
let locked=fixture(coast,74,6);act(locked);
assert.equal(locked.s.inventory,0);
let town=fixture(coast,46.95,6,r.s.inventory);act(town);
assert.equal(town.s.inventory,2);
let rock=fixture(coast,74,6,town.s.inventory);act(rock);
assert.equal(rock.s.inventory,3);assert(rock.s.reward);
let old=fixture(coast,74,6,3);assert([...old.s.used].some(o=>o.id==='cv_geode'));
const shield=fixture(coast,2.45,6);
assert.equal(shield.s.shield,1);
const crab=shield.enemies[0];
Object.assign(shield.s,{x:crab.x,y:crab.y});
shield.step(1/60,{});assert.equal(shield.s.shield,0);assert.equal(shield.s.deaths,0);
for(let i=0;i<100;i++)shield.step(1/60,{});
assert.equal(shield.s.deaths,1);
let water=fixture(coast,2.45,6);
Object.assign(water.s,{x:5.5,y:7.9});water.step(1/60,{});assert.equal(water.s.deaths,1);
console.log('PASS: camera, extra jump, ore, crafting, pearl, shield, water');

// Press and release between paints. The second jump must survive a fast re-press.
const pad=controls(),tap=fixture(coast,2.34,6);
pad.set('action',true);pad.set('action',false);
tap.step(1/60,pad.read());
assert.equal(tap.s.broken.size,1);
pad.set('jump',true);
for(let i=0;i<25;i++){pad.set('jump',true);tap.step(1/60,pad.read())}
assert.equal(tap.s.air,true);
pad.set('jump',false);pad.set('jump',true);pad.set('jump',false);
for(let i=0;i<2;i++)tap.step(1/60,pad.read());
assert(tap.s.boost>0&&!tap.s.air);
console.log('PASS: quick taps and held keys');

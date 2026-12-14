const assert=require('node:assert/strict');
const P=require('../../playtest.js'),skin=require('../../playassets/protagonista.js');
const {trace,playback,pick}=require('../../enseada/saltos.js');
const coast=require('../../enseada/travessia.json').fases[0],tower=require('../../enseada/farol.json').fases[0];
const r=P.create(coast),s=r.s,pose=()=>P.motionPose(s,skin);
for(let i=0;i<10;i++)r.step(1/60,{});
const floor=s.y;
let landed=false;
for(let i=0;i<115;i++){
 r.step(1/60,{jump:i<27||i>=28&&i<52});
 if(!i)assert(s.y<floor&&s.vy<0&&pose().sy<1);
 if(i===38){
  assert(Math.abs(pose().angle-Math.PI)<.2);
  assert.equal(P.motionPose({...s,face:-1},skin).face,1);
  assert.equal(P.motionPose({...s,hurt:.12},skin).frame,skin.hurt);
 }
 if(s.land&&!landed){
  assert(s.heavy&&s.dust&&pose().frame===skin.land);
  landed=true;
 }
}
assert(landed&&s.ground&&!s.land&&!s.launch&&!s.boost&&pose().angle===0);
assert.deepEqual(pose().pivot,skin.feet);
assert.equal(P.motionPose({...s,land:.12,heavy:false},skin).frame,skin.idle);
for(const [phase,x,y,settings] of [[coast,3.6,6,{}],[coast,3.6,6,{delay:28}],[coast,4.45,6,{}],[coast,3.6,6,{dir:-1,run:true}],[tower,17.6,19,{hold:48,delay:28}]]){
 const from=pick(P.create(phase).surfaces(),{x,y});
 const a=trace(phase,from,settings),clip=playback(phase,from,a);
 for(const i of [0,clip.end,2,Math.floor(clip.end/2),0,...a.path.keys()]){
  const {s}=clip.seek(i);
  assert.deepEqual({x:s.x,y:s.y},a.path[i]);
  assert.equal(s.deaths,0);
 }
 clip.seek(clip.max);
 assert.equal(clip.runtime.s.deaths,0);
 assert.equal(clip.seek(0).s.time,0);
}
console.log('PASS: motion, turn, contact, priority, backwards seek, moving surfaces and misses');

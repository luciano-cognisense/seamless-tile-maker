// Exercise per-level framing independently of the editor viewport.
const assert=require('node:assert/strict');
const {profile,points}=require('../../enseada/camera.js');
const {create,camera,stepCamera}=require('../../playtest.js');
const coast=require('../../enseada/travessia.json').fases[0];
const tower=require('../../enseada/farol.json').fases[0];
const close=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' ≠ '+y);
for(const level of [coast,tower]){
 const old=create({...level,camera:undefined});
 assert.deepEqual(old.framing,level.camera);
 const samples=points(level);
 assert(samples.length>=8);
 for(const section of level.setores){
  const p=samples.find(item=>item.name===section.nome);
  assert(Math.abs(p.x-section.x)<4,section.nome+' outside preview');
 }
 for(const p of samples)for(const z of [.9,1,1.17,1.3]){
  const r=create({...level,zonasCamera:[],camera:{...level.camera,zoom:z}});
  Object.assign(r.s,{x:p.x,y:p.y,ground:true});
  const a=camera(r,undefined,null,0);
  close(a.z,z);
  assert(p.x>a.x&&p.x<a.x+16/z&&p.y-a.y>=1.46&&p.y-a.y<9/z);
  camera(r,1,null,0);
  close(r.framing.zoom,z);
 }
}
const m={zoom:1.17,x:.32,y:.54,vertical:'pousos'};
const sim=create({...tower,camera:m});
Object.assign(sim.s,{ground:true,x:26,y:14});
const shot=camera(sim,undefined,null,0);
close((sim.s.x-shot.x)*shot.z/16,m.x);close((sim.s.y-shot.y)*shot.z/9,m.y);
sim.framing.vertical='horizonte';
close(camera(sim,null,null,0).y,14-2.26);
assert.deepEqual(profile({zoom:8,x:-1,y:NaN,vertical:'invalid'}),{zoom:1.3,x:.25,y:.61,vertical:'pousos'});
assert.equal(create(tower).framing.zoom,1);
console.log('PASS: per-phase framing, legacy defaults, zoom limits and camera anchors');

const {zones,active}=require('../../enseada/camera.js');
const r=create(coast);
Object.assign(r.s,{ground:true,x:43.99,y:6});
let v=stepCamera(r,null,0);
close(v.z,1);
r.s.x=44;
v=stepCamera(r,v,1/60);
assert(v.z>1&&v.z<1.03);
for(let i=0;i<80;i++)v=stepCamera(r,v,1/60);
close(v.z,1.12);
close(stepCamera(r,null,0,.9).z,.9);
r.s.x=53;
v=stepCamera(r,v,1/60);
assert(v.z<1.12&&v.z>1.09);
for(let i=0;i<80;i++)v=stepCamera(r,v,1/60);
close(v.z,1);
const fixed=create(tower);
Object.assign(fixed.s,{x:65,y:4,ground:true});
const shotA=stepCamera(fixed,null,0);
Object.assign(fixed.s,{x:68,y:6});
const shotB=stepCamera(fixed,null,0);
close(shotA.x,shotB.x);close(shotA.y,shotB.y);close(shotA.z,1.08);
fixed.s.y=7.5;close(stepCamera(fixed,null,0).z,1);
const nested=zones([{x:0,y:2,w:9,h:9},{x:2,y:3,w:2,h:2},{w:-1,h:0}],8,10,-1);
assert.equal(nested.length,2);
assert.equal(nested[0].w,8);assert.equal(nested[1].y,2);
assert.equal(active(nested,{x:2,y:2}),nested[1]);
assert.equal(active(nested,{x:4,y:2}),nested[0]);
console.log('PASS: smooth entry/exit, manual zoom, fixed framing, resize and overlaps');

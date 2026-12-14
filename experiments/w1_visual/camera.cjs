// Exercise per-level framing independently of the editor viewport.
const assert=require('node:assert/strict');
const {profile,points}=require('../../enseada/camera.js');
const {create,camera}=require('../../playtest.js');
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
  const r=create({...level,camera:{...level.camera,zoom:z}});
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

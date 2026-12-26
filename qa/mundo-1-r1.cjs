const assert=require('node:assert/strict'),P=require('../playtest.js'),Catalogue=require('../campanha/mundo-1/catalogo.js');
const phase=id=>structuredClone(require('../campanha/mundo-1/'+id+'.json').fases[0]),tick=(r,n,keys={})=>{for(let i=0;i<n;i++)r.step(1/60,keys);};
assert.equal(Catalogue.stages.length,9);assert.equal(Catalogue.next('1-1').id,'1-2');assert.equal(Catalogue.next('1-2').id,'1-3');assert.equal(Catalogue.next('1-3').id,'1-4');assert.equal(Catalogue.next('1-4').id,'1-5');assert.equal(Catalogue.next('1-5'),null);assert.equal(Catalogue.find('1-6'),null);
{
 const p=phase('1-1'),art=p.objetos.filter(o=>o.artPass==='m1-1-r1');
 assert.equal(art.length,33);assert.ok(art.every(o=>!o.hit&&o.id.startsWith('enseada_')&&o.id!=='enseada_siri'));
 const clean={...p,objetos:p.objetos.filter(o=>!o.artPass)};assert.deepEqual(P.create(p).surfaces(),P.create(clean).surfaces());
}
{
 const r=P.create(phase('1-2'));tick(r,10);assert.ok(r.s.tools.has('stone'));assert.equal(r.tools.targets.length,1);assert.ok(!r.s.used.has(r.tools.locks[0]));
 Object.assign(r.s,{x:26,y:17,ground:true,vx:0,vy:0,face:1,invulnerable:10});
 tick(r,1,{throw:true});tick(r,35);assert.ok(r.s.used.has(r.tools.locks[0]));
 const e=r.elevators[0],b=r.surfaces().find(b=>b.lift===e);assert.ok(r.place({id:b.id,x:e.x,y:b.y}));const y=r.s.y;tick(r,90);assert.ok(r.s.y<y-1);
 assert.ok(r.elevators.find(x=>x.moveAxis==='x'&&x.enabled&&x.x>x.x0));
}
{
 const r=P.create(phase('1-3'));tick(r,60,{right:true});assert.ok(r.s.tools.has('stone'));
 const shoot=()=>{tick(r,1,{throw:true,down:true});tick(r,35);};
 const [a,b]=r.tools.fragile;assert.ok(r.place({id:'t6:0',x:9.65,y:6}));shoot();assert.ok(r.s.used.has(a));
 assert.ok(r.place({id:'t3:18',x:19.15,y:3}));shoot();assert.equal(r.tools.damage.get(b),1);assert.ok(!r.s.used.has(b));shoot();assert.ok(r.s.used.has(b));
 const guard=r.enemies.find(e=>e.mode==='guard');assert.ok(r.place({id:'t6:29',x:31.8,y:6}));r.s.face=1;r.s.invulnerable=10;tick(r,30);tick(r,1,{throw:true,down:true});tick(r,20);assert.ok(guard.noiseTime>0&&!guard.dead);
 assert.ok(r.place({id:'t6:45',x:46.5,y:6}));tick(r,1);assert.ok(r.s.checkpoint);
}
console.log('R1: arte não altera colisão; catálogo; sinal e elevadores 1-2; barreiras, distração e checkpoint 1-3 OK');

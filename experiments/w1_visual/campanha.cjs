const assert=require('node:assert/strict');
const Play=require('../../playtest.js');
function setup(name){
 const phase=structuredClone(require('../../enseada/'+name+'.json').fases[0]),r=Play.create(phase),s=r.s;
 const tick=(n,k={})=>{for(let i=0;i<n;i++)r.step(1/60,k)};
 const shoot=(x,y,face=1)=>{Object.assign(s,{x,y,ground:true,vx:0,vy:0,face,invulnerable:10});tick(1,{throw:true});tick(35)};
 const active=ch=>r.tools.active.has(r.tools.targets.find(t=>t.channel===ch));
 tick(10);assert.ok(s.tools.has('stone'),'stone near spawn');
 return {r,s,tick,shoot,active};
}
for(const name of ['travessia','travessia-gruta-prototipo']){
 const {r,s,tick,shoot,active}=setup(name),wall=r.tools.fragile[0],boat=r.elevators.find(e=>e.moving&&e.moveAxis==='x'),lift=r.elevators.find(e=>e.moving&&e.moveAxis==='y');
 assert.ok(!boat.enabled&&!lift.enabled);
 shoot(20.2,4);assert.equal(r.tools.damage.get(wall),1);shoot(20.2,4);assert.ok(s.used.has(wall));assert.equal(s.broken.size,0);
 shoot(30,6);assert.ok(active('regata')&&boat.enabled);
 shoot(65.5,5,-1);assert.ok(active('vento-sul')&&!lift.enabled);
 shoot(67,r.surfaces().find(b=>b.id==='b4').y);assert.ok(active('vento-norte')&&lift.enabled);
 const floor=r.surfaces().find(b=>b.lift===lift);assert.ok(r.place({id:floor.id,x:lift.x,y:floor.y}));
 const y=s.y;tick(90);assert.ok(s.y<y-.4,'vertical moving platform carries player');
 tick(600);assert.ok(!lift.enabled&&boat.enabled);assert.ok(!active('vento-norte'));
}
{
 const {r,s,tick,shoot,active}=setup('farol'),gate=r.tools.locks[0],boat=r.elevators.find(e=>e.moving);
 shoot(26,17);assert.ok(active('gruta-A')&&!s.used.has(gate));
 shoot(27.2,17);assert.ok(active('gruta-B')&&s.used.has(gate));
 shoot(27.2,17);assert.ok(!active('gruta-B')&&!s.used.has(gate));
 shoot(30,18);assert.ok(active('gruta-C')&&s.used.has(gate));
 tick(400);assert.ok(!s.used.has(gate));
 shoot(60.4,12);assert.ok(active('cais-direita')&&boat.enabled);
 tick(500);assert.ok(!boat.enabled);
 shoot(53.1,11);assert.ok(active('cais-esquerda')&&boat.enabled);
}
console.log('Campanha: coleta inicial; barreira; regata; plataforma E e transporte; grade 2 de 3 e plataforma OU; temporização OK nos mapas reais');

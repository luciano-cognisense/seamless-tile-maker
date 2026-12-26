const assert=require('node:assert/strict'),P=require('../playtest.js'),C=require('../campanha/mundo-1/catalogo.js');
const phase=id=>structuredClone(require('../campanha/mundo-1/'+id+'.json').fases[0]);
const tick=(r,n,k={})=>{for(let i=0;i<n;i++)r.step(1/60,k)};
const place=(r,x,y)=>{const b=r.surfaces().find(b=>b.y===y&&x>=b.l&&x<b.r);assert.ok(b&&r.place({id:b.id,x,y}));};
assert.ok(C.stages.filter(s=>s.revision).length>=5);assert.equal(C.next('1-3').id,'1-4');assert.equal(C.next('1-4').id,'1-5');assert.equal(C.next('1-5').id,'1-6');
{
 const r=P.create(phase('1-4')),j=r.tools.hazards[0];tick(r,10);assert.equal(r.tools.hazardStatus(j).state,'safe');
 tick(r,230);assert.equal(r.tools.hazardStatus(j).state,'warning');tick(r,70);assert.equal(r.tools.hazardStatus(j).state,'active');
 place(r,10.4,6);tick(r,1);assert.equal(r.s.lastHit.kind,'Jato de maré');assert.equal(r.s.deaths,1);
 const b=r.surfaces().find(b=>b.lift);assert.ok(r.place({id:b.id,x:b.lift.x,y:b.y}));const x=r.s.x;tick(r,90);assert.ok(Math.abs(r.s.x-x)>.5);
 place(r,39.5,5);tick(r,1);assert.ok(r.s.checkpoint);
}
{
 const r=P.create(phase('1-5')),s=r.s;assert.equal(r.caveError,'');
 place(r,46.2,7);tick(r,1,{action:true});assert.equal(s.inventory,0);assert.ok(s.x<r.gruta.seam);
 place(r,7,6);tick(r,2);assert.equal(s.inventory,1);assert.match(s.message,/próxima galeria/);
 place(r,18.5,7);tick(r,1,{action:true});assert.equal(s.inventory,2);tick(r,1);
 place(r,30,8);tick(r,1);assert.ok(s.used.has(r.tools.locks[0]));
 place(r,36,8);tick(r,370);assert.ok(!s.used.has(r.tools.locks[0]));
 place(r,46.3,7);tick(r,1,{action:true});assert.equal(s.inventory,3);tick(r,1);
 place(r,47.5,7);tick(r,1,{action:true});assert.ok(s.x>=r.gruta.seam);tick(r,2);
 assert.ok(s.discoveries.has('enseada:gruta'));
 place(r,69,4);tick(r,2);assert.ok([...s.coins].some(o=>o.id==='cv_cristal'&&o.x===69));
 place(r,73.5,8);tick(r,1,{action:true});assert.ok(s.x<r.gruta.seam);assert.equal(s.x,r.gruta.retorno.x);
}
console.log('R2: catálogo, ciclo de jato e dano, balsa, checkpoint; missão local, placa, mineração, entrada, cristal e retorno OK');

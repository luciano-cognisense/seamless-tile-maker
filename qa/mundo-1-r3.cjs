const assert=require('node:assert/strict'),P=require('../playtest.js'),C=require('../campanha/mundo-1/catalogo.js');
const phase=id=>structuredClone(require('../campanha/mundo-1/'+id+'.json').fases[0]);
const tick=(r,n,k={})=>{for(let i=0;i<n;i++)r.step(1/60,k)};
const place=(r,x,y,dir=1)=>{const b=r.surfaces().find(b=>b.y===y&&x>=b.l&&x<b.r);assert.ok(b&&r.place({id:b.id,x,y,dir}));};
const shoot=(r,ch,y,dir=1)=>{const t=r.tools.targets.find(o=>o.channel===ch);assert.ok(t);place(r,t.x-dir*1.12,y,dir);tick(r,1,{throw:true,down:true});tick(r,25);};
const active=(r,ch)=>r.tools.active.has(r.tools.targets.find(t=>t.channel===ch));
assert.equal(C.next('1-5').id,'1-6');assert.equal(C.next('1-6').id,'1-7');assert.equal(C.next('1-7').id,'1-8');assert.ok(C.stages.filter(s=>s.revision).length>=7);
{
 const r=P.create(phase('1-6')),s=r.s;place(r,4.2,6);tick(r,2);assert.ok(s.tools.has('stone'));
 shoot(r,'comporta',6);assert.ok(active(r,'comporta')&&s.used.has(r.tools.locks[0]));
 tick(r,250);assert.ok(!active(r,'comporta')&&!s.used.has(r.tools.locks[0]));
 shoot(r,'balsa',5);const ferry=r.elevators[0];assert.ok(ferry.enabled);
 const b=r.surfaces().find(b=>b.lift===ferry);assert.ok(r.place({id:b.id,x:ferry.x,y:b.y}));const x=s.x;tick(r,80);assert.ok(s.x>x+.5);
 shoot(r,'balsa',5);assert.ok(!ferry.enabled);const frozen=ferry.x;tick(r,80);assert.equal(ferry.x,frozen);
 place(r,39.5,5);tick(r,1);assert.ok(s.checkpoint);
 shoot(r,'valvula',6);assert.equal(r.tools.hazardStatus(r.tools.hazards[0]).state,'disabled');
 tick(r,320);assert.notEqual(r.tools.hazardStatus(r.tools.hazards[0]).state,'disabled');
 shoot(r,'guincho',5);assert.ok(r.elevators[1].enabled);
}
{
 const r=P.create(phase('1-7')),s=r.s;place(r,5.1,16);tick(r,2);assert.ok(s.tools.has('stone'));
 const [and,count]=r.tools.locks,platform=r.elevators[0];
 shoot(r,'sul',16);assert.ok(active(r,'sul')&&!s.used.has(and));
 place(r,10.8,16);tick(r,2);assert.ok(s.used.has(and));place(r,15,16);tick(r,490);assert.ok(!s.used.has(and));
 shoot(r,'poente',14);assert.ok(platform.enabled);shoot(r,'poente',14);assert.ok(!platform.enabled);
 shoot(r,'nascente',12, -1);assert.ok(platform.enabled);shoot(r,'nascente',12,-1);assert.ok(!platform.enabled);
 shoot(r,'brisa',10);assert.ok(!s.used.has(count));shoot(r,'vento',10);assert.ok(s.used.has(count));
 shoot(r,'vento',10);assert.ok(!s.used.has(count));shoot(r,'rajada',10);assert.ok(s.used.has(count));tick(r,450);assert.ok(!s.used.has(count));
 place(r,38.5,12);tick(r,1);assert.ok(s.checkpoint);
}
console.log('R3: sinais reais por pedras, temporização, balsa transporta e congela, jato, guincho; E, OU de ambas as margens, 2 de 3 e expiração OK');

const assert=require('node:assert/strict'),Play=require('../../playtest.js'),Tools=require('../../enseada/ferramentas.js');
const fixture=require('../../enseada/desafio-ambiente.json').fases[0];
function setup(){const r=Play.create(structuredClone(fixture)),s=r.s,tick=(n,k={})=>{for(let i=0;i<n;i++)r.step(1/60,k)},pos=(x,y=6,face=1)=>Object.assign(s,{x,y,face,ground:true,vx:0,vy:0,invulnerable:20});tick(10);assert.ok(s.tools.has('stone'));return {r,s,tick,pos}}
{
 const {r,s,tick,pos}=setup(),[player,enemy,both]=r.tools.plates,[g1,g2]=r.tools.locks;
 pos(5.5);tick(1);assert.ok(r.tools.active.has(player)&&s.used.has(g1));
 pos(4);tick(1);assert.ok(r.tools.remaining.get(player)>4.9);tick(310);assert.ok(!s.used.has(g1));
 pos(12.15);tick(1);assert.ok(!r.tools.pressedPlates.has(enemy),'player cannot activate enemy-only plate');
 pos(11.6);tick(1,{throw:true,down:true});tick(100);assert.ok(r.enemies[0].noiseTime>0);assert.ok(!r.enemies[0].dead);assert.ok(s.used.has(g2),'actual impact lures guard to plate');
 r.enemies[0].dead=true;tick(310);assert.ok(!s.used.has(g2),'dead enemy cannot retain signal');
 pos(34.5);tick(1);assert.ok(r.tools.active.has(both));pos(35.6);tick(1,{throw:true});tick(35);assert.equal(r.tools.hazardStatus(r.tools.hazards[2]).state,'disabled');tick(450);assert.notEqual(r.tools.hazardStatus(r.tools.hazards[2]).state,'disabled');
}
{
 const {r,s,tick,pos}=setup(),[auto,controlled]=r.tools.hazards;
 pos(21.5);assert.equal(r.tools.hazardStatus(auto).state,'safe');
 while(r.tools.hazardStatus(auto).state==='safe')tick(1);
 assert.equal(r.tools.hazardStatus(auto).state,'warning');assert.equal(r.tools.hazardContact(),undefined);
 while(r.tools.hazardStatus(auto).state==='warning')tick(1);
 assert.equal(r.tools.hazardContact(),auto);
 s.invulnerable=0;s.shield=1;tick(1);assert.equal(s.shield,0);assert.equal(s.hits,1);
 s.invulnerable=0;tick(1);assert.equal(s.deaths,1);
 pos(25.2);tick(1,{throw:true});tick(35);assert.equal(r.tools.hazardStatus(controlled).state,'disabled');tick(500);assert.equal(r.tools.hazardStatus(controlled).state,'safe','release restarts with safety interval');
}
assert.equal(Tools.hazardState({},3.25).state,'warning');assert.equal(Tools.hazardState({},4.25).state,'active');
for(const f of ['travessia','travessia-gruta-prototipo','farol']){const r=Play.create(require('../../enseada/'+f+'.json').fases[0]);assert.equal(r.tools.plates.length,1);assert.equal(r.tools.hazards.length,1);assert.ok(r.tools.linksFor(r.tools.plates[0]).includes(r.tools.hazards[0]))}
console.log('Ambiente: placas, retenção, atores, distração real, jatos, aviso, dano, bloqueio combinado e integração OK');

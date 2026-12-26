const assert=require('node:assert/strict');
const Play=require('../../playtest.js');
const Tools=require('../../enseada/ferramentas.js');
const fixture=require('../../enseada/desafio-combinacoes.json').fases[0];
const run=Play.create(structuredClone(fixture));
const gate=run.tools.locks[0],orGate=run.tools.locks[1],deck=run.elevators.find(e=>e.moving);
const s=run.s;s.tools.add('stone');
const tick=(n,k={})=>{for(let i=0;i<n;i++)run.step(1/60,k)};
const place=x=>Object.assign(s,{x,y:6,ground:true,face:1,vx:0,vy:0});
const shoot=x=>{place(x);tick(1,{throw:true});tick(35)};
shoot(5.6);
assert.equal(run.tools.signal(gate).count,1);
assert.ok(!s.used.has(gate),'AND must not open with only A');
shoot(7.5);
assert.equal(run.tools.signal(gate).count,2);
assert.ok(s.used.has(gate));
assert.ok(run.tools.gateTimers.get(gate)>3);
place(gate.x);tick(260);
assert.ok(run.tools.pending.has(gate)&&s.used.has(gate),'safe closing on AND expiry');
place(gate.x+1);tick(1);
assert.ok(!s.used.has(gate));
shoot(14);assert.equal(run.tools.signal(deck.source).count,1);assert.equal(deck.x,deck.x0);
shoot(16.1);assert.ok(run.tools.signal(deck.source).open&&deck.x>deck.x0);
shoot(14);assert.ok(!run.tools.signal(deck.source).open);const stopped=deck.x;tick(60);assert.equal(deck.x,stopped);
shoot(18.2);assert.ok(run.tools.signal(deck.source).open&&deck.x>stopped);
assert.ok(Number.isFinite(run.tools.signal(deck.source).left));tick(560);assert.ok(!run.tools.signal(deck.source).open);
shoot(30.5);assert.ok(s.used.has(orGate));
shoot(32.1);assert.ok(s.used.has(orGate));
shoot(30.5);assert.ok(s.used.has(orGate),'OR remains open while G is on');
assert.ok(Number.isFinite(run.tools.signal(orGate).left));tick(220);assert.ok(!s.used.has(orGate));
// Channel aggregation, truth tables and different timer horizons.
// Two active emitters on A must count as one channel; a remote A cannot energize this segment.
const objects=[
 {id:'cv_target',x:1,channel:'A',switchMode:'timed'},
 {id:'cv_target',x:2,channel:'A',switchMode:'timed'},
 {id:'cv_target',x:3,channel:'B',switchMode:'timed'},
 {id:'cv_target',x:4,channel:'C',switchMode:'permanent'},
 {id:'cv_target',x:22,channel:'D',switchMode:'permanent'},
 {id:'cv_shutter',x:5,signalChannels:['A','B','C'],signalMode:'all'},
 {id:'cv_shutter',x:6,signalChannels:['A','B','C'],signalMode:'count',signalCount:2},
 {id:'cv_shutter',x:7,signalChannels:['A','B','C'],signalMode:'any'},
 {id:'cv_shutter',x:8,signalChannels:['A','D'],signalMode:'all'}
];
const state={x:0,y:0,used:new Set(),discoveries:new Set()};
const system=Tools.create(objects,state,{solid:()=>false,bounds:[],boxes:[],enemies:[],smash(){},tell(){},region:x=>x<20?0:1});
const [a,a2,b,c,d,and,n,or,remote]=objects;
for(const o of [a,a2,b,c,d])system.active.add(o);
for(const [o,t] of [[a,2],[a2,7],[b,4]])system.remaining.set(o,t);
assert.equal(system.signal(and).count,3);assert.equal(system.signal(and).left,4); // min(7,4,Infinity)
assert.equal(system.signal(n).left,7);assert.equal(system.signal(or).left,Infinity);
assert.equal(system.signal(remote).count,1);assert.equal(system.signal(remote).open,false);
system.active.delete(c);assert.equal(system.signal(n).left,4);assert.equal(system.signal(or).left,7);
system.active.delete(b);assert.equal(system.signal(n).count,1);assert.equal(system.signal(n).open,false);
assert.deepEqual(Tools.receiverConfig({signalChannels:['A',' A ','B'],signalMode:'count',signalCount:99}).signalChannels,['A','B']);
assert.equal(Tools.receiverConfig({channel:'legado'}).signalChannels[0],'legado');
console.log('Combinações: E, OU, N de M, contagem sem duplicatas, temporização, separação regional e plataformas OK');

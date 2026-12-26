const assert=require('node:assert/strict'),P=require('../playtest.js'),C=require('../campanha/mundo-1/catalogo.js');
const phase=id=>structuredClone(require('../campanha/mundo-1/'+id+'.json').fases[0]);
const tick=(r,n,k={})=>{for(let i=0;i<n;i++)r.step(1/60,k)};
const place=(r,x,y,dir=1)=>{const b=r.surfaces().find(b=>b.y===y&&x>=b.l&&x<b.r);assert.ok(b&&r.place({id:b.id,x,y,dir}));};
const shoot=(r,ch,y)=>{const t=r.tools.targets.find(o=>o.channel===ch);place(r,t.x-1.12,y);tick(r,1,{throw:true,down:true});tick(r,25);};
assert.equal(C.stages.filter(s=>s.revision).length,9);assert.equal(C.next('1-7').id,'1-8');assert.equal(C.next('1-8').id,'1-chefe');assert.equal(C.next('1-chefe'),null);
{
 const r=P.create(phase('1-8')),s=r.s;
 place(r,5.4,7);tick(r,2);assert.ok(s.tools.has('stone'));
 place(r,9.4,7);for(let i=0;i<2;i++){tick(r,1,{throw:true,down:true});tick(r,25)}assert.ok(s.used.has(r.tools.fragile[0]));
 shoot(r,'eclusa',6);assert.equal(r.tools.hazardStatus(r.tools.hazards[0]).state,'disabled');tick(r,320);assert.notEqual(r.tools.hazardStatus(r.tools.hazards[0]).state,'disabled');
 place(r,43.5,6);tick(r,1);assert.ok(s.checkpoint);
 shoot(r,'selo',5);assert.ok(!s.used.has(r.tools.locks[0]));place(r,60.2,5);tick(r,2);assert.ok(s.used.has(r.tools.locks[0]));place(r,66,5);tick(r,510);assert.ok(!s.used.has(r.tools.locks[0]));
}
{
 const r=P.create(phase('1-chefe')),b=r.boss,s=r.s;
 assert.equal(b.hp,3);tick(r,600);assert.equal(b.state,'intro');assert.equal(s.deaths,0);place(r,14.5,7);tick(r,1);assert.ok(!s.won);
 place(r,2.65,7);tick(r,2);place(r,6.9,7);tick(r,1,{throw:true});tick(r,25);assert.equal(b.hp,3,'armour rejects early hit');
 // Explicit failure check: an active zone hurts, then a death resets boss.
 while(b.state!=='warning')tick(r,1);assert.ok(b.zones.length===1);for(let i=0;i<900&&!s.deaths;i++)tick(r,1);assert.equal(s.deaths,1);assert.equal(b.hp,3);assert.equal(b.state,'intro');
}
{
 // Complete live-input fight: no teleport, direct damage, invulnerability,
 // or manual changes of boss/player state. Walk clear of telegraphed zones,
 // shoot only while close enough to the exposed target, then approach flag.
 const r=P.create(phase('1-chefe')),s=r.s,b=r.boss;let frames=0,lastShot=-100,patterns=new Set(),warnings=0,prev='';
 const moveTo=x=>Math.abs(s.x-x)<.15?{}:s.x<x?{right:true}:{left:true};
 const safe=x=>b.zones.every(z=>Math.abs(x-z.x)>z.w/2+.42);
 for(;frames<5000&&!s.won;frames++){
  let k={};
  if(b.state!==prev){if(b.state==='warning'){patterns.add(b.zones.length);warnings++;}prev=b.state}
  if(b.state==='defeated')k=moveTo(14.5);
  else if(b.state==='warning'||b.state==='attack'){
   const candidates=[1.4,3.8,5.4,6.5,9.5,10.6,12.2,14.6].filter(safe).sort((a,c)=>Math.abs(a-s.x)-Math.abs(c-s.x));
   if(candidates.length)k=moveTo(candidates[0]);
  }else if(b.state==='vulnerable'){
   const goal=s.x<8?6.9:9.1;k=moveTo(goal);
   if(Math.abs(s.x-goal)<.23&&frames-lastShot>30){const dir=s.x<8?1:-1;if(s.face!==dir)k=dir>0?{right:true}:{left:true};else{k={throw:true};lastShot=frames}}
  }else k=moveTo(6.9);
  r.step(1/60,k);
 }
 console.log('boss fight', {frames, hp:b.hp,won:s.won,deaths:s.deaths,patterns:[...patterns],warnings,position:s.x});
 assert.ok(s.won);assert.equal(s.deaths,0);assert.equal(b.hp,0);assert.equal(patterns.size,3);assert.ok(s.discoveries.has('m1:guardiao'));
}
console.log('R4: barreira, jato e circuito E; armadura, dano, reinício e vitória completa via controles OK');

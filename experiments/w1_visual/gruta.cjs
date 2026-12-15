const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'../..');
const map=JSON.parse(fs.readFileSync(path.join(base,'enseada/travessia-gruta-prototipo.json'),'utf8')).fases[0];
const g=map.gruta;
for(const rows of Object.values(map.camadas)){
 assert.equal(rows.length,map.rows);
 for(const row of rows)assert.equal(row.length,map.cols);
}
for(const name of ['entrada','destino','retorno','saida']){
 const p=g[name];assert.ok(p.x>0&&p.x<map.cols&&p.y>0&&p.y<map.rows,name);
 assert.ok('#RcQ=DU'.includes(map.camadas.frente[Math.floor(p.y)][Math.floor(p.x)]),name+' needs a floor');
}
assert.ok(map.objetos.some(o=>o.id==='cv_cristal'&&o.x>g.destino.x));
assert.ok(g.requires.tools.includes('pickaxe'));
console.log('Grotto map structural checks passed');

const Cave=require('../../enseada/gruta.js');
const Play=require('../../playtest.js');
const coast=require('../../enseada/travessia.json').fases[0];
const tick=(r,action=false)=>r.step(1/60,{action});
function training(p,i){
 const r=Play.create(p,i);
 assert.equal(r.caveError,'');
 assert.ok(r.place(Cave.practice(p,i)));
 tick(r);
 return r;
}
const blocked=training(map,0);
tick(blocked,true);
assert.match(blocked.s.message,/picareta/);
assert.ok(blocked.s.x<96);
assert.equal(blocked.s.discoveries.size,0);
const r=training(map,2);
tick(r,true);
assert.ok(r.s.discoveries.has('enseada:pearl'));
assert.ok(!r.s.discoveries.has('enseada:gruta'));
for(let n=0;n<50;n++)tick(r,true);
assert.ok(r.s.x<96,'holding the key must not enter');
tick(r);tick(r,true);
assert.equal(r.s.x,g.destino.x);
assert.ok(r.s.discoveries.has('enseada:gruta'));
assert.equal(Play.camera(r,1).x,96);
tick(r);tick(r,true);
assert.equal(r.s.x,g.retorno.x);
assert.equal(r.s.inventory,3);
tick(r);tick(r,true);
for(let n=0;n<152;n++)r.step(1/60,{right:true});
assert.ok(Math.abs(r.s.x-g.saida.x)<1.39);
tick(r,true);
assert.equal(r.s.x,g.retorno.x);
const side=Play.create(map);
Object.assign(side.s,{x:95.7,y:4,ground:true,vx:4});
for(let i=0;i<16;i++)side.step(1/60,{right:true,jump:true});
assert.ok(side.s.x<96);
assert.equal(Play.create(coast).gruta,null);
const p=Cave.append(coast,{x:2,y:6});
assert.equal(p.cols,112);
assert.equal(coast.cols,96);
for(const [k,rows] of Object.entries(p.camadas)){
 assert.ok(rows.every((row,i)=>row.length===112&&row.startsWith(coast.camadas[k][i])));
}
assert.equal(Cave.append(p,{x:2,y:6}),null);
const closed=training(p,0);
tick(closed,true);
assert.equal(closed.s.x,2);
p.gruta.requires.tools=[];
p.gruta.destino={x:101.72,y:4};
const free=training(JSON.parse(JSON.stringify(p)),0);
tick(free,true);
assert.equal(free.s.x,101.72);
assert.equal(free.s.inventory,0);
assert.equal(free.gruta.seam,96);
tick(free);tick(free,true);
assert.equal(free.s.x,2);
assert.ok(Cave.error(p,{...p.gruta,retorno:{x:108,y:6}}));
assert.ok(Cave.error(p,{...p.gruta,saida:{x:105,y:5}}));
assert.equal(Cave.read({}),null);
console.log('Grotto access, controls, rewards, camera, return routes and level extension passed');

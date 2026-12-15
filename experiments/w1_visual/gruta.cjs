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

// Art-only revision after gerar-1-2. Selective variation uses the original pivots.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-2.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0];
const old=structuredClone(f);
const targets=[
 ['luz_rocha',2.5,21,'m1f_rocha'],['luz_rocha',55.5,11,'m1f_rocha'],
 ['luz_ponta',8,20,'m1f_ponta'],['luz_ponta',37,14,'m1f_ponta'],['luz_ponta',62,12,'m1f_ponta'],
 ['luz_gruta',32,14,'m1f_gruta'],['luz_sala',67,12,'m1f_sala']
];
for(const [before,x,y,after] of targets){
 const o=f.objetos.find(o=>o.x===x&&o.y===y&&(o.id===before||o.id===after));
 assert(o,'missing '+before+' at '+x+','+y);
 o.id=after; // keep facing, position, layer and hit unchanged
}
const reverted=structuredClone(f);
for(const [before,x,y,after] of targets)reverted.objetos.find(o=>o.x===x&&o.y===y&&o.id===after).id=before;
for(const [before,x,y,after] of targets){const o=old.objetos.find(o=>o.x===x&&o.y===y&&o.id===after);if(o)o.id=before;}
assert.deepEqual(reverted,old);
p.config.desc='Caminho do Farol — rodada artística 02: Falésias ao poente';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

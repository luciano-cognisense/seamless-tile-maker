// Art-only revision after gerar-1-7; preserve the original circuit and route.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-7.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0],old=structuredClone(f);
const targets=[
 ['luz_casa',3.4,'m1e_casa'],
 ['luz_jardim',5.8,'m1e_cipreste'],
 ['luz_pedra',19.5,'m1e_cipreste'],
 ['enseada_guincho',22,'m1e_mirante'],
 ['luz_jardim',40.8,'m1e_cipreste'],
 ['luz_torre',45.5,'m1e_moinho'],
 ['luz_pedra',50.2,'m1e_cipreste'],
 ['enseada_rede',60.6,'m1e_mirante'],
 ['enseada_folhas',66.7,'m1e_cipreste'],
 ['luz_torre',74.8,'m1e_moinho']
];
for(const [before,x,after] of targets){
 const o=f.objetos.find(o=>o.x===x&&(o.id===before||o.id===after));
 assert(o&&!o.hit&&!o.patrol&&o.z==='atras','decorative object '+before+' '+x);
 o.id=after;
}
const normalized=structuredClone(f);
for(const [before,x,after] of targets){
 normalized.objetos.find(o=>o.x===x&&o.id===after).id=before;
 const o=old.objetos.find(o=>o.x===x&&o.id===after);if(o)o.id=before;
}
assert.deepEqual(normalized,old);
p.config.desc='Encosta dos Ventos — rodada artística 02: Mirantes e moinhos';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

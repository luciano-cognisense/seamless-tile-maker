// Art-only revision after gerar-1-6. Keep actual switches, lifts and collisions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-6.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0],old=structuredClone(f);
const targets=[
 ['enseada_carga',2.6,'m1c_armazem'],
 ['enseada_guincho',6.7,'m1c_guindaste'],
 ['enseada_guincho',20.8,'m1c_guincho'],
 ['enseada_guincho',44.3,'m1c_guindaste'],
 ['enseada_guincho',65.5,'m1c_guincho'],
 ['enseada_casa',80,'m1c_vigia'],
 ...[4,23,40,59,78].map(x=>['enseada_recife',x,'m1b_recife_a']),
 ...[13,32,49,69,84].map(x=>['enseada_recife',x,'m1b_recife_b'])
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
p.config.desc='Cais da Correnteza — rodada artística 02: Porto de carga';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

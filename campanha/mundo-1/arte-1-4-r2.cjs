// Art-only pass. Keep physical object IDs and all mechanism parameters.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-4.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0],old=structuredClone(f);
const targets=[
 ...[12,26,46,71].map(x=>['enseada_recife',x,'m1b_recife_a']),
 ...[4,21,39,63,78].map(x=>['enseada_recife',x,'m1b_recife_b']),
 ['enseada_costa',23,'m1b_ilhota'],
 ['enseada_casa',77,'m1v_casa'],
 ['enseada_mercado',2.5,'m1v_mercado'],
 ['enseada_guincho',42,'m1o_reparo']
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
p.config.desc='Baía das Marés — rodada artística 02: Recifes e travessias';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

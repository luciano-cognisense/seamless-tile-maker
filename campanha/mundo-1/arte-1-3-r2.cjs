// Art-only revision. Reproducible after gerar-1-3; preserve gameplay and camera.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-3.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0];
const old=structuredClone(f);
const targets=[
 ['enseada_mercado',2.8,6.12,'m1o_oficina'],
 ['enseada_guincho',21,5.12,'m1o_varal'],
 ['enseada_casa',33.2,6.12,'m1o_deposito'],
 ['enseada_guincho',51,6.08,'m1o_reparo'],
 ['enseada_casa',66.2,5.13,'m1v_casa']
];
for(const [before,x,y,after] of targets){
 const item=f.objetos.find(o=>o.x===x&&o.y===y&&(o.id===before||o.id===after));
 assert(item&&!item.hit&&!item.patrol&&item.z==='atras','decorative object '+before);
 item.id=after;
}
const normalized=structuredClone(f);
for(const [before,x,y,after] of targets){
 normalized.objetos.find(o=>o.x===x&&o.y===y&&o.id===after).id=before;
 const prior=old.objetos.find(o=>o.x===x&&o.y===y&&o.id===after);if(prior)prior.id=before;
}
assert.deepEqual(normalized,old);
p.config.desc='Oficina das Redes — rodada artística 02: Artesãos da Costa';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

// Round 2: new original landmarks. Reproducible after gerar-1-1 + arte-1-1.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-1.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0];
const old=structuredClone(f);
const targets=[
 ['enseada_casa',3.1,'m1v_casa'],
 ['enseada_rede',16,'m1v_redes'],
 ['enseada_mercado',43,'m1v_mercado'],
 ['enseada_farol',71.9,'m1v_farol']
];
for(const [before,x,after] of targets){
 const o=f.objetos.find(o=>o.x===x&&(o.id===before||o.id===after));
 assert(o&&!o.hit&&!o.patrol,'decorative landmark '+before);
 o.id=after;o.z='atras';
}
p.config.desc='Travessia da Enseada — rodada artística 02: Vila dos Pescadores';
const gameplay=o=>!targets.some(([before,x,after])=>o.x===x&&(o.id===before||o.id===after));
assert.deepEqual(f.objetos.filter(gameplay),old.objetos.filter(gameplay));
for(const k of ['camadas','marcadores','camera','zonasCamera','setores'])assert.deepEqual(f[k],old[k]);
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

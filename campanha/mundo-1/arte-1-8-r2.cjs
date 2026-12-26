// Art-only revision after gerar-1-8; keep the original collision, circuit and route.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-8.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0],old=structuredClone(f);
const targets=[
 ['luz_torre',2.3,'m1p_torre'],
 ['enseada_arco',5,'m1p_arco'],
 ['luz_pedra',19,'m1p_muralha'],
 ['enseada_guincho',22.3,'m1p_eclusa'],
 ['luz_torre',45.5,'m1p_torre'],
 ['enseada_guincho',59.2,'m1p_eclusa'],
 ['luz_pedra',70.4,'m1p_muralha'],
 ['luz_torre',81,'m1p_torre'],
 ['enseada_arco',88.2,'m1p_arco']
];
const additions=[
 {id:'m1p_muralha',x:13.8,y:7.08,z:'atras',f:0,artPass:'m1-8-r2'},
 {id:'m1p_muralha',x:29.3,y:6.08,z:'atras',f:0,artPass:'m1-8-r2'},
 {id:'m1p_muralha',x:65.1,y:5.08,z:'atras',f:0,artPass:'m1-8-r2'}
];
for(const [before,x,after] of targets){
 const o=f.objetos.find(o=>o.x===x&&(o.id===before||o.id===after));
 assert(o&&!o.hit&&!o.patrol&&o.z==='atras','decorative object '+before+' '+x);
 o.id=after;
}
f.objetos=f.objetos.filter(o=>o.artPass!=='m1-8-r2');f.objetos.unshift(...additions);
const normalized=structuredClone(f);normalized.objetos=normalized.objetos.filter(o=>o.artPass!=='m1-8-r2');old.objetos=old.objetos.filter(o=>o.artPass!=='m1-8-r2');
for(const [before,x,after] of targets){
 normalized.objetos.find(o=>o.x===x&&o.id===after).id=before;
 const o=old.objetos.find(o=>o.x===x&&o.id===after);if(o)o.id=before;
}
assert.deepEqual(normalized,old);
p.config.desc='Portão das Marés — rodada artística 02: Fortaleza das Marés';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

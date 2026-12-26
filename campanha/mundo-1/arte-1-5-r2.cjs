// Art-only revision after gerar-1-5. Preserve the playable and secret routes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'1-5.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0],old=structuredClone(f);
const targets=[
 ['luz_gruta',7,2.6,'m1g_arco'],['luz_rocha',2.6,8,'m1f_rocha'],
 ['luz_gruta',21,2.8,'m1g_arco'],['luz_gruta',34,3,'m1g_arco'],
 ['luz_cristal',10.3,7.8,'m1g_minerais'],['luz_cristal',26.1,6.9,'m1g_estalagmites'],
 ['luz_cristal',29.5,7.95,'m1g_minerais'],['luz_cristal',44,6.9,'m1g_estalagmites'],
 ['enseada_guincho',20,7.1,'m1o_reparo'],
 ['luz_cristal',64,7.7,'m1g_minerais'],['luz_cristal',68.8,3.65,'m1g_minerais'],['luz_cristal',72,7.8,'m1g_estalagmites']
];
const additions=[
 {id:'m1g_panorama',x:66,y:0,z:'atras',f:0,artPass:'m1-5-r2'},
 {id:'m1g_teto',x:60.8,y:2.4,z:'atras',f:0,artPass:'m1-5-r2'},
 {id:'m1g_teto',x:69.8,y:2.4,z:'atras',f:1,artPass:'m1-5-r2'},
 {id:'m1g_estalagmites',x:58.7,y:7.95,z:'atras',f:1,artPass:'m1-5-r2'}
];
for(const [before,x,y,after] of targets){
 const o=f.objetos.find(o=>o.x===x&&o.y===y&&(o.id===before||o.id===after));assert(o&&!o.hit&&!o.patrol&&o.z==='atras');o.id=after;
}
f.objetos=f.objetos.filter(o=>o.artPass!=='m1-5-r2');f.objetos.unshift(...additions);
const normalized=structuredClone(f);normalized.objetos=normalized.objetos.filter(o=>o.artPass!=='m1-5-r2');old.objetos=old.objetos.filter(o=>o.artPass!=='m1-5-r2');
for(const [before,x,y,after] of targets){
 normalized.objetos.find(o=>o.x===x&&o.y===y&&o.id===after).id=before;
 const o=old.objetos.find(o=>o.x===x&&o.y===y&&o.id===after);if(o)o.id=before;
}
assert.deepEqual(normalized,old);
p.config.desc='Gruta das Marés — rodada artística 02: Calcário e câmara secreta';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');

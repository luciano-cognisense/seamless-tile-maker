// Art R1. No collision, markers, gameplay coordinates or camera changes.
// Regenerate the blockout first if replaying the original design.
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'1-1.json'),p=JSON.parse(fs.readFileSync(file,'utf8')),f=p.fases[0];
f.objetos=f.objetos.filter(o=>o.artPass!=='m1-1-r1');
const deco=(name,x,y,z='atras',flip=0)=>f.objetos.push({id:'enseada_'+name,x,y,z,f:flip,artPass:'m1-1-r1'});
// Village silhouette and low harbor details. Avoid the stone/Nilo and crate silhouettes.
deco('folhas',.55,6.09,'atras',1);
deco('cunho',10.15,6.06,'meio');
deco('festao',4.55,3.16,'atras');
deco('flutuador',9.28,6.16,'atras');
deco('carga',8.36,6.09,'atras',1);
// Nets and crane: keep the first landing and enemy outline unobstructed.
deco('trava',14.8,5.15,'atras');
deco('folhas',13.05,5.12,'atras');
deco('festao',16.2,5.18,'atras');
deco('amarra',20.6,5.02,'meio',1);
deco('flutuador',15.6,5.18,'atras');
// Varal: connect the upper silhouette with hanging nets; lower route is kept open.
deco('trava',24.55,3.2,'atras');
deco('trava',28.55,3.19,'atras',1);
deco('festao',27.4,3.17,'atras',1);
deco('folhas',23.2,6.12,'atras',1);
deco('amarra',29.8,6.08,'meio');
// Open water framed by rock under the decks, not hulls.
deco('arco',30.3,9.93,'atras',1);
deco('costa',44.2,9.5,'atras',0);
deco('palma',38.9,6.12,'atras',1);
deco('flutuador',37.6,6.2,'atras');
deco('peixes',41.85,6.12,'atras',1);
deco('festao',43.15,6.24,'atras');
deco('cunho',45.5,6.08,'meio',1);
// Elevated lookout: distinctive flags, upper and lower silhouetted timber.
deco('festao',53.05,2.17,'atras');
deco('trava',54.22,2.18,'atras',1);
deco('folhas',47.55,5.14,'atras');
deco('carga',55.25,5.14,'atras',1);
deco('amarra',57.65,5.08,'meio');
deco('recife',59,9.38,'atras',1);
// Ponta: mark the arrival visually using a rocky foundation and a lit tower.
deco('costa',71.05,9.65,'atras',1);
deco('trava',65.52,6.18,'atras');
deco('festao',70.2,6.13,'atras',1);
deco('folhas',73.15,6.19,'atras');
deco('cunho',73.33,6.07,'meio',1);
p.config.desc='Travessia da Enseada — rodada artística 01';
fs.writeFileSync(file,JSON.stringify(p,null,1)+'\n');
console.log('1-1: '+f.objetos.filter(o=>o.artPass==='m1-1-r1').length+' composições decorativas R1');

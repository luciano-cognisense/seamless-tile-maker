// Compact one-screen arena. The reserved channel identifies the boss in the existing JSON format.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=16,rows=10;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},()=>Array(cols).fill('.'))]));
for(let y=7;y<rows;y++)c.frente[y].fill('R');
c.frente[4].fill('=',2,4);c.frente[4].fill('=',12,14);
// Decorative supports under side platforms: collision layer remains unchanged.
for(const x of [2,3,12,13])for(let y=5;y<7;y++)c.fundo[y][x]='|';
const objetos=[
 {id:'enseada_arco',x:.9,y:7.12,z:'atras',f:0},{id:'enseada_arco',x:15.15,y:7.12,z:'atras',f:1},
 {id:'enseada_amarra',x:3.5,y:7.06,z:'atras',f:0},{id:'enseada_amarra',x:12.5,y:7.06,z:'atras',f:1},
 {id:'enseada_festao',x:3,y:4.2,z:'atras',f:0},{id:'enseada_festao',x:13,y:4.2,z:'atras',f:1},
 {id:'cv_nilo',x:1.8,y:6.17,z:'frente',f:0},{id:'cv_stone',x:2.65,y:6.62,z:'frente',f:0},
 {id:'cv_target',x:8,y:6.34,z:'frente',f:0,channel:'guardiao-nucleo',switchMode:'permanent'},
 {id:'fim',x:14.5,y:7.14,z:'frente',f:0}
];
const marcadores=[{tipo:'inicio',c:1,r:6},{tipo:'fim',c:14,r:6}];
Object.assign(p.config,{slug:'m1_guardiao',nome:'Costa dos Pescadores · Guardião das Marés',desc:'Arena do antigo guardião de bronze e calcário — rodada artística 02',bg:['#536581','#233c50']});
p.fases=[{designVersion:4,nome:'Chefe · Guardião das Marés',cols,rows,objetos,marcadores,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),setores:[{nome:'Arena do Guardião',x:8,y:4.8}],camera:{zoom:1,x:.5,y:.65,vertical:'horizonte'},zonasCamera:[{nome:'Arena',x:0,y:0,w:16,h:10,cx:8,cy:4.9,fixa:true,camera:{zoom:1,x:.5,y:.65,vertical:'horizonte'}}]}];
fs.writeFileSync(path.join(__dirname,'1-chefe.json'),JSON.stringify(p,null,1)+'\n');

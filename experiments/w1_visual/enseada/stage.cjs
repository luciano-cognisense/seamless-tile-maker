// Coordinates are in tiles; all art remains independent of the collision grid.
const fs=require('fs'),dir=__dirname+'/../../../enseada/';
const p=require(dir+'fase.json'),orig=p.fases[0],cols=96,rows=10;
Object.assign(p.config,{slug:'m1_travessia',nome:'Costa dos Pescadores · Travessia da Enseada',travessia:true});
const objetos=[],marcadores=[],camadas={};
const setores=['Casa dos pescadores','Passagem das redes','Regata','Cais da Azuleira','Ponte dos guindastes','Ponta do Farol'].map((nome,i)=>({nome,x:8+i*16,y:4.5}));
p.fases=[{designVersion:2,nome:'Travessia da Enseada',cols,rows,setores,camadas,marcadores,objetos}];
for(const k of ['frente','fundo','agua'])camadas[k]=Array.from({length:rows},(_,i)=>Array(cols).fill(k==='agua'&&i>=7?'~':'.'));
function pier(x,len,y,posts=[0,len-1]){
 camadas.frente[y].fill('=',x,x+len);
 for(const dx of posts)for(let j=y+1;j<rows;j++)camadas.fundo[j][x+dx]='|'
}
function obj(id,x,y,z='meio',f=0,extra={}){objetos.push({id,x,y,z,f,...extra})}
const mark=(tipo,c,y)=>marcadores.push({tipo,c,r:y-1});
const prop=(id,x,y,f=0,z='frente')=>obj('enseada_'+id,x,y,z,f);
function ship(x,f=0){
 const g='vela_'+x;
 obj('enseada_barco',x,7.83,'atras',f,{g,hit:{kind:'oneway',w:3.15,h:.15,x:-.03,y:-.7}});
 obj('enseada_espuma',x,7.78,'frente',f,{g})
}
function crab(x,y){prop('siri',x,y+.09);mark('inimigo',Math.floor(x),y)}
function gem(x,y){obj('diamante',x,y,'frente');mark('segredo',Math.floor(x),Math.ceil(y))}
function trail(...pts){for(const [x,y] of pts)obj('moeda',x,y,'frente')}
// Safe start, first boat, and a jump onto the crane jetty.
mark('inicio',1,6);pier(0,5,6,[0,3]);pier(9,3,6);pier(13,4,5,[0,2]);
for(const o of orig.objetos)if(o.x<17&&/^enseada_/.test(o.id)&&!/(siri|recife|espuma|barco)/.test(o.id))objetos.push(o);
ship(6.94);trail([3.33,5.47],[4.51,4.78],[5.3,4.53],[6.2,4.12],[7,4.16],[8.6,5.32],[9.45,4.68],[10.35,4.32],[11.3,4.55],[12.35,3.52],[13.24,3.11]);
// The first split: hop to the upper fishing platforms or pass beneath.
pier(18,6,6,[0,4]);pier(25,4,6);pier(30,4,6);
pier(20,3,4);pier(24,3,3);pier(28,3,4);
prop('carga',18.76,6.09);crab(21.3,6);prop('rede',21.54,4.19);prop('amarra',20.78,4.09);
prop('folhas',22.8,6.56);prop('carga',24.7,3.12,1);prop('rede',25.5,6.2,1);prop('amarra',29.9,4.06,1);obj('boia',28.5,4.7,'frente');
trail([16.2,4.55],[17.3,3.5],[18.7,3.09],[20.05,2.74],[22.43,3.2],[23.5,2.22],[24.27,1.73],[27.5,2.35],[29,3.27],[23.63,5.48],[25.5,5.48],[27.48,5.48],[30.48,5.48]);gem(26,2.42);
// A low stretch at sea with a reward between the two sails.
prop('carga',31.1,6.12,1);prop('amarra',33.23,6.07);ship(36.44,1);ship(41.5);pier(44,7,6,[0,3,6]);
trail([33.7,5.3],[34.6,4.28],[35.55,3.73],[37.58,5.98],[38.24,5.07],[39.83,5.09],[40.51,5.94],[42.86,5.62],[43.72,4.81],[44.67,4.28]);gem(39,4.42);
prop('amarra',44.8,6.05,1);prop('rede',46.55,6.22);prop('folhas',44.16,7.02,1);
mark('checkpoint',45,6);obj('checkpoint',45.54,6.19,'frente');
// Midpoint village. Reset the rhythm before the second fork.
prop('casa',48.68,6.05,1,'atras');prop('carga',50.23,6.2);
pier(52,4,5);pier(57,6,6,[0,2,5]);prop('guincho',54.95,5.1,1);prop('rede',53.62,5.18);obj('boia',55.35,5.85,'frente');
prop('costa',58.18,8.63,1,'meio');prop('folhas',58,6.17);crab(60,6);prop('amarra',62.23,6.09);
trail([49.6,5.32],[50.4,4.18],[51.3,3.41],[52.2,3.22],[53.12,3.61],[55.42,4.42],[56.51,4.01],[57.45,4.15],[59.18,4.36],[60.26,3.72],[61.22,4.19]);
// The highest route drops back onto the same pier as the boat route.
pier(63,3,5);pier(67,3,3,[2]);pier(71,3,3);ship(67.94);pier(71,5,6,[0,2,4]);
prop('amarra',64.81,5.06);prop('carga',67.75,3.11);prop('rede',72.44,3.22);prop('amarra',73.24,3.09,1);prop('carga',71.75,6.16,1);prop('guincho',74.53,6.12);
trail([63.9,4.43],[65.43,3.45],[66.24,2.68],[67.42,2.07],[69.2,2.26],[70.44,1.44],[71.33,1.16],[66.1,6.19],[67.18,6.38],[68.54,6.38],[70.1,5.57],[74.68,5.51]);gem(72.83,2.33);
// Final run: boat, two ascending gaps, finish pennant.
ship(78.17,1);pier(81,5,6);pier(86,4,5);pier(91,5,4,[0,3,4]);
prop('amarra',81.74,6.08);prop('rede',82.59,6.24,1);crab(85,6);prop('carga',87.84,5.12);prop('folhas',89.49,5.35,1);
prop('costa',91.46,7.59,1,'meio');prop('amarra',91.92,4.08);prop('folhas',95.72,4.33);obj('farol',94.88,4.09,'atras');obj('fim',93.45,4.06,'frente');mark('fim',93,4);
trail([75.91,5.33],[76.83,4.23],[77.85,3.91],[79.6,5.71],[80.58,4.98],[81.44,4.17],[82.49,3.63],[83.5,4.06],[84.58,3.42],[85.48,3.32],[86.48,3.32],[87.38,3.14],[89.31,4.36],[90.23,3.1],[91.21,2.43],[92.07,2.41]);
for(const [i,x] of [0.51,5,12.66,16.6,21.43,25.4,31,35,43,46,51.6,57.4,60,65,71,75,80.9,86.26,91.12,93.6,95.7].entries())prop('recife',x,9.1+i%4*.23,i%2);
for(const [i,x] of [2,5.75,8.8,14.34,19.2,26.42,27.19,33.7,38.3,39.01,39.86,44.1,50.43,54.8,62.4,69.23,73,78,83.1,87.3,88.5,93.4].entries())obj('peixe',x,8.07+i%4*.14,'meio',i%3?0:1);
for(const k in camadas)camadas[k]=camadas[k].map(r=>r.join(''));
fs.writeFileSync(dir+'travessia.json',JSON.stringify(p,null,1)+'\n');
console.log({objetos:objetos.length,moedas:objetos.filter(o=>o.id==='moeda').length});

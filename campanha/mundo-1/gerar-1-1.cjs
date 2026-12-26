// Canonical blockout generator: existing Studio assets, independent of lab maps.
const fs=require('node:fs'),path=require('node:path');
const dir=__dirname;
const base=require('../../enseada/travessia.json');
const config={...base.config,slug:'m1_1_1',nome:'Costa dos Pescadores · 1-1',desc:'Travessia da Enseada — versão de produção, blockout 01'};
const cols=74,rows=10;
const camadas=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=7?'~':'.'))]));
const objetos=[],marcadores=[];
const obj=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const prop=(id,x,y,f=0,z='meio')=>obj('enseada_'+id,x,y,z,f);
const mark=(tipo,c,y)=>marcadores.push({tipo,c,r:y-1});
const pier=(x,end,y,posts=true)=>{camadas.frente[y].fill('=',x,end);if(posts)for(let c=x;c<end;c+=3)for(let r=y+1;r<rows;r++)camadas.fundo[r][c]='|';};
const coins=(...pts)=>pts.forEach(([x,y])=>obj('moeda',x,y));
const gem=(x,y)=>{obj('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y));};
const box=(x,y)=>obj('cv_caixa',x,y);
const crab=(x,y,mode,radius)=>{obj('enseada_siri',x,y+.09,'frente',0,{patrol:{mode,radius,speed:1.15,pause:.65,sense:2.5}});mark('inimigo',Math.floor(x),y);};
const boat=(x,f=0)=>{const g='barco_'+x;obj(f?'enseada_coral':'enseada_barco',x,7.83,'atras',f,{g,hit:{kind:'oneway',w:3.15,h:.15,x:-.03,y:-.7}});obj('enseada_espuma',x,7.78,'frente',f,{g});};
// A: safe promenade, tools discovered without pressure.
pier(0,11,6);mark('inicio',1,6);prop('casa',3.1,6.12,0,'atras');prop('amarra',.8,6.1);prop('peixes',7.9,6.15);prop('palma',10.1,6.15,0,'atras');
obj('cv_nilo',3.5,5.15);obj('cv_stone',5.15,5.55);box(7,6);coins([2.6,5.48],[4.5,5.48],[8.2,5.45],[9.6,5.4],[10.6,4.8]);
// B: one-tile gap + raised landing, first isolated enemy on wide deck.
pier(12,22,5);prop('guincho',14,5.13,0,'atras');prop('rede',16,5.17);prop('amarra',21,5.08);
crab(18.5,5,'patrol',1.1);box(15,5);coins([11.6,4.1],[12.5,4.1],[13.6,4.48],[16.5,4.47],[19.6,4.45],[21,4.45]);
// C: optional roof route with crystal; main route always open below.
pier(23,31,6);pier(23,26,3);pier(27,30,3);prop('rede',24.1,3.17,0,'atras');prop('carga',29,3.15,0,'atras');prop('peixes',26.2,6.2);prop('cunho',30.5,6.12);
gem(28.5,2.35);box(25,3);coins([22.4,4.75],[23.7,5.4],[25.7,5.43],[28.5,5.45],[30.1,5.48],[23,2.5],[25.6,2.5],[27.2,2.5]);
// D: visible boat in the gap, then long market landing / checkpoint.
boat(34.2);pier(37,46,6);mark('checkpoint',40,6);obj('checkpoint',40.5,6.19);prop('amarra',37.4,6.08);prop('mercado',43,6.14,0,'atras');prop('folhas',45.6,6.25);box(44.7,6);
coins([31.2,5.2],[32.4,4.85],[34,5.85],[35.2,6.45],[36.1,5.25],[37.8,5.45],[39.2,5.47],[42.4,5.48],[45.7,5.3]);
// E: controlled reprise; second enemy, optional high crystal with safe drop.
pier(47,58,5);pier(51,55,2);prop('rede',48,5.2,0,'atras');prop('trava',53,2.18,0,'atras');prop('festao',56,5.2);crab(49.8,5,'patrol',.9);box(56,5);gem(53,1.35);
coins([46.5,4.2],[47.55,4.35],[51.1,4.45],[54,4.43],[51.3,1.45],[54.3,1.45],[57.4,4.45]);
// F: short final crossing and landmark, no enemy beside arrival.
boat(61.2,1);pier(64,74,6);prop('amarra',64.6,6.09);prop('peixes',67.2,6.16);prop('farol',71.9,6.09,0,'atras');prop('palma',69,6.11,1,'atras');mark('fim',72,6);obj('fim',72.5,6.14);box(67.5,6);
coins([58.4,4.6],[59.7,5.65],[61.2,6.1],[62.7,5.4],[64.3,5.12],[65.5,5.45],[69.8,5.48],[71.1,5.48]);
// Silhouette and underwater details behind interaction layer.
for(const [i,x] of [1,8,13,20,25,32,36,41,47,52,58,63,70,73].entries())prop('recife',x,9.12+i%3*.18,i%2,'atras');
for(const [i,x] of [5,14,24,32,39,49,57,63,70].entries())obj('peixe',x,8.12+i%3*.2,'meio',i%2);
const setores=[['Vila do Amanhecer',6,4.5],['Cais das Redes',17,4.4],['Varal dos Pescadores',27,4.4],['Mercado da Enseada',40,4.5],['Mirante das Velas',53,3.8],['Ponta do Farol',67,4.6]].map(([nome,x,y])=>({nome,x,y}));
const phase={designVersion:4,nome:'1-1 · Travessia da Enseada',cols,rows,setores,camadas:Object.fromEntries(Object.entries(camadas).map(([k,v])=>[k,v.map(r=>r.join(''))])),marcadores,objetos,camera:{zoom:1,x:.44,y:.67,vertical:'horizonte'},zonasCamera:[{nome:'Varal e mirante',x:23,y:0,w:8,h:10,cx:27,cy:4.5,fixa:false,camera:{zoom:.96,x:.42,y:.64,vertical:'pousos'}},{nome:'Mercado',x:37,y:0,w:9,h:10,cx:41.5,cy:4.5,fixa:false,camera:{zoom:1.07,x:.44,y:.68,vertical:'horizonte'}},{nome:'Mirante das Velas',x:47,y:0,w:11,h:10,cx:53,cy:4.5,fixa:false,camera:{zoom:.94,x:.42,y:.64,vertical:'pousos'}}]};
fs.writeFileSync(path.join(dir,'1-1.json'),JSON.stringify({...base,config,fases:[phase]},null,1)+'\n');

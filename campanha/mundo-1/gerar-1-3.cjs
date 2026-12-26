// Workshop level: teach breakable wood and enemy distraction on generous floors.
const fs=require('node:fs'),path=require('node:path');
const base=structuredClone(require('../../enseada/travessia.json')),cols=70,rows=10;
const camadas=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=7?'~':'.'))]));
const objetos=[],marcadores=[];
const o=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0,z='atras')=>o('enseada_'+id,x,y,z,f);
const deck=(a,b,y)=>{camadas.frente[y].fill('=',a,b);for(let c=a;c<b;c+=3)for(let r=y+1;r<rows;r++)camadas.fundo[r][c]='|'};
const mark=(tipo,c,y)=>marcadores.push({tipo,c,r:y-1});
const trail=(...pts)=>pts.forEach(([x,y])=>o('moeda',x,y));
const box=(x,y)=>o('cv_caixa',x,y);
const gem=(x,y)=>{o('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y));};
const wall=(x,y,strength)=>o('cv_fragile',x,y,'frente',0,{strength,hit:{kind:'solid',w:.65,h:1.25,x:0,y:-.625}});
const crab=(x,y,mode,radius)=>{o('enseada_siri',x,y+.09,'frente',0,{patrol:{mode,radius,speed:mode==='guard'?1.45:1.2,sense:3,hearing:4.5,pause:.5}});mark('inimigo',Math.floor(x),y)};
const boat=(x)=>{const g='oficina_'+x;o('enseada_coral',x,7.83,'atras',1,{g,hit:{kind:'oneway',w:3.15,h:.15,x:-.03,y:-.7}});o('enseada_espuma',x,7.78,'frente',1,{g})};
// A — warehouse apron: stone source, test wall, safe bypass by jumping.
deck(0,14,6);mark('inicio',1,6);art('mercado',2.8,6.12,1);art('guincho',7.8,6.08,1);art('rede',4.5,6.18,1,'atras');
art('carga',.95,6.1,0,'meio');art('festao',3.8,3.2);art('amarra',13.2,6.07,0,'meio');
o('cv_nilo',3.7,5.15);o('cv_stone',5.15,5.6);box(7.25,6);wall(10.75,6,1);box(12.6,6);
trail([2.5,5.48],[4.65,5.48],[6.4,5.48],[9.3,5.48],[12,5.42],[13.55,4.95]);
// B — raised workbench, second wall on an optional high shelf.
deck(15,28,5);deck(18,25,3);art('guincho',21,5.12,1);art('rede',19.1,3.18);art('trava',22.8,3.11);art('festao',23.15,3.2);art('folhas',15.3,5.12);
wall(20.3,3,2);gem(22.5,2.35);box(26.3,5);
trail([14.4,4.02],[15.6,4.45],[17,4.45],[19,4.45],[22,4.43],[25,4.44],[17.9,2.38],[24.1,2.4],[27.3,4.47]);
// C — guard hears impacts; room to stand back and throw low, or use a leap.
deck(29,39,6);art('casa',33.2,6.12,1);art('amarra',29.8,6.08,0,'meio');art('rede',35.5,6.22);art('cunho',38.4,6.03,0,'meio');
crab(35.2,6,'guard',2.7);box(30.9,6);
trail([28.4,4.4],[29.6,5.48],[32.3,5.48],[37.9,5.48]);
// D — finish work apron after a boat, checkpoint in the middle of safe deck.
boat(42.2);deck(45,56,6);mark('checkpoint',46,6);o('checkpoint',46.5,6.18);
art('palma',45.9,6.08,1);art('costa',49.4,9.5);art('guincho',51,6.08,0);art('carga',52.6,6.15,1);art('festao',53.4,6.15);
box(48.3,6);crab(53.6,6,'patrol',1.1);
trail([39.7,5.15],[41.1,5.9],[42.2,6.3],[44,5.2],[45.8,5.45],[47.6,5.48],[51.2,5.48],[55.4,5.43]);
// E — reprise, optional high roof ending with reward; exit is a long safe deck.
deck(57,70,5);deck(59,64,2);art('casa',66.2,5.13,1);art('rede',61.15,2.17);art('festao',62.1,2.18,1);art('trava',61.4,2.2);art('folhas',58.3,5.15);art('amarra',68.7,5.06,0,'meio');
wall(60.65,2,2);gem(62.8,1.35);box(65.3,5);mark('fim',68,5);o('fim',68.5,5.14);
trail([56.5,4.2],[57.5,4.4],[60,4.48],[63.6,4.45],[66.6,4.48],[67.5,4.48],[59.3,1.4]);
for(const [i,x] of [1,9,16,23,32,38,46,54,62,68].entries())art('recife',x,9.2+i%3*.2,i%2);
for(const [i,x] of [6,18,26,36,42,53,65].entries())o('peixe',x,8.22+i%2*.2,'meio',i%2);
const setores=[['Pátio da Oficina',7,4.5],['Bancada das Redes',21,4],['Depósito do Vigia',34,4.6],['Cais de Reparos',48,4.6],['Telhado dos Mestres',62,3.9]].map(([nome,x,y])=>({nome,x,y}));
const p={...base,config:{...base.config,slug:'m1_1_3',nome:'Costa dos Pescadores · 1-3',desc:'Oficina das Redes — rodada artística 01'},fases:[{designVersion:4,nome:'1-3 · Oficina das Redes',cols,rows,setores,camadas:Object.fromEntries(Object.entries(camadas).map(([k,v])=>[k,v.map(r=>r.join(''))])),marcadores,objetos,camera:{zoom:1,x:.44,y:.67,vertical:'horizonte'},zonasCamera:[{nome:'Bancada',x:15,y:0,w:13,h:10,cx:21,cy:4,fixa:false,camera:{zoom:.95,x:.43,y:.65,vertical:'pousos'}},{nome:'Depósito',x:29,y:0,w:10,h:10,cx:34,cy:4.5,fixa:false,camera:{zoom:1.03,x:.42,y:.67,vertical:'horizonte'}},{nome:'Telhado',x:57,y:0,w:13,h:10,cx:63,cy:4,fixa:false,camera:{zoom:.94,x:.42,y:.64,vertical:'pousos'}}]}]};
fs.writeFileSync(path.join(__dirname,'1-3.json'),JSON.stringify(p,null,1)+'\n');

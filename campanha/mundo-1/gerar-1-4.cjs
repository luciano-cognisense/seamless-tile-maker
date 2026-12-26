// Open-water rhythm: observe, cross, rest, then combine moving platforms and jets.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=80,rows=10;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=7?'~':'.'))]));
const objetos=[],marcadores=[];
const o=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0,z='atras')=>o('enseada_'+id,x,y,z,f);
const deck=(a,b,y)=>{c.frente[y].fill('=',a,b);for(let x=a;x<b;x+=3)for(let r=y+1;r<rows;r++)c.fundo[r][x]='|'};
const mark=(tipo,x,y)=>marcadores.push({tipo,c:x,r:y-1});
const trail=(...pts)=>pts.forEach(([x,y])=>o('moeda',x,y));
const gem=(x,y)=>{o('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y))};
const jet=(x,y,w,h,safe,warn,active)=>o('cv_hazard',x,y,'frente',0,{hazardWidth:w,hazardHeight:h,hazardSafe:safe,hazardWarn:warn,hazardActive:active,hazardTrigger:'always'});
const mover=(x,y,range,period)=>o('cv_moving',x,y,'frente',0,{moveAxis:'x',moveRange:range,movePeriod:period,moveTrigger:'always'});
const boat=x=>{const g='mare_'+x;o('enseada_coral',x,7.83,'atras',1,{g,hit:{kind:'oneway',w:3.15,h:.15,x:-.03,y:-.7}});o('enseada_espuma',x,7.78,'frente',1,{g})};
// A: open pier and first low jet; safe observation space on both sides.
deck(0,15,6);mark('inicio',1,6);art('mercado',2.5,6.1,1);art('guincho',6,6.1);art('amarra',8,6.06,0,'meio');
o('cv_nilo',3.6,5.15);o('cv_caixa',5.1,6);jet(10.4,6,1.25,1.55,3.8,1.2,1.35);
trail([2.5,5.4],[4.7,5.4],[7.9,5.4],[9.2,5.35],[12,5.35],[14,5.4]);
// B: first calm transport, landing on rock-backed pier.
boat(17.2);deck(20,28,5);art('costa',23,9.6,1);art('rede',23.1,5.15);art('flutuador',25.6,5.18);o('cv_caixa',26,5);
trail([15.7,5.8],[17.2,6.5],[18.6,5.8],[20.6,4.45],[22,4.45],[24,4.45],[27,4.45]);
// C: horizontal ferry crosses wider water; wait on generous decks.
mover(29.6,5.15,6,7);deck(37,47,5);mark('checkpoint',39,5);o('checkpoint',39.5,5.14);
art('guincho',42,5.1,1);art('trava',41.7,5.19);art('festao',43,5.2);art('amarra',37.6,5.08,0,'meio');o('cv_caixa',45,5);
trail([27.7,4.45],[30,4.45],[36,4.45],[37.5,4.45],[40.6,4.45],[43.5,4.45],[46,4.45]);
// D: rhythm of two vent platforms with a safe island between; optional high prize.
deck(48,57,6);jet(51,6,1.5,2.1,3.2,1.1,1.6);deck(53,56,3);gem(54.5,2.33);art('amarra',49,6.08,0,'meio');art('rede',54.7,6.14,1);
deck(58,65,5);jet(61.2,5,1.25,1.75,4.4,1,1.4);art('trava',63.8,5.18);o('cv_caixa',64,5);
trail([47.5,4.6],[48.6,5.45],[53,5.4],[55.5,5.4],[57.5,4.5],[58.5,4.45],[63,4.45],[64.5,4.45]);
// E: coast shelter and exit; optional crystal on lookout.
boat(67);deck(70,80,6);deck(72,76,3);gem(74,2.36);art('costa',75,9.45);art('palma',70.7,6.08);art('casa',77,6.1,1);art('festao',73,3.2);o('cv_caixa',71.5,6);mark('fim',78,6);o('fim',78.5,6.14);
trail([65.5,5.1],[67,6.4],[69,5.3],[70.6,5.45],[72.5,5.45],[75.5,5.45],[77.5,5.45],[73,2.4]);
for(const [i,x] of [4,12,21,26,34,39,46,55,63,71,78].entries())art('recife',x,9.2+i%2*.45,i%2);
for(const [i,x] of [11,18,31,36,50,60,67,76].entries())o('peixe',x,8.35+i%2*.3,'meio',i%2);
Object.assign(p.config,{slug:'m1_1_4',nome:'Costa dos Pescadores · 1-4',desc:'Baía das Marés — rodada artística 01',bg:['#62b8d3','#287da7']});
p.fases=[{designVersion:4,nome:'1-4 · Baía das Marés',cols,rows,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),objetos,marcadores,setores:[['Píer dos Jatos',8,5],['Recife da Espuma',22,5],['Travessia da Balsa',33,5],['Ilhas das Marés',57,5],['Abrigo da Costa',74,5]].map(([nome,x,y])=>({nome,x,y})),camera:{zoom:1,x:.43,y:.67,vertical:'horizonte'},zonasCamera:[{nome:'Balsa',x:27,y:0,w:20,h:10,cx:33,cy:5,fixa:false,camera:{zoom:.92,x:.45,y:.66,vertical:'pousos'}},{nome:'Jatos',x:48,y:0,w:18,h:10,cx:57,cy:4,fixa:false,camera:{zoom:1.02,x:.42,y:.65,vertical:'pousos'}}]}];
fs.writeFileSync(path.join(__dirname,'1-4.json'),JSON.stringify(p,null,1)+'\n');

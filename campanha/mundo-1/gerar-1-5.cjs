// Follow the shore into a limestone gallery, then optionally mine into an annex.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=76,rows=12,seam=56;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill('.'))]));
const objetos=[],marcadores=[];
const o=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0)=>o(id,x,y,'atras',f);
const floor=(a,b,y)=>{for(let r=y;r<rows;r++)c.frente[r].fill('R',a,b)};
const shelf=(a,b,y)=>c.frente[y].fill('=',a,b);
const mark=(tipo,x,y)=>marcadores.push({tipo,c:x,r:y-1});
const trail=(...pts)=>pts.forEach(([x,y])=>o('moeda',x,y));
const gem=(x,y)=>{o('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y))};
const box=(x,y)=>o('cv_caixa',x,y);
const rock=(a,b,y0,y1)=>{for(let y=y0;y<y1;y++)c.fundo[y].fill('R',a,b)};
// A: the local ore is visible above the entry; rightward path is always open.
floor(0,14,8);shelf(5,9,6);rock(0,3,0,5);rock(10,14,0,3);
art('luz_gruta',7,2.6,0);art('luz_rocha',2.6,8,0);art('enseada_folhas',4.2,8.12);art('luz_cristal',10.3,7.8);
mark('inicio',1,8);o('cv_nilo',3.1,7.15);o('cv_ore',7,5.35);box(10.6,8);
trail([2.5,7.45],[4.3,7.45],[5.6,5.4],[8.3,5.4],[11.6,7.45],[13.3,7.45]);
// B: mining workbench; approachable from either direction.
floor(15,27,7);rock(15,27,0,3);art('luz_gruta',21,2.8,1);art('luz_pedra',15.8,7.04);art('enseada_guincho',20,7.1,1);art('luz_caixa',23.8,7.06);art('luz_cristal',26.1,6.9);
o('cv_inventor',19.0,7);box(24.2,7);shelf(22,26,4);gem(24,3.34);
trail([14.5,6.2],[15.5,6.45],[17.2,6.45],[20.8,6.45],[25.6,6.45],[26.5,6.45]);
// C: pressure plate opens a short optional niche; high route skips the gate.
floor(28,42,8);rock(28,42,0,3);shelf(31,37,5);art('luz_gruta',34,3,0);art('luz_cristal',29.5,7.95);art('luz_pedra',39.5,8.08,1);
o('cv_plate',30,8,'frente',0,{channel:'nicho',plateActor:'player',plateHold:6});
o('cv_shutter',34.5,8,'frente',0,{channel:'nicho',signalChannels:['nicho'],signalMode:'any',signalCount:1,hit:{kind:'solid',w:.64,h:2.5,x:0,y:-1.25}});
box(36.5,8);o('enseada_siri',39.6,8.08,'frente',0,{patrol:{mode:'patrol',radius:1.1,speed:1.1,pause:.6}});
mark('checkpoint',28,8);o('checkpoint',28.5,8.14);
trail([27.5,7.05],[29.5,7.45],[31.5,7.45],[33,7.45],[36,7.45],[40.5,7.45],[32,4.4],[35.5,4.4]);
// D: geode conceals the optional cave; leave a separate upper bypass and exit.
floor(43,56,7);rock(43,52,0,2);shelf(44,49,5);art('luz_cristal',44,6.9);art('luz_pedra',50.3,7.05);art('enseada_folhas',53,7.12);
o('cv_geode',47.5,7,'frente',0,{uid:'enseada:pearl',breakable:true,hit:{kind:'solid',w:.7,h:.8,x:0,y:-.4}});
box(52,7);mark('fim',54,7);o('fim',54.5,7.14);
trail([42.5,6.3],[43.5,6.45],[45,4.4],[48.4,4.4],[50,6.4],[53.5,6.45]);
// E: hidden limestone chamber, with a loop including a low exit and shelf rewards.
floor(seam,cols,8);rock(seam,cols,0,3);rock(seam,58,3,8);rock(74,cols,3,8);shelf(61,65,6);shelf(67,71,4);shelf(71,74,6);
art('luz_pedra',60.2,8.06);art('luz_cristal',64,7.7);art('luz_cristal',68.8,3.65);art('luz_cristal',72,7.8,1);gem(69,3.35);box(65.5,8);
trail([59.6,7.45],[61.6,5.4],[63.5,5.4],[66,5.0],[67.5,3.4],[70,3.4],[72,5.4],[73,7.45]);
Object.assign(p.config,{slug:'m1_1_5',nome:'Costa dos Pescadores · 1-5',desc:'Gruta das Marés — rodada artística 01',bg:['#244b58','#556d6d'],par:{...p.config.par,seed:13},cap:{...p.config.cap,main:'#708d78',lo:'#466655',out:'#263d38'}});
p.fases=[{designVersion:4,nome:'1-5 · Gruta das Marés',cols,rows,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),objetos,marcadores,setores:[['Veio de Calcário',7,6],['Bancada do Inventor',20,6],['Galeria das Placas',35,6],['Rocha da Pérola',48,5],['Câmara Secreta',66,5]].map(([nome,x,y])=>({nome,x,y})),gruta:{seam,entrada:{x:47.5,y:7},retorno:{x:49.2,y:7},destino:{x:59,y:8},saida:{x:73.5,y:8},requires:{tools:['pickaxe']}},camera:{zoom:1,x:.44,y:.65,vertical:'pousos'},zonasCamera:[{nome:'Bancada',x:15,y:0,w:12,h:12,cx:21,cy:6,fixa:false,camera:{zoom:1.04,x:.42,y:.67,vertical:'pousos'}},{nome:'Câmara Secreta',x:56,y:0,w:20,h:12,cx:66,cy:6,fixa:false,camera:{zoom:.93,x:.44,y:.63,vertical:'pousos'}}]}];
fs.writeFileSync(path.join(__dirname,'1-5.json'),JSON.stringify(p,null,1)+'\n');

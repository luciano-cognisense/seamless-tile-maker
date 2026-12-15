// 1-2. Tiles are reserved for walkways; rock, bridge and tower are whole sprites.
const fs=require('fs'),dir=__dirname+'/../../../enseada/';
const p=require(dir+'travessia.json'),cols=72,rows=25;
Object.assign(p.config,{slug:'m1_farol',nome:'Costa dos Pescadores · O Caminho do Farol',farol:true,bg:['#4664a2','#de7062'],desc:'Escalada das falésias ao entardecer.'});
const setores=[['Vila do Poente',8,19.5],['Guindaste da Falésia',21,15.5],['Gruta de Cristal',31,15.1],['Ponte Suspensa',43,13],['Cais das Alturas',54,11],['Lanterna do Farol',64,4.5]].map(([nome,x,y])=>({nome,x,y}));
const camadas={},marcadores=[],objetos=[];
p.fases=[{designVersion:2,zonasCamera:[{nome:'Lanterna do Farol',x:63,y:0,w:9,h:7.5,cx:65,cy:3.25,fixa:true,camera:{zoom:1.08,x:.44,y:.61,vertical:'pousos'}}],camera:{zoom:1,x:.44,y:.61,vertical:'pousos'},nome:'O Caminho do Farol',cols,rows,setores,camadas,marcadores,objetos}];
for(const k of ['frente','fundo','agua'])camadas[k]=Array.from({length:rows},(_,y)=>Array(cols).fill(k==='agua'&&y>=22?'~':'.'));
const place=(id,x,y,z='meio',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0,z='atras')=>place('luz_'+id,x,y,z,f);
const mark=(tipo,c,y)=>marcadores.push({tipo,c,r:y-1});
function coins(...pts){for(const [x,y] of pts)place('moeda',x,y,'frente')}
function gem(x,y){place('cv_cristal',x,y,'frente');mark('segredo',Math.floor(x),Math.ceil(y))}
function deck(x,y,n){camadas.frente[y].fill('=',x,x+n)}
function path(id,x,y,w,f=0,z='meio'){
 place('luz_'+id,x+w/2,y,z,f,{hit:{kind:'oneway',w,h:.15,x:0,y:.075}});
}
function rock(x,y,w=5,f=0){
 path(w===5?'rocha':'ponta',x,y,w,f);
 if(y<19)art(w===5?'pedra':'base',x+w/2,y+(w===5?3.63:4.21),0)
}
function hoist(x,bottom,travel,period){
 const g='lift_'+x;place('luz_grua',x+1,bottom-travel+.08,'meio',0,{g});
 place('cv_elevador',x,bottom,'frente',0,{g,travel,period});
 place('luz_viga',x,bottom-travel-1.7,'frente',0,{g});
}
function support(x,y){for(let j=y+1;j<rows;j++)camadas.fundo[j][x]='|'}
mark('inicio',1,21);
rock(0,21);art('casa',1.85,21.15);art('jardim',4.01,21.09);
rock(6,20,4,1);art('jardim',7.18,20.15,1);place('enseada_amarra',9.29,20.05,'frente');
path('ponte',10,20,5,0,'frente');
rock(15,19,4);place('enseada_peixes',16.08,19.15,'frente');
coins([3.28,20.52],[4.68,19.63],[5.65,18.97],[6.67,19.4],[8.36,19.44],[10.5,19.5],[11.5,18.34],[13.5,18.34],[14.78,18.92],[16.55,18.46],[18.23,18.42]);
gem(12.5,17.77);
hoist(21,19,4,6);rock(23,15);art('casa',25.66,15.12,1);art('jardim',27.29,15.1);
coins([19.62,17.95],[21,17.15],[21,16.21],[21,15.21],[22.58,14.21],[23.66,14.34],[25.24,14.45]);
// A drop-through reveals a second route inside the arch. Both exits rejoin the checkpoint.
path('gruta',29,14,6,0,'atras');deck(26,17,3);deck(30,18,4);deck(35,16,2);
support(26,17);support(28,17);support(30,18);support(33,18);support(36,16);
art('cristal',30.42,18.05,1,'meio');art('cristal',33.57,18.08,0,'meio');
place('enseada_rede',31.5,18.17,'frente');art('jardim',30.04,14.09,1);
coins([27.42,14.41],[28.4,13.44],[29.58,13.25],[31.32,13.45],[32.53,13.45],[33.72,13.45],[28.31,16.49],[29.27,16.79],[30.68,17.21],[33.44,16.78],[34.43,15.9],[35.61,15.4]);
gem(32,17.27);
rock(35,14,4,1);mark('checkpoint',37,14);place('checkpoint',37.47,14.13,'frente');
path('ponte',39,14,5,0,'frente');rock(45,15,4);
art('jardim',46.08,15.12);place('enseada_guincho',47.49,15.1,'meio',1);
coins([36.7,13.46],[38.72,13.46],[40.24,13.38],[41.5,13.33],[42.76,13.38],[44.27,13.05],[45.8,14.41],[48.6,14.47]);
hoist(51,15,4,5.4);rock(53,11,5,1);art('jardim',54.87,11.18);art('casa',56.35,11.08);
coins([49.31,13.86],[51,13.37],[51,12.39],[51,11.42],[52.44,10.62],[53.67,10.42],[55.08,10.45],[56.72,10.45],[57.79,9.48],[59.95,9.64],[60.97,10.55]);
gem(58.92,9.16);
rock(60,12,4);art('jardim',61.5,12.09,1);
deck(64,12,6);support(64,12);support(66,12);support(69,12);
for(const y of [12,8])art('sala',67,y,+(y===8));
art('lanterna',67,4);deck(64,10,3);deck(67,8,3);deck(64,6,3);deck(64,4,6);
place('fim',68.86,4.14,'frente');mark('fim',69,4);
coins([62.64,11.48],[63.53,10.62],[64.46,9.54],[66.01,9.46],[67.29,7.54],[68.53,7.45],[65.96,5.42],[65.02,5.42],[66.48,3.48],[67.78,3.48]);
// Marked crates are distinct from background cargo. Coordinates are at deck height.
place('cv_ore',41.38,9.64,'frente');place('cv_nilo',2.55,19.6,'frente');
place('enseada_siri',66.45,12.09,'frente');mark('inimigo',66,12);
const crates=[[3.35, 21], [9.95, 20], [17.7, 19], [24.6, 15], [31.12, 18], [42.7, 14], [56.5, 11], [68.9, 8]];
for(const [x,y] of crates)place('cv_caixa',x,y,'frente');
// Leave breathing room around objectives. Retain coin cues at the edge of jumps.
for(let i=objetos.length-1;i>=0;i--){
 const o=objetos[i];
 if(o.id==='moeda'&&(crates.some(([x,y])=>Math.abs(x-o.x)<.76&&Math.abs(y-.4-o.y)<.68)||
   objetos.some(a=>a.id==='cv_cristal'&&Math.hypot(a.x-o.x,a.y-o.y)<1.15)||
   objetos.slice(0,i).some(a=>a.id==='moeda'&&Math.hypot(a.x-o.x,a.y-o.y)<1.11)))objetos.splice(i,1);
}
for(const k in camadas)camadas[k]=camadas[k].map(r=>r.join(''));
objetos.find(o=>o.id==='enseada_siri'&&o.x===66.45).patrol={"mode":"guard","radius":1.5,"speed":2.2,"pause":0,"sense":3.2};
fs.writeFileSync(dir+'farol.json',JSON.stringify(p,null,1)+'\n');

// A working port: teach temporal signals, then reversible machinery.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=86,rows=10;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=7?'~':'.'))]));
const objetos=[],marcadores=[];
const o=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0,z='atras')=>o('enseada_'+id,x,y,z,f);
const deck=(a,b,y)=>{c.frente[y].fill('=',a,b);for(let x=a;x<b;x+=3)for(let r=y+1;r<rows;r++)c.fundo[r][x]='|'};
const mark=(tipo,x,y)=>marcadores.push({tipo,c:x,r:y-1});
const trail=(...pts)=>pts.forEach(([x,y])=>o('moeda',x,y));
const box=(x,y)=>o('cv_caixa',x,y);
const gem=(x,y)=>{o('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y))};
const target=(x,y,channel,switchMode,duration)=>o('cv_target',x,y,'frente',0,{channel,switchMode,duration});
const gate=(x,y,channel)=>o('cv_shutter',x,y,'frente',0,{channel,signalChannels:[channel],signalMode:'any',signalCount:1,hit:{kind:'solid',w:.64,h:2.5,x:0,y:-1.25}});
const lift=(x,y,axis,range,period,channel)=>o('cv_moving',x,y,'frente',0,{moveAxis:axis,moveRange:range,movePeriod:period,moveTrigger:'channel',channel,signalChannels:[channel],signalMode:'any',signalCount:1});
const jet=(x,y,channel)=>o('cv_hazard',x,y,'frente',0,{hazardWidth:1.25,hazardHeight:2.1,hazardSafe:3,hazardWarn:1.2,hazardActive:1.5,hazardTrigger:'channel',channel,signalChannels:[channel],signalMode:'any'});
// First timed gate on safe deck. Upper route over gate is deliberate fallback.
deck(0,17,6);deck(11,15,3);mark('inicio',1,6);art('carga',2.6,6.1,1);art('guincho',6.7,6.08,1);art('trava',13.8,3.16);art('amarra',16.3,6.03,0,'meio');
o('cv_nilo',3.2,5.15);o('cv_stone',4.2,5.65);target(8.2,5.38,'comporta', 'timed',4);gate(11.5,6,'comporta');box(13.2,6);gem(13,2.35);
trail([2.3,5.45],[5,5.45],[6.4,5.45],[9.8,5.45],[12.5,5.45],[14.8,5.45],[16.5,5.45]);
// Signal at loading dock moves ferry; a lower intermediate boat prevents softlock.
deck(18,29,5);art('guincho',20.8,5.1);art('rede',23.2,5.16);art('flutuador',26.7,5.16);target(26,4.42,'balsa','toggle',4);lift(30.4,5.1,'x',6,7,'balsa');
const g='correnteza';o('enseada_coral',34.4,7.83,'atras',0,{g,hit:{kind:'oneway',w:3.15,h:.15,x:-.03,y:-.7}});o('enseada_espuma',34.4,7.78,'frente',0,{g});
deck(38,49,5);box(22.1,5);box(41,5);mark('checkpoint',39,5);o('checkpoint',39.5,5.14);art('costa',42,9.6);art('guincho',44.3,5.1,1);art('carga',46.8,5.16,0);art('festao',45.3,5.15);
trail([17.6,4.5],[18.7,4.45],[21,4.45],[24,4.45],[27.8,4.45],[31,4.5],[34.3,6.4],[37,4.8],[38.5,4.45],[42.5,4.45],[47.5,4.45]);
// Reuse timed signals for environmental suppression; clear approach and rest.
deck(50,62,6);target(52.6,5.4,'valvula','timed',5);jet(56.5,6,'valvula');art('amarra',50.8,6.07);art('rede',60,6.17);box(60.5,6);
trail([49.6,5.4],[51,5.45],[54.2,5.45],[58.4,5.45],[61.2,5.45]);
// Final loading hoist, toggle reverses state; optional upper reward; stairs to finish.
deck(63,74,5);deck(68,72,2);art('guincho',65.5,5.12,1);art('trava',70.4,2.18);target(65,4.4,'guincho','toggle',4);lift(67,4.85,'y',-3,6,'guincho');gem(70,1.35);box(72.9,5);
deck(76,86,6);art('casa',80,6.12,0);art('amarra',77,6.04);art('festao',82,3.1);o('enseada_siri',81.8,6.08,'frente',0,{patrol:{mode:'guard',radius:1.5,speed:1.4,sense:2.8,hearing:4,pause:.5}});box(77.5,6);mark('fim',84,6);o('fim',84.5,6.14);
trail([62.5,4.4],[63.5,4.45],[66,4.45],[69,4.45],[73.5,4.45],[75,5.2],[76.5,5.45],[79,5.45],[83.5,5.45],[69,1.4],[71.2,1.4]);
for(const [i,x] of [4,13,23,32,40,49,59,69,78,84].entries())art('recife',x,9.2+i%2*.4,i%2);
for(const [i,x] of [9,19,35,46,52,64,75].entries())o('peixe',x,8.3+i%2*.3,'meio',i%2);
Object.assign(p.config,{slug:'m1_1_6',nome:'Costa dos Pescadores · 1-6',desc:'Cais da Correnteza — primeira rodada',bg:['#3d869b','#165869']});
p.fases=[{designVersion:4,nome:'1-6 · Cais da Correnteza',cols,rows,objetos,marcadores,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),setores:[['Comporta do Armazém',8,5],['Balsa de Carga',27,5],['Pátio dos Guindastes',43,5],['Válvula da Correnteza',56,5],['Guincho das Redes',69,4],['Cais de Vigia',81,5]].map(([nome,x,y])=>({nome,x,y})),camera:{zoom:1,x:.43,y:.67,vertical:'horizonte'},zonasCamera:[{nome:'Balsa',x:24,y:0,w:16,h:10,cx:32,cy:5,fixa:false,camera:{zoom:.94,x:.43,y:.65,vertical:'pousos'}},{nome:'Guincho',x:63,y:0,w:12,h:10,cx:69,cy:4,fixa:false,camera:{zoom:.95,x:.43,y:.63,vertical:'pousos'}}]}];
fs.writeFileSync(path.join(__dirname,'1-6.json'),JSON.stringify(p,null,1)+'\n');

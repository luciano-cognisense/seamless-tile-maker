// The old tidal fort: synthesis in two challenge clusters separated by a refuge.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=92,rows=12;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=9?'~':'.'))]));
const objetos=[],marcadores=[];
const o=(id,x,y,z='frente',f=0,extra={})=>objetos.push({id,x,y,z,f,...extra});
const art=(id,x,y,f=0,z='atras')=>o(id,x,y,z,f);
const rock=(a,b,y)=>{for(let r=y;r<rows;r++)c.frente[r].fill('R',a,b)};
const deck=(a,b,y)=>{c.frente[y].fill('=',a,b);for(let x=a;x<b;x+=3)for(let r=y+1;r<Math.min(rows,y+4);r++)c.fundo[r][x]='|'};
const mark=(tipo,x,y)=>marcadores.push({tipo,c:x,r:y-1});
const trail=(...pts)=>pts.forEach(([x,y])=>o('moeda',x,y));
const box=(x,y)=>o('cv_caixa',x,y);
const gem=(x,y)=>{o('cv_cristal',x,y);mark('segredo',Math.floor(x),Math.ceil(y))};
const sw=(x,y,channel,switchMode='permanent',duration=6)=>o('cv_target',x,y,'frente',0,{channel,switchMode,duration});
const gate=(x,y,channels,mode,count=1)=>o('cv_shutter',x,y,'frente',0,{channel:channels[0],signalChannels:channels,signalMode:mode,signalCount:count,hit:{kind:'solid',w:.64,h:2.5,x:0,y:-1.25}});
const jet=(x,y,channel=null)=>o('cv_hazard',x,y,'frente',0,{hazardWidth:1.4,hazardHeight:2.15,hazardSafe:3.2,hazardWarn:1.15,hazardActive:1.45,hazardTrigger:channel?'channel':'always',...(channel?{channel,signalChannels:[channel]}:{})});
const crab=(x,y,mode,radius)=>o('enseada_siri',x,y+.09,'frente',0,{patrol:{mode,radius,speed:1.5,pause:.5,sense:3,hearing:4.5}});
// Gatehouse: supplies and recap of fragile walls; no enemy next to spawn.
rock(0,17,7);art('luz_torre',2.3,7.12);art('enseada_arco',5,7.15);art('enseada_amarra',9.6,7.04,0,'meio');mark('inicio',1,7);o('cv_nilo',3.4,6.15);o('cv_stone',5.4,6.65);o('cv_fragile',10.5,7,'frente',0,{strength:2,hit:{kind:'solid',w:.65,h:1.25,x:0,y:-.625}});box(13.7,7);crab(15.5,7,'guard',.9);
trail([2.5,6.45],[4.3,6.45],[6.5,6.45],[8.4,6.45],[12.2,6.45],[16,6.45]);
// Sluice: timed suppression and upper ramp.
rock(18,32,6);art('luz_pedra',19,6.04);art('enseada_guincho',22.3,6.12,1);sw(23.6,5.42,'eclusa','timed',5);jet(27,6,'eclusa');deck(28,31,3);gem(29.5,2.35);box(30.6,6);
trail([17.5,5.5],[18.8,5.45],[21,5.45],[25.1,5.45],[29.4,5.45],[31.3,5.45]);
// Wide gap with moving bridge and intermediate anchored platform.
o('cv_moving',33.5,6,'frente',0,{moveAxis:'x',moveRange:6,movePeriod:7,moveTrigger:'always'});deck(36,39,8);rock(41,53,6);mark('checkpoint',43,6);o('checkpoint',43.5,6.14);art('luz_torre',45.5,6.1,1);art('enseada_carga',48.2,6.1);art('enseada_festao',50,6.15);box(49,6);
trail([32.5,5.4],[34.5,5.4],[37.5,7.4],[40.5,5.7],[42,5.45],[46.5,5.45],[51,5.45]);
// E circuit: timed impact plus pressure plate; alternate high passage.
rock(54,68,5);deck(62,66,2);art('enseada_amarra',55,5.05,0,'meio');art('enseada_guincho',59.2,5.12);sw(57.4,4.42,'selo','timed',8);o('cv_plate',60.2,5,'frente',0,{channel:'placa',plateActor:'player',plateHold:6});gate(63.2,5,['selo','placa'],'all');box(66.4,5);
trail([53.5,4.4],[54.8,4.45],[56,4.45],[59,4.45],[61.6,4.45],[65.4,4.45],[67.3,4.45]);
// Exterior ramparts: last environmental challenge and rest before boss.
rock(69,78,6);art('luz_pedra',70.4,6.1);art('enseada_trava',73.6,6.15);jet(73.5,6);crab(76.6,6,'patrol',.9);box(70.3,6);
rock(79,92,5);deck(81,85,2);gem(83,1.35);art('luz_torre',81,5.1);art('enseada_arco',88.2,5.15,1);art('enseada_festao',85,2.1);box(86.2,5);mark('fim',90,5);o('fim',90.5,5.14);
trail([68.5,5.4],[69.8,5.45],[71.5,5.45],[75.1,5.45],[77.5,5.45],[78.5,4.5],[79.9,4.45],[82.5,4.45],[85,4.45],[89,4.45],[82,1.4]);
Object.assign(p.config,{slug:'m1_1_8',nome:'Costa dos Pescadores · 1-8',desc:'Portão das Marés — primeira rodada',bg:['#596e8f','#285268']});p.fases=[{designVersion:4,nome:'1-8 · Portão das Marés',cols,rows,objetos,marcadores,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),setores:[['Arco dos Pescadores',8,6],['Eclusa da Muralha',25,5],['Ponte do Portão',36,6],['Refúgio das Sentinelas',47,5],['Selos das Marés',61,4],['Muralha do Guardião',83,4]].map(([nome,x,y])=>({nome,x,y})),camera:{zoom:1,x:.43,y:.65,vertical:'pousos'},zonasCamera:[{nome:'Ponte',x:31,y:0,w:15,h:12,cx:38,cy:6,fixa:false,camera:{zoom:.94,x:.45,y:.64,vertical:'pousos'}},{nome:'Muralha',x:79,y:0,w:13,h:12,cx:86,cy:4,fixa:false,camera:{zoom:1.04,x:.43,y:.63,vertical:'pousos'}}]}];
fs.writeFileSync(path.join(__dirname,'1-8.json'),JSON.stringify(p,null,1)+'\n');

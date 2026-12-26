// Exposed ascending limestone terrace: optional circuits are progressively E, OU, N de M.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/travessia.json')),cols=78,rows=21;
const c=Object.fromEntries(['frente','fundo','agua'].map(k=>[k,Array.from({length:rows},(_,r)=>Array(cols).fill(k==='agua'&&r>=19?'~':'.'))]));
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
const move=(x,y,axis,range,period,channels,mode,count=1)=>o('cv_moving',x,y,'frente',0,{moveAxis:axis,moveRange:range,movePeriod:period,moveTrigger:'channel',channel:channels[0],signalChannels:channels,signalMode:mode,signalCount:count});
// A: foot of cliff, permanent switch + player plate makes AND.
rock(0,17,16);deck(12,16,13);mark('inicio',1,16);art('luz_casa',3.4,16.08,1);art('luz_jardim',5.8,16.1);art('enseada_festao',6,13.2);o('cv_nilo',3.2,15.15);o('cv_stone',5.1,15.65);sw(8.3,15.42,'sul');
o('cv_plate',10.8,16,'frente',0,{plateActor:'player',plateHold:8,channel:'norte'});gate(13.4,16,['sul','norte'],'all');box(15,16);gem(14.5,12.35);
trail([2.5,15.45],[4.2,15.45],[6.2,15.45],[9.4,15.45],[12,15.45],[15.7,15.45],[13,12.4]);
// B: switch on either bank activates OR platform. Rock steps give alternate recovery.
rock(18,28,14);art('luz_pedra',19.5,14.04);art('enseada_guincho',22,14.08,1);art('enseada_amarra',27,14.05,0,'meio');sw(24.7,13.42,'poente','toggle');box(21.2,14);
rock(31,35,15);move(29.1,13.95,'x',6,8,['poente','nascente'],'any');
rock(37,47,12);sw(39.5,11.42,'nascente','toggle');art('luz_jardim',40.8,12.08);art('enseada_festao',44,12.2);art('luz_torre',45.5,12.1,1);mark('checkpoint',38,12);o('checkpoint',38.5,12.16);box(42,12);
trail([17.5,13.7],[18.8,13.45],[23,13.45],[26.8,13.45],[28.5,13.5],[32.5,14.4],[34.3,14.4],[36,12.5],[37.6,11.45],[40.8,11.45],[46,11.45]);
// C: two of three channels. Shelf bypass, reward beyond lower gate.
rock(48,65,10);deck(57,62,7);art('luz_pedra',50.2,10.08);art('enseada_amarra',51.7,10.06);art('enseada_rede',60.6,7.17);art('enseada_festao',61,7.16);
sw(51.6,9.43,'brisa','permanent');sw(54.2,9.43,'vento','toggle');sw(56.6,9.43,'rajada','timed',7);gate(59.8,10,['brisa','vento','rajada'],'count',2);box(62.6,10);gem(60,6.36);
trail([47.6,9.7],[48.7,9.45],[50,9.45],[53,9.45],[55.5,9.45],[58,9.45],[61.3,9.45],[64,9.45],[58,6.4],[61.6,6.4]);
// D: exposed final ascent with a wind lookout and banner, no new rule.
rock(66,70,8);rock(71,78,6);art('enseada_folhas',66.7,8.1);art('enseada_amarra',69,8.05);art('luz_torre',74.8,6.06);art('enseada_festao',73,3.5,1);
o('enseada_siri',73,6.09,'frente',0,{patrol:{mode:'patrol',radius:1.05,speed:1.45,pause:.5,sense:2.6}});box(75.3,6);mark('fim',76,6);o('fim',76.5,6.14);
trail([65.5,7.7],[66.8,7.45],[69.4,7.45],[70.5,5.7],[71.6,5.45],[75.8,5.45]);
Object.assign(p.config,{slug:'m1_1_7',nome:'Costa dos Pescadores · 1-7',desc:'Encosta dos Ventos — primeira rodada',bg:['#9ab9d6','#386c82'],cap:{...p.config.cap,main:'#91a765',lo:'#557345',out:'#344c39'}});
p.fases=[{designVersion:4,nome:'1-7 · Encosta dos Ventos',cols,rows,objetos,marcadores,camadas:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.map(r=>r.join(''))])),setores:[['Terraço dos Dois Sinais',9,15],['Varanda do Poente',23,13],['Ponte dos Ventos',34,13],['Mirante do Nascente',42,11],['Galeria das Três Rajadas',56,9],['Cume das Velas',73,6]].map(([nome,x,y])=>({nome,x,y})),camera:{zoom:1,x:.43,y:.65,vertical:'pousos'},zonasCamera:[{nome:'Ponte',x:25,y:7,w:17,h:14,cx:34,cy:13,fixa:false,camera:{zoom:.93,x:.44,y:.65,vertical:'pousos'}},{nome:'Cume',x:65,y:0,w:13,h:15,cx:72,cy:6,fixa:false,camera:{zoom:1.03,x:.44,y:.63,vertical:'pousos'}}]}];
fs.writeFileSync(path.join(__dirname,'1-7.json'),JSON.stringify(p,null,1)+'\n');

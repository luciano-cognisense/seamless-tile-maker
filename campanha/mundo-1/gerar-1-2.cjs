// First production pass: reuse the Farol art vocabulary, but simplify the
// experimental circuit and intentionally separate the optional lower route.
const fs=require('node:fs'),path=require('node:path');
const p=structuredClone(require('../../enseada/farol.json'));const f=p.fases[0];
Object.assign(p.config,{slug:'m1_1_2',nome:'Costa dos Pescadores · 1-2',desc:'Caminho do Farol — rodada artística 01'});
f.nome='1-2 · Caminho do Farol';
f.objetos=f.objetos.filter(o=>!['cv_target','cv_shutter','cv_plate','cv_hazard','cv_moving','cv_ore'].includes(o.id));
const obj=(id,x,y,z='atras',flip=0,extra={})=>f.objetos.push({id,x,y,z,f:flip,...extra});
const old=(id,x)=>p.fases[0].objetos.find(o=>o.id===id&&Math.abs(o.x-x)<.01);
const move=(id,x,patch)=>{const o=old(id,x);if(!o)throw Error(id+' '+x);Object.assign(o,patch);};
// Single permanent signal on the optional lower path. It cannot block the
// cliff-top route, and a fresh stone supply is on the starting rock.
obj('cv_target',26.55,16.35,'frente',0,{channel:'gruta',switchMode:'permanent'});
obj('cv_shutter',31.75,18,'frente',0,{channel:'gruta',signalChannels:['gruta'],signalMode:'any',signalCount:1,hit:{kind:'solid',w:.64,h:2.5,x:0,y:-1.25}});
obj('cv_moving',57.6,10.1,'frente',0,{moveAxis:'x',moveRange:4,movePeriod:8,moveTrigger:'always'});
// Art composition: the village has one cluster, then exposed cliff/rope bridge,
// a cool crystal pocket and an isolated beacon. All additions are scenery.
obj('luz_jardim',.8,21.12,'atras',1);
obj('enseada_carga',7.15,20.08,'atras',1);
obj('enseada_festao',12.8,20.05,'atras');
obj('enseada_amarra',14.7,20.04,'meio',1);
obj('luz_caixa',18.2,19.06,'atras',0);
obj('luz_caixa',24.1,15.08,'atras',1);
obj('luz_cristal',29.4,17.5,'atras',0);
obj('luz_cristal',34.1,17.8,'atras',1);
obj('enseada_folhas',35.75,14.09,'atras');
obj('enseada_amarra',38.4,14.04,'meio');
obj('enseada_festao',41.5,14.05,'atras',1);
obj('luz_caixa',45.7,15.05,'atras',0);
obj('luz_torre',55.5,11.06,'atras',1);
obj('luz_jardim',63.15,12.07,'atras',0);
obj('enseada_amarra',64.38,12.07,'meio');
obj('enseada_flutuador',64.6,10.13,'atras');
obj('enseada_festao',67.1,8.18,'atras');
// Remove the duplicate hillside house where the lookout now stands.
// Add a broad landing cue for the short gap instead of the old timed signal.
f.objetos=f.objetos.filter(o=>!(o.id==='luz_casa'&&Math.abs(o.x-56.35)<.01));
move('cv_elevador',21,{period:7.2});
move('cv_elevador',51,{period:6.5});
move('enseada_siri',66.45,{patrol:{mode:'patrol',radius:1,speed:1.45,pause:.6,sense:2.6}});
f.setores=[['Vila do Poente',8,19.5],['Guindaste da Falésia',21,16],['Gruta de Cristal',31,15.5],['Ponte dos Ciprestes',43,13.7],['Mirante da Encosta',54,11.5],['Lanterna do Farol',66,4.5]].map(([nome,x,y])=>({nome,x,y}));
f.zonasCamera=[{nome:'Guindaste e gruta',x:19,y:9,w:16,h:16,cx:27,cy:16,fixa:false,camera:{zoom:.94,x:.43,y:.65,vertical:'pousos'}},{nome:'Mirante',x:49,y:6,w:14,h:16,cx:56,cy:12,fixa:false,camera:{zoom:.96,x:.45,y:.63,vertical:'pousos'}},{nome:'Lanterna do Farol',x:63,y:0,w:9,h:7.5,cx:65,cy:3.25,fixa:true,camera:{zoom:1.08,x:.44,y:.61,vertical:'pousos'}}];
fs.writeFileSync(path.join(__dirname,'1-2.json'),JSON.stringify(p,null,1)+'\n');
console.log('1-2: '+f.objetos.length+' objetos em '+f.setores.length+' setores');

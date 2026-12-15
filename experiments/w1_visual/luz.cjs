'use strict';
const assert=require('node:assert/strict');
const {paint,waterRuns}=require('../../enseada/luz.js');
const map=rows=>({rows:rows.length,cols:rows[0].length,L:{
 agua:Uint8Array.from(rows.join(''),v=>v==='~'?126:0),fundo:new Uint8Array(rows[0].length*rows.length)
},obj:[]});
const pools=map(['~~..~','~~~..','~~..~','...~~']);
assert.deepEqual(waterRuns(pools,0,4,0,3),[[0,2,0],[4,5,0],[2,3,1],[4,5,2],[3,4,3]]);
assert.deepEqual(waterRuns(pools,1,3,0,3),[[1,2,0],[2,3,1],[3,4,3]]);
assert.deepEqual(waterRuns(map(['..','..']),0,1,0,1),[]);
function record(lv){
 const log=[],calls={save:0,restore:0};
 const g=new Proxy({}, {get(target,key){
  return (...args)=>{
   assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v)));
   if(key in calls)calls[key]++;
   if(key==='createRadialGradient')log.push(args);
   if(key==='createRadialGradient'||key==='createLinearGradient')return {addColorStop(){}};
  };
 }});
 const snapshot=structuredClone(lv);
 paint(g,lv,0,0,48,lv.cols*48,lv.rows*48,.62,true);
 assert.deepEqual(lv,snapshot);assert.equal(calls.save,calls.restore);
 return log;
}
const mirror=map(['........','........','........','........']);
mirror.obj=[{id:'luz_sala',x:4,y:4}];
assert.equal(record(mirror)[0][0],4-1.16);
mirror.obj[0].f=1;
assert.equal(record(mirror)[0][0],4+1.16);
for(const name of ['farol','travessia']){
 const {camadas,objetos}=require('../../enseada/'+name+'.json').fases[0];
 const lv=map(camadas.agua);
 lv.obj=objetos;lv.L.fundo=Uint8Array.from(camadas.fundo.join(''),v=>v.charCodeAt(0));
 assert.ok(record(lv).length>=3);
}
console.log('Luz costeira · trechos de água, enquadramento, âncoras espelhadas e integridade das fases OK');

const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('../playtest.js'),C=require('../campanha/mundo-1/catalogo.js'),A=require('../campanha/mundo-1/audio.js');
for(const stage of C.stages){
 const p=require('../campanha/mundo-1/'+stage.id+'.json').fases[0],r=P.create(p);
 for(let i=0;i<120;i++){const before=A.snapshot(r);r.step(1/60,{right:i<10,jump:i===30});assert.ok(A.events(before,A.snapshot(r)).every(c=>c in A.cues));}
}
const r=P.create(require('../campanha/mundo-1/1-1.json').fases[0]),before=A.snapshot(r);
r.s.coins.add({id:'moeda'});r.s.coins.add({id:'cv_cristal'});r.s.broken.add({});r.s.launch=.16;r.s.checkpoint=true;
assert.deepEqual(A.events(before,A.snapshot(r)),['jump','coin','crystal','wood','checkpoint']);
assert.deepEqual(A.events(A.snapshot(r),A.snapshot(r)),[]);
r.s.won=true;assert.deepEqual(A.events(before,A.snapshot(r)),['victory']);
for(const f of ['costa-dos-pescadores.mp3','efeitos.mp3'])assert.ok(fs.statSync(require('node:path').join(__dirname,'../campanha/mundo-1/audio',f)).size>100000);
for(const [start,duration] of Object.values(A.cues))assert.ok(start>=0&&duration>0&&start+duration<=30);
console.log('Áudio: snapshots das nove fases, eventos, silêncio entre eventos e mídia OK.');

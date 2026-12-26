const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const map=require('../campanha/mapa/mapa.js');
const campaign=require('../campanha/mundo-1/catalogo.js');
assert.deepEqual(map.worlds.map(w=>w.id),[1,2,3,4,5,6,7,8]);
assert.deepEqual(map.stages.map(s=>s.id),campaign.stages.map(s=>s.id));
for(const p of [...map.worlds,...map.stages]) {
 assert(p.x>0&&p.x<100&&p.y>0&&p.y<100);
}
for(const stage of campaign.stages){
 assert.equal(map.playUrl(campaign,stage.id),'../../'+campaign.play(stage)+'&map=10');
 assert(fs.existsSync(path.join(__dirname,'../campanha/mundo-1',stage.id+'.json')));
}
assert.equal(map.playUrl(campaign,'2-1'),null);
assert.equal(map.embeddedPlayUrl(map.playUrl(campaign,'1-1')),'../../'+campaign.play(campaign.find('1-1'))+'&map=10&embed=1');
assert.equal(map.pointUrl(campaign,false,1),'#mundo-1');
for(const w of map.worlds.slice(1)) assert.equal(map.pointUrl(campaign,false,w.id),null);
for(const stage of campaign.stages) assert.equal(map.pointUrl(campaign,true,stage.id),map.playUrl(campaign,stage.id));
for(const art of ['mundo.webp','costa.webp']){
 const b=fs.readFileSync(path.join(__dirname,'../campanha/mapa',art));
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,12),'WEBP');
}
console.log('Mapa: oito mundos, nove pontos canônicos, links e duas artes válidos.');

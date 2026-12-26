const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/portao/pack.js'),P=require('../playtest.js'),C=require('../campanha/mundo-1/catalogo.js');
const phase=require('../campanha/mundo-1/1-8.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1p_'));
assert.equal(art.length,12);
assert.equal(new Set(art.map(o=>o.id)).size,4);
assert.equal(art.filter(o=>o.artPass==='m1-8-r2').length,3);
for(const o of art){
 assert(!o.hit&&!o.patrol&&o.z==='atras');
 assert(pack.itens.some(d=>d.id===o.id));
}
for(const name of [...pack.itens.map(d=>d.img),pack.panorama]){
 const b=fs.readFileSync(path.join(__dirname,'..',name));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const prior=structuredClone(phase),ids={m1p_torre:'luz_torre',m1p_arco:'enseada_arco',m1p_muralha:'luz_pedra',m1p_eclusa:'enseada_guincho'};
prior.objetos=prior.objetos.filter(o=>o.artPass!=='m1-8-r2');
for(const o of prior.objetos)if(ids[o.id])o.id=ids[o.id];
assert.deepEqual(P.create(phase).surfaces(),P.create(prior).surfaces());
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
assert.equal(C.find('1-8').revision,2);
assert.equal(C.next('1-8').id,'1-chefe');
assert.equal(C.stages.length,9);assert(C.stages.every(s=>s.revision>=2));
console.log('Portão arte 02: doze marcos decorativos, quatro sprites, panorama e superfícies preservados; nove fases revisadas.');

const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/encosta/pack.js'),P=require('../playtest.js');
const phase=require('../campanha/mundo-1/1-7.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1e_'));
assert.equal(art.length,10);
assert.equal(new Set(art.map(o=>o.id)).size,4);
for(const o of art){
 assert(!o.hit&&!o.patrol&&o.z==='atras');
 assert(pack.itens.some(d=>d.id===o.id));
}
for(const name of [...pack.itens.map(d=>d.img),pack.panorama]){
 const b=fs.readFileSync(path.join(__dirname,'..',name));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const prior=structuredClone(phase),byX={3.4:'luz_casa',5.8:'luz_jardim',19.5:'luz_pedra',22:'enseada_guincho',40.8:'luz_jardim',45.5:'luz_torre',50.2:'luz_pedra',60.6:'enseada_rede',66.7:'enseada_folhas',74.8:'luz_torre'};
for(const o of prior.objetos)if(o.id.startsWith('m1e_'))o.id=byX[o.x];
assert.deepEqual(P.create(phase).surfaces(),P.create(prior).surfaces());
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-7').revision,2);
console.log('Encosta arte 02: dez marcos decorativos, quatro sprites, panorama e superfícies preservados.');

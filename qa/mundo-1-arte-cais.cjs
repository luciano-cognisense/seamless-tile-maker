const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/cais/pack.js'),baia=require('../campanha/mundo-1/arte/baia/pack.js'),P=require('../playtest.js');
const phase=require('../campanha/mundo-1/1-6.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1c_')||o.id.startsWith('m1b_'));
assert.equal(art.length,16);
assert.equal(new Set(art.filter(o=>o.id.startsWith('m1c_')).map(o=>o.id)).size,4);
for(const o of art){
 assert(!o.hit&&!o.patrol&&o.z==='atras');
 const d=[...pack.itens,...baia.itens].find(i=>i.id===o.id);assert(d);
 const b=fs.readFileSync(path.join(__dirname,'..',d.img));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const prior=structuredClone(phase);
const ids={m1c_armazem:'enseada_carga',m1c_guindaste:'enseada_guincho',m1c_guincho:'enseada_guincho',m1c_vigia:'enseada_casa',m1b_recife_a:'enseada_recife',m1b_recife_b:'enseada_recife'};
for(const o of prior.objetos)if(ids[o.id])o.id=ids[o.id];
assert.deepEqual(P.create(phase).surfaces(),P.create(prior).surfaces());
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-6').revision,2);
console.log('Cais arte 02: dezesseis elementos decorativos, quatro sprites portuários e superfícies preservadas.');

const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/oficina/pack.js'),vila=require('../campanha/mundo-1/arte/vila/pack.js'),P=require('../playtest.js');
const phase=require('../campanha/mundo-1/1-3.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1o_')||o.id==='m1v_casa');
assert.equal(art.length,5);assert.equal(new Set(art.map(o=>o.id)).size,5);
for(const o of art){
 assert(!o.hit&&!o.patrol&&o.z==='atras');
 const d=[...pack.itens,...vila.itens].find(i=>i.id===o.id);assert(d);
 const b=fs.readFileSync(path.join(__dirname,'..',d.img));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const prior=structuredClone(phase),ids={m1o_oficina:'enseada_mercado',m1o_varal:'enseada_guincho',m1o_deposito:'enseada_casa',m1o_reparo:'enseada_guincho',m1v_casa:'enseada_casa'};
for(const o of prior.objetos)if(ids[o.id])o.id=ids[o.id];
assert.deepEqual(P.create(phase).surfaces(),P.create(prior).surfaces());
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-3').revision,3);
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
console.log('Oficina arte 02: cinco marcos decorativos e superfícies idênticas.');

const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/falesias/pack.js'),P=require('../playtest.js');
const phase=require('../campanha/mundo-1/1-2.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1f_'));
assert.equal(art.length,7);assert.equal(new Set(art.map(o=>o.id)).size,4);
for(const o of art){
 const d=pack.itens.find(i=>i.id===o.id);assert(d);
 assert.deepEqual(o.hit,d.hit);
 const b=fs.readFileSync(path.join(__dirname,'..',d.img));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const old=structuredClone(phase);for(const o of old.objetos)if(o.id.startsWith('m1f_'))o.id=o.id.replace('m1f_','luz_');
assert.deepEqual(P.create(phase).surfaces(),P.create(old).surfaces());
assert.equal(P.create(phase).farol,true);
assert.equal(phase.objetos.filter(o=>o.id==='luz_lanterna').length,1);
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-2').revision,2);
if(process.argv[2]){
 const prior=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0];
 assert.deepEqual(old,prior);
}
console.log('Farol arte 02: sete substituições, quatro sprites, pivôs e superfície preservados.');

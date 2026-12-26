const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pack=require('../campanha/mundo-1/arte/vila/pack.js'),P=require('../playtest.js');
const p=require('../campanha/mundo-1/1-1.json').fases[0];
const art=p.objetos.filter(o=>o.id.startsWith('m1v_'));
assert.equal(art.length,4);
assert.equal(new Set(art.map(o=>o.id)).size,4);
for(const o of art){
 assert(!o.hit&&!o.patrol&&o.z==='atras'); const d=pack.itens.find(i=>i.id===o.id);assert(d&&d.cat==='construcao'); 
 const b=fs.readFileSync(path.join(__dirname,'..',d.img));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
assert.deepEqual(P.create(p).surfaces(),P.create({...p,objetos:p.objetos.filter(o=>!o.id.startsWith('m1v_'))}).surfaces());
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-1').revision,3);
console.log('Arte 02: quatro sprites reutilizáveis, todos decorativos; superfície e catálogo válidos.');

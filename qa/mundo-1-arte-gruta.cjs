const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../playtest.js'),pack=require('../campanha/mundo-1/arte/gruta/pack.js');
const farol=require('../campanha/mundo-1/arte/falesias/pack.js'),oficina=require('../campanha/mundo-1/arte/oficina/pack.js');
const phase=require('../campanha/mundo-1/1-5.json').fases[0];
const art=phase.objetos.filter(o=>o.id.startsWith('m1g_')||o.id==='m1f_rocha'||o.id==='m1o_reparo');
assert.equal(art.length,16);
for(const o of art){assert(!o.hit&&!o.patrol&&o.z==='atras');assert([...pack.itens,...farol.itens,...oficina.itens].some(d=>d.id===o.id))}
for(const d of pack.itens){const b=fs.readFileSync(path.join(__dirname,'..',d.img));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP')}
const bg=phase.objetos.find(o=>o.id==='m1g_panorama'),d=pack.itens.find(o=>o.id===bg.id);
assert.equal(bg.x-d.anc[0]/pack.T,phase.gruta.seam);assert.equal(bg.x+(d.fw-d.anc[0])/pack.T,phase.cols);assert.equal(bg.y,0);assert.equal(d.fh/pack.T,phase.rows);
const prior=structuredClone(phase);prior.objetos=prior.objetos.filter(o=>o.artPass!=='m1-5-r2');
const ids={m1g_arco:'luz_gruta',m1f_rocha:'luz_rocha',m1g_minerais:'luz_cristal',m1g_estalagmites:'luz_cristal',m1o_reparo:'enseada_guincho'};
for(const o of prior.objetos)if(ids[o.id])o.id=ids[o.id];
assert.deepEqual(P.create(phase).surfaces(),P.create(prior).surfaces());
assert.equal(P.create(phase).caveError,'');
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-5').revision,3);
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
console.log('Gruta arte 02: dezesseis marcos de arte, cinco sprites, panorama recortado à câmara e percurso intacto.');

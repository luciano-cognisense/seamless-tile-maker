const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../playtest.js'),Tools=require('../enseada/ferramentas.js'),pack=require('../campanha/mundo-1/arte/baia/pack.js');
const vila=require('../campanha/mundo-1/arte/vila/pack.js'),oficina=require('../campanha/mundo-1/arte/oficina/pack.js');
const phase=require('../campanha/mundo-1/1-4.json').fases[0],ids={m1b_recife_a:'enseada_recife',m1b_recife_b:'enseada_recife',m1b_ilhota:'enseada_costa',m1v_casa:'enseada_casa',m1v_mercado:'enseada_mercado',m1o_reparo:'enseada_guincho'};
const art=phase.objetos.filter(o=>ids[o.id]);assert.equal(art.length,13);
for(const o of art){assert(!o.hit&&!o.patrol&&o.z==='atras');assert([...pack.itens,...vila.itens,...oficina.itens].some(d=>d.id===o.id))}
for(const d of [...pack.itens,pack.balsa]){
 const b=fs.readFileSync(path.join(__dirname,'..',d.img));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
assert.equal(pack.balsa.id,'cv_moving');assert.deepEqual(pack.balsa.anc,[77,0]);
const prior=structuredClone(phase);for(const o of prior.objetos)if(ids[o.id])o.id=ids[o.id];
const r=P.create(phase);assert.deepEqual(r.surfaces(),P.create(prior).surfaces());
assert.equal(r.elevators[0].width,1.6);assert(Math.abs(pack.balsa.fw/pack.T-r.elevators[0].width)<.01);
assert.equal(require('../campanha/mundo-1/catalogo.js').find('1-4').revision,2);
if(process.argv[2])assert.deepEqual(prior,JSON.parse(fs.readFileSync(process.argv[2],'utf8')).fases[0]);
// Smoke-test the actual art renderer; its clipping rectangle is the hazard's exact extent.
const j=r.tools.hazards[0],c=Tools.hazardConfig(j),t=96,rects=[],clips=[];
let lastRect;const no=()=>{},g=new Proxy({
 rect(...v){lastRect=v;rects.push(v)},clip(){clips.push(lastRect)},createLinearGradient(){return {addColorStop:no}},measureText(){return {width:35}}
},{get(o,k){return k in o?o[k]:no},set(o,k,v){o[k]=v;return true}});
const sys={...r.tools,hazards:[j],hazardStatus:()=>({state:'active',left:1})};
Tools.draw(g,sys,0,0,t,true,2);
assert.equal(clips.length,1);assert(clips[0].every((v,i)=>Math.abs(v-[(j.x-c.hazardWidth/2)*t,(j.y-c.hazardHeight)*t,c.hazardWidth*t,c.hazardHeight*t][i])<1e-8));
console.log('Baía arte 02: treze marcos, quatro sprites, balsa e recorte visual do jato validados.');

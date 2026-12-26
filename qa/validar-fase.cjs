// Reusable preflight. Route analysis is optional because required mechanisms may need explicit input tests.
const fs=require('node:fs'),Play=require('../playtest.js'),Tools=require('../enseada/ferramentas.js');
const paths=process.argv.slice(2).filter(a=>!a.startsWith('--'));
if(!paths.length) paths.push('enseada/travessia.json','enseada/farol.json','enseada/travessia-gruta-prototipo.json','enseada/desafio-ambiente.json');
const route=process.argv.includes('--rota');
function finish(it){let r;do{r=it.next()}while(!r.done);return r.value;}
let errors=0;
for(const path of paths){
 const data=JSON.parse(fs.readFileSync(path,'utf8'));
 for(const p of data.fases){
  const issues=[],warnings=[],err=s=>issues.push(s),warn=s=>warnings.push(s),inMap=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=p.cols&&y>=0&&y<=p.rows;
  for(const [k,rows] of Object.entries(p.camadas||{}))if(rows.length!==p.rows||rows.some(row=>row.length!==p.cols))err('Dimensão de camada '+k);
  for(const type of ['inicio','fim'])if(p.marcadores.filter(m=>m.tipo===type).length!==1)err('Exatamente um marcador '+type);
  for(const m of p.marcadores)if(m.c<0||m.c>=p.cols||m.r<0||m.r>=p.rows)err('Marcador fora do mapa '+m.tipo);
  for(const o of p.objetos)if(!inMap(o.x,o.y))err('Objeto fora do mapa '+o.id);
  const runtime=Play.create(p),seam=runtime.gruta?.seam??p.cols;const region=x=>x>=seam?1:0;
  for(const o of p.objetos.filter(Tools.receiver)){
   for(const ch of Tools.receiverConfig(o).signalChannels)if(!p.objetos.some(t=>Tools.emitter(t)&&Tools.channel(t)===ch&&region(t.x)===region(o.x)))err(o.id+' sem emissor: '+ch);
  }
  for(const o of p.objetos.filter(t=>t.id==='cv_plate')){
   if(!runtime.surfaces().some(b=>!b.moving&&o.x>=b.l&&o.x<=b.r&&Math.abs(o.y-b.y)<.16))err('Placa sem piso '+o.x);
   if(Tools.plateConfig(o).plateActor==='enemy'&&!runtime.enemies.some(e=>!e.dead&&!e.kind&&e.lo<=o.x+.54&&e.hi>=o.x-.54&&Math.abs(e.y-o.y)<.16))err('Placa exclusiva de siri sem patrulha alcançável '+o.x);
  }
  for(const o of p.objetos.filter(t=>t.id==='cv_hazard')){
   const c=Tools.hazardConfig(o);
   if(o.x-c.hazardWidth/2<0||o.x+c.hazardWidth/2>p.cols||o.y-c.hazardHeight<0)err('Jato excede mapa '+o.x);
   if(p.marcadores.some(m=>['inicio','checkpoint'].includes(m.tipo)&&Math.abs(m.c+.5-o.x)<c.hazardWidth/2+.23&&m.r+1>o.y-c.hazardHeight&&m.r+.22<o.y))err('Jato no ponto de retorno '+o.x);
  }
  for(const e of runtime.elevators.filter(e=>e.moving))if(Math.abs(e.dx+e.dy-e.moveRange)>.001)warn('Percurso limitado '+e.x);
  console.log(path+' · '+p.nome+': '+(issues.length?'FALHA':'estrutura OK'));
  for(const issue of issues)console.error('  ERRO '+issue);for(const w of warnings)console.log('  AVISO '+w);errors+=issues.length;
  if(route&&!issues.length){const Route=require('../enseada/percurso.js'),Agent=require('../enseada/agente.js'),m=finish(Route.analyze(p));if(m.error){console.log('  Rota: '+m.error);errors++}else{const a=finish(Agent.solve(p,m,{limit:420,clean:false}));console.log('  Rota automática: '+a.reason+' ('+a.tape.length+' quadros)');if(!a.won)errors++}}
 }
}
process.exitCode=errors?1:0;

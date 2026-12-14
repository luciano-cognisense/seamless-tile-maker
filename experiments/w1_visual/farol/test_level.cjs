// Full playthrough using only movement, jump, drop and attack inputs. Positions in tiles.
const assert=require('node:assert/strict'), {create,record}=require('../../../playtest.js');
const phase=require('../../../enseada/farol.json').fases[0];
const first=[[4.32,21],[7.32,20,1],[10.8,20],[14.15,20,1],[18.4,19,1],[21,19,2,17.85],[24.5,15,3,15.35],[27.33,15]];
const upper=[[30.63,14,1],[37.5,14]];
const cave=[[27.33,17,4],[31.98,18,1],[32.91,18],[35.77,16,1],[37.58,14,1]];
const last=[[43.28,14],[46.97,15,1],[48.4,15],[51,15,2,13.8],[54.65,11,3,11.45],[57.22,11],[61.06,12,1],[63.4,12],[65.43,10,1],[68.42,8,1],[65.54,6,1],[69.4,4,1]];
const routes=[upper,cave].map(m=>[...first,...m,...last]);
for(const [j,path] of routes.entries()){
 const r=create(phase),s=r.s;let i=0,jump=0,trigger=false;
 for(let k=0;k<4200&&!s.won&&!s.deaths;k++){
  let [x,y,kind=0,wait]=path[i];
  const e=r.elevators.find(a=>Math.abs(a.x-(kind===2?x:s.x))<1.4);
  if(!trigger&&s.ground){
   if(!kind||kind===1||kind===4||kind===2&&e.y>wait||kind===3&&e.y<wait){
    trigger=true;jump=kind?24:0
   }
  }
  const dx=x-s.x-s.vx*.053;
  r.step(1/60,{action:k%13===0,jump:jump>0,down:kind===4&&jump>0,right:trigger&&dx>.07,left:trigger&&dx<-.07});jump--;
  if(trigger&&s.ground&&Math.abs(x-s.x)<.15&&(kind===2?s.onLift:Math.abs(s.y-y)<.08)){i++;trigger=false;jump=0}
 }
 console.log({i,loc:[s.x,s.y],won:s.won,checkpoint:s.checkpoint,deaths:s.deaths,gems:[...s.coins].filter(o=>o.id==='cv_cristal').length});
 assert(s.won&&s.checkpoint&&!s.deaths);assert.equal([...s.coins].filter(o=>o.id==='cv_cristal').length,j+2);
 assert.equal(r.boxes.length,8);
 const result=record(r);
 assert.equal(result.best,j===1?8:7);
 assert.equal(result.diamond,j===1);
 assert.equal(result.complete,j===1);
 assert(record(r,{...result,best:8,crystals:r.coin.filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y)}).complete);
 console.log('PASS: caixas',result.best,'diamante',result.diamond,'100%',result.complete);
 r.respawn();assert.equal(s.x,37.5);assert.equal(s.y,14);
}
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(routes));

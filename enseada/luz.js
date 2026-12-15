// Light sources use tile coordinates relative to the original art pivots.
// The editor, play view and exported light textures share the same drawing pass.
(function(root){
 'use strict';
 const {sin,cos,PI}=Math;
 const sources=Object.assign(Object.create(null),{
  enseada_casa:[[.45,-1.29,.57]],enseada_mercado:[[-1.35,-2.33,.64]],
  enseada_farol:[[-.50,-2.83,.94]],luz_sala:[[-1.16,-2.34,1.18]],
  luz_lanterna:[[0,-1.31,2.35]],luz_cristal:[[-.04,-.35,1.26]],
  luz_casa:[[-.45,-1.94,.66],[.45,-1.94,.66],[.45,-.79,.52]]
 });
 const warmth=['#ffffdbdb','#ffbf5e69','#ff891f23','#ff8b3200'];
 const violet=['#b1fffede','#52eafd77','#a454ff44','#7e4bee00'];
 function pool(g,x,y,r,colors){
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  [0,.16,.47,1].forEach((v,i)=>fill.addColorStop(v,colors[i]));
  g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function fan(g,x,y,t){
  // Several nested cones keep the edges soft without blurring the scene.
  g.save();g.translate(x,y);g.rotate(-.04+.055*sin(t*.43));
  const length=10.8+.7*cos(t*.61);
  const ray=g.createLinearGradient(0,0,-length,0);
  ray.addColorStop(0,'#fffade15');ray.addColorStop(.32,'#ffdc870c');ray.addColorStop(1,'#ffd78000');
  g.fillStyle=ray;
  for(let i=0;i<6;i++){
   const a=.42+.17*i;
   g.beginPath();g.moveTo(0,-.13);g.lineTo(-length,-a);
   g.lineTo(-length,a);g.lineTo(0,.13);g.closePath();g.fill();
  }
  g.restore();
 }
 function lanterns(g,lv,lo,hi,t,dusk){
  for(const o of lv.obj||[]){
   const list=sources[o.id];if(!list||o.x<lo-3||o.x>hi+12)continue;
   for(const [dx,dy,r] of list){
    const x=o.x+(o.f?-dx:dx),y=o.y+dy;
    const beacon=o.id==='luz_lanterna'||o.id==='enseada_farol';
    g.save();
    g.globalAlpha=(dusk?.88:.52)*(.96+.04*sin(t*2.4+x));
    if(beacon&&dusk)fan(g,x,y,t);
    pool(g,x,y,r,o.id==='luz_cristal'?violet:warmth);
    if(beacon){
     g.translate(x,y);g.scale(1,.055);
     pool(g,0,0,r*1.58,['#fffffadc','#fff6b488','#ffdf8730','#ffa45200']);
    }
    g.restore();
   }
  }
 }
 function waterRuns(lv,lo,hi,top,bottom){
  const water=lv.L.agua,runs=[],w=lv.cols;
  for(let r=Math.max(0,top-4);r<=Math.min(lv.rows-1,bottom);r++){
   let start=-1;
   for(let c=Math.max(0,lo);c<=Math.min(w,hi+1);c++){
    const i=r*w+c;
    const wet=c<w&&c<=hi&&water[i]===126&&(r===0||water[i-w]!==126);
    if(wet&&start<0)start=c;
    if(!wet&&start>=0){runs.push([start,c,r]);start=-1}
   }
  }
  return runs;
 }
 function foam(g,x,y,width,t,dusk){
  g.save();g.translate(x,y);
  g.lineCap='round';
  for(let j=0;j<3;j++){
   const a=width*(.86+j*.19+.07*sin(t*2+x+j)),b=.036+.022*j;
   g.lineWidth=.044-j*.008;g.strokeStyle=['#1024518f',dusk?'#ffc5aca8':'#a6f3ffd9','#eaffff8f'][j];
   g.beginPath();g.ellipse(0,.018*j,a,b,0,-.28+j*.34,PI+.38-j*.53);g.stroke();
  }
  for(let i=0;i<7;i++){
   const u=(i*.37+t*.61)%1;
   g.fillStyle=dusk?'#ffe9ccaf':'#d4fffdcf';
   g.beginPath();g.arc(sin(i*31+x)*width*(1+.4*u),-.12*sin(u*PI)*(.58+.38*cos(i+x)),.013+.009*(1-u),0,2*PI);g.fill();
  }
  g.restore();
 }
 function submerged(g,lv,a,b,row,t,dusk){
  const y=row+.672,w=b-a;
  g.save();g.beginPath();
  // Clip each shaft to the connected water beneath its own surface.
  for(let c=a;c<b;c++){
   let end=row+1;
   while(end<lv.rows&&end<=row+4&&lv.L.agua[end*lv.cols+c]===126)end++;
   g.rect(c,y,1,end-y);
  }
  g.clip();
  const wash=g.createLinearGradient(0,y,0,y+2.6);
  wash.addColorStop(0,dusk?'#ffa26950':'#6bf4ff34');
  wash.addColorStop(.18,dusk?'#8952871f':'#009dbf02');
  wash.addColorStop(1,dusk?'#140f4d9e':'#00306678');
  g.fillStyle=wash;g.fillRect(a,y,w,4);
  // World-space intervals keep the pattern continuous at export chunk boundaries.
  const rays=g.createLinearGradient(0,y,0,y+2.4);
  rays.addColorStop(0,dusk?'#ffc39c27':'#a9ffff2f');
  rays.addColorStop(1,'#4acdfa00');
  g.fillStyle=rays;
  for(let i=Math.floor((a-2)/1.42);i<(b+2)/1.42;i++){
   g.globalAlpha=.54+.32*cos(2.29*i)+.12*sin(1.3*t+i);
   const x=i*1.42+.34*sin(i*34.67)+.035*sin(t+i),s=.23+.14*cos(i*14.9);
   const dx=(dusk?-.87:.81)+.13*sin(i*2.83);
   for(const offset of [0,s+.084]){
    const size=offset?s*.25:s;
    g.beginPath();g.moveTo(x+offset,y);g.lineTo(x+offset+size,y);
    g.lineTo(x+dx+offset+size*1.7,y+2.4);g.lineTo(x+dx+offset,y+2.4);g.fill();
   }
  }
  g.globalAlpha=1;
  // Paired posts and the hull darken the water just below the foam.
  for(let c=a-1;c<=b;c++)if(c>=0&&c<lv.cols&&lv.L.fundo[row*lv.cols+c]===124){
   const shadow=g.createLinearGradient(c,y,c+1,y);
   shadow.addColorStop(0,'#07163a00');shadow.addColorStop(.52,'#07163a63');shadow.addColorStop(1,'#07163a00');
   g.fillStyle=shadow;g.fillRect(c,y,1,2.4);
  }
  for(const o of lv.obj||[]){
   if((o.id!=='enseada_barco'&&o.id!=='enseada_coral')||Math.abs(o.y-y)>.5||o.x<a-2||o.x>b+2)continue;
   g.save();g.translate(o.x,y);g.scale(1.85,.56);
   pool(g,0,0,1,['#0c244ac4','#113656a1','#11395670','#06376a00']);g.restore();
   for(let j=0;j<20;j++){
    const d=j*.044,lean=.075*sin(t*2+j*3.8),x=o.x+lean+cos(j*3.02)*(.9-.68*d);
    g.fillStyle=j%3===0?'#ffac6234':'#39194242';
    g.fillRect(x-.28,y+.06+d,.55-.38*d,.014+.025*(1-d));
   }
  }
  g.restore();
  for(let c=a;c<b;c++)if(lv.L.fundo[row*lv.cols+c]===124){
   foam(g,c+.52,y,.36,t,dusk);
  }
 }
 function paint(g,lv,x,y,T,vw,vh,time,dusk){
  const lo=Math.floor(-x/T)-1,hi=Math.ceil((vw-x)/T)+1;
  const runs=waterRuns(lv,lo,hi,Math.floor(-y/T),Math.ceil((vh-y)/T));
  g.save();g.translate(x,y);g.scale(T,T);
  g.beginPath();g.rect(0,0,lv.cols,lv.rows);g.clip();
  for(const [a,b,r] of runs)submerged(g,lv,a,b,r,time,dusk);
  lanterns(g,lv,lo,hi,time,dusk);
  g.restore();
 }
 const api={paint,waterRuns,sources};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.CostaLuz=api;
})(globalThis);

// Grade only the Costa kit, once when the editor builds a sheet. The native
// Godot exporter consumes the same sheet + pivot; no postprocess on the HUD.
(function(root){
 'use strict';
 // Inner light, width of light, total radius, dark edge (at 96px per tile).
 const ink=[13,30,53],mint=[[136,255,241],3,5.5,ink],
       ivory=[[255,247,194],2.65,5.2,ink],gold=[[255,250,184],1.7,4,[63,32,38]];
 const styles=new Map([
  ['cv_caixa',mint],['cv_geode',mint],['cv_ore',mint],['cv_nilo',mint],
  ['cv_inventor',ivory],['cv_cristal',[[252,222,255],2.6,5,[40,14,77]]],
  ['moeda',gold],['diamante',mint],['checkpoint',ivory],['fim',ivory],
  ['cv_puffin',[[255,194,134],2.6,4.8,[52,19,44]]],
  ['cv_fish',[[255,189,113],2.6,4.8,[52,19,44]]],
  ['enseada_siri',[[255,173,127],3.1,5.6,[68,12,36]]],
  ['cv_elevador',[[255,231,147],2,4.4,ink]]
 ]);
 // Retain the local colour of distant scenery while compressing its value
 // range. Keep water FX, traversable boats, decks and tiles in natural light.
 const setDressing=/^(enseada_(casa|mercado|carga|peixes|costa|arco|farol|guincho|folhas|palma|festao|flutuador|rede|amarra|cunho|recife)|luz_(grua|casa|jardim|gruta|cristal|lanterna|sala|base|rocha|pedra|ponta))$/;
 function atmosphere(canvas,far){
  const g=canvas.getContext('2d'),img=g.getImageData(0,0,canvas.width,canvas.height),d=img.data;
  const chroma=far ? .69 : .68,grey=far ? .145 : .16;
  for(let i=0;i<d.length;i+=4){
   const l=(.24*d[i]+.66*d[i+1]+.10*d[i+2])*grey;
   d[i]=d[i]*chroma+l+8;d[i+1]=d[i+1]*chroma+l+14;d[i+2]=d[i+2]*chroma+l+23;
  }
  g.putImageData(img,0,0);
 }
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // Distance to the opaque silhouette, independent for every animation frame.
 // Discard faint matte noise rather than outlining the sprite's bounding box.
 function edge(g,x,w,h,style,scale){
  const [light,inner,radius,dark]=style,img=g.getImageData(x,0,w,h),d=img.data;
  const dist=new Float32Array(w*h),diag=Math.SQRT2;
  for(let p=0;p<dist.length;p++)dist[p]=d[p*4+3]>=99?0:1e4;
  for(let p=w+1;p<dist.length-w-1;p++)
   dist[p]=Math.min(dist[p],dist[p-1]+1,dist[p-w]+1,dist[p-w-1]+diag,dist[p-w+1]+diag);
  for(let p=dist.length-w-2;p>w;p--)
   dist[p]=Math.min(dist[p],dist[p+1]+1,dist[p+w]+1,dist[p+w-1]+diag,dist[p+w+1]+diag);
  const unit=Math.max(.5,scale);
  for(let p=0;p<dist.length;p++){
   const i=p*4,a=d[i+3]/255,v=dist[p];
   const rim=Math.min(1,Math.max(0,radius*unit+.5-v))*(1-a);
   if(!rim)continue;
   const t=Math.min(1,Math.max(0,inner*unit+.5-v));
   for(let c=0;c<3;c++)d[i+c]=(a*d[i+c]+rim*(light[c]*t+dark[c]*(1-t)))/(a+rim);
   d[i+3]=255*(a+rim);
  }
  g.putImageData(img,x,0);
 }
 function grade(it,scale){
  const style=styles.get(it.id);
  if(!style){if(setDressing.test(it.id))atmosphere(it.sheet,false);return}
  const pad=Math.ceil(style[2]*Math.max(.5,scale))+2,w=it.fw+2*pad,h=it.fh+2*pad;
  const sheet=canvas(w*it.frames,h),g=sheet.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<it.frames;i++){
   g.drawImage(it.sheet,i*it.fw,0,it.fw,it.fh,i*w+pad,pad,it.fw,it.fh);
   edge(g,i*w,w,h,style,scale);
  }
  Object.assign(it,{sheet,fw:w,fh:h,anc:it.anc.map(v=>v+pad)});
 }
 const cache=new WeakMap();
 function actor(g,im,x,y,w,h){
  if(!cache.has(im)){
   const pad=10,fw=im.naturalWidth+2*pad,fh=im.naturalHeight+2*pad;
   const c=canvas(fw,fh),ctx=c.getContext('2d');
   ctx.filter='brightness(1.04)';ctx.drawImage(im,pad,pad);
   edge(ctx,0,fw,fh,ivory,1.44);
   cache.set(im,c);
  }
  const dx=10*w/im.naturalWidth,dy=10*h/im.naturalHeight;
  g.drawImage(cache.get(im),x-dx,y-dy,w+2*dx,h+2*dy);
 }
 // Within the chosen editor layer, draw pickups after scenery and mechanisms.
 function priority(id){
  if(!styles.has(id))return 0;
  if(id==='cv_elevador'||id==='checkpoint'||id==='fim')return 1;
  if(id==='moeda'||id==='cv_cristal'||id==='cv_ore'||id==='diamante')return 3;
  return 2;
 }
 root.CostaContrast={grade,actor,priority,background:c=>atmosphere(c,true)};
})(window);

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
 const setDressing=/^(m1p_(arco|torre|muralha|eclusa)|m1e_(casa|cipreste|mirante|moinho)|m1c_(armazem|guindaste|guincho|vigia)|m1g_(arco|teto|minerais|estalagmites)|m1b_(recife_a|recife_b|ilhota)|m1o_(oficina|varal|deposito|reparo)|m1f_(rocha|ponta|gruta|sala)|m1v_(casa|redes|mercado|farol)|enseada_(casa|mercado|carga|peixes|costa|arco|farol|guincho|folhas|palma|festao|flutuador|rede|amarra|cunho|recife)|luz_(grua|casa|jardim|gruta|cristal|lanterna|sala|base|rocha|pedra|ponta))$/;
 function atmosphere(canvas,far,dusk=false){
  const g=canvas.getContext('2d'),img=g.getImageData(0,0,canvas.width,canvas.height),d=img.data;
  // Restore warm lit surfaces, with a cool fill in the shadows. Leave the
  // interactive sprites to the separate silhouette pass below.
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const r=d[i],v=d[i+1],b=d[i+2],l=.24*r+.66*v+.1*b;
   const light=l/255,dark=1-light;
   if(far){
    const air=dusk?.14:.17;
    const haze=air*(1-.65*light);
    d[i]=r*.78+l*.11+dark*(dusk?19:8)+l*light*.04;
    d[i+1]=v*.79+l*.11+dark*13+l*light*.035;
    d[i+2]=b*(.88-haze)+l*.03+haze*187+dark*8;
   }else{
    const rim=Math.max(0,r-b)*.075;
    d[i]=r*.88+l*.075+rim+dark*(dusk?12:5);
    d[i+1]=v*.865+l*.075+dark*8;
    d[i+2]=b*.84+l*.065+dark*(dusk?24:19);
   }
  }
  g.putImageData(img,0,0);
  if(far&&dusk){
   // The disc and its reflection belong to the painted panorama, so bake
   // the bloom into that layer rather than tracking the player camera.
   g.save();g.globalCompositeOperation='screen';
   g.translate(canvas.width*.678,canvas.height*.623);
   const r=canvas.height*.228;
   const halo=g.createRadialGradient(0,0,0,0,0,r);
   halo.addColorStop(0,'#fff3a3b0');halo.addColorStop(.28,'#ffb55150');halo.addColorStop(1,'#ff793000');
   g.fillStyle=halo;g.fillRect(-r,-r,2*r,2*r);
   g.restore();
  }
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
 // Feather only the lower crop. The playable lip and the sprite pivot stay fixed.
 function coastEdge(it){
  const reef=it.id==='enseada_recife'||it.id.startsWith('m1b_recife_');
  const cliff=/(luz|m1f)_(rocha|ponta|gruta)$/.test(it.id);
  const base=it.id==='luz_pedra'||it.id==='luz_base'||it.id==='m1b_ilhota';
  if(!reef&&!cliff&&!base)return;
  const g=it.sheet.getContext('2d'),w=it.fw,h=it.fh;
  const strip=Math.min(h,Math.max(2,Math.ceil(h*(reef ? .31 : base ? .07 : .124))));
  const im=g.getImageData(0,h-strip,w,strip),d=im.data;
  for(let x=0;x<w;x++){
   const u=x/w,rough=.095*Math.sin(u*26)+.055*Math.cos(u*57)+.033*Math.sin(u*157);
   for(let y=0;y<strip;y++){
    const i=4*(y*w+x),s=y/(strip-1);
    const v=Math.min(1,Math.max(0,(s-.22+rough)/.59));
    const alpha=v*v*(3-2*v);
    d[i]*=1-s*.34;d[i+1]*=1-s*.24;d[i+2]*=1-s*.12;
    d[i+3]*=1-alpha;
   }
  }
  g.putImageData(im,0,h-strip);
  if(base){
   const n=Math.ceil(.12*h),top=g.getImageData(0,0,w,n);
   for(let y=0;y<n;y++){
    const f=1-y/n;
    for(let x=0;x<w;x++){
     const i=4*(y*w+x);
     top.data[i]*=1-.54*f;top.data[i+1]*=1-.37*f;top.data[i+2]*=1-.14*f;
    }
   }
   g.putImageData(top,0,0);
  }
 }
 function grade(it,scale){
  const base=styles.get(it.id);
  // Thin the interactive rim without touching the painted pixels or pivot.
  const style=base&&[base[0],base[1]*.50,base[2]*.60,base[3]];
  if(!style){
   if(setDressing.test(it.id)){
    atmosphere(it.sheet,false,it.id.startsWith('luz_')||it.id.startsWith('m1f_'));
    coastEdge(it);
   }
   return;
  }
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
 root.CostaContrast={grade,actor,priority,background:(c,dusk)=>atmosphere(c,true,dusk)};
})(window);

// Optional browser audio, independent of physics, saves and the editor.
(function(root){
'use strict';
const cues={coin:[0,.50],crystal:[2.50,1.6],jump:[5,.40],land:[7.48,.42],
 throw:[10,.39],wood:[12.48,.43],switch:[15,.40],hurt:[17.44,.85],
 checkpoint:[19.94,1.67],victory:[19.94,1.67],water:[24.95,2.10],stone:[27.45,.54]};
function snapshot(r){
 const s=r.s,t=r.tools;
 return {coins:new Set(s.coins),broken:s.broken.size,used:new Set(s.used),opened:s.opened.size,
  active:new Set(t.active),impacts:new Set(t.impacts),checkpoint:s.checkpoint,won:s.won,
  deaths:s.deaths,hits:s.hits,launch:s.launch,boost:s.boost,land:s.land,
  cooldown:s.throwCooldown,stomps:s.stomps,hp:r.boss?.hp};
}
function events(a,b){
 const out=[],changed=(x,y)=>x.size!==y.size||[...x].some(v=>!y.has(v));
 if(b.won&&!a.won)return ['victory'];
 if(b.deaths>a.deaths)return [b.hits>a.hits?'hurt':'water'];
 if(b.hits>a.hits)out.push('hurt');
 if(b.launch>a.launch||b.boost>a.boost)out.push('jump');
 if(b.land>a.land)out.push('land');
 for(const c of b.coins)if(!a.coins.has(c))out.push(c.id==='moeda'?'coin':'crystal');
 if(b.broken>a.broken)out.push('wood');
 if(b.cooldown>a.cooldown)out.push('throw');
 if(b.opened>a.opened||changed(a.active,b.active))out.push('switch');
 if([...b.impacts].some(v=>!a.impacts.has(v))||b.stomps>a.stomps||b.hp<a.hp)out.push('stone');
 for(const o of b.used)if(!a.used.has(o)){
  if(o.id==='cv_fragile'||o.id==='cv_geode'||o.breakable)out.push('stone');
  else if(o.id==='cv_shutter')out.push('switch');
  else if(['cv_ore','cv_nilo','cv_stones','cv_stone'].includes(o.id))out.push('crystal');
 }
 if(b.checkpoint&&!a.checkpoint)out.push('checkpoint');
 return [...new Set(out)];
}
if(typeof module!=='undefined')module.exports={snapshot,events,cues};
if(!root.document)return;
const base=new URL('audio/',document.currentScript.src);
const key='cv:audio:muted';
let muted=false;try{muted=localStorage.getItem(key)==='1'}catch{}
let active=false,ctx=null,reel=null,music=null,loading=null,started=false,button=null;
const voices=new Set(),last=new Map();
function sync(){
 if(button){button.textContent=muted?'Som: não':'Som: sim';button.setAttribute('aria-pressed',String(!muted));button.title=muted?'Ativar música e efeitos':'Silenciar música e efeitos'}
}
function stopVoices(){for(const v of voices)try{v.stop()}catch{}voices.clear()}
function pause(){music?.pause();stopVoices()}
function unlock(){
 if(!active||muted||document.hidden)return;
 try{
  if(!music){music=new Audio(new URL('costa-dos-pescadores.mp3',base));music.loop=true;music.volume=.36;music.preload='auto'}
  music.play().catch(()=>{});
  const AC=root.AudioContext||root.webkitAudioContext;
  if(!AC)return;
  ctx??=new AC();ctx.resume().catch(()=>{});
  if(!reel&&!loading)loading=fetch(new URL('efeitos.mp3',base)).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{reel=b}).catch(()=>{}).finally(()=>{loading=null});
  started=true;
 }catch{}
}
function play(name){
 if(!active||muted||document.hidden||!reel||ctx?.state!=='running')return;
 const cue=cues[name];if(!cue)return;
 const now=ctx.currentTime;if(now-(last.get(name)??-10)<.095)return;last.set(name,now);
 if(voices.size>=8)return;
 const src=ctx.createBufferSource(),gain=ctx.createGain();
 src.buffer=reel;src.playbackRate.value=name==='victory'?1.12:1;
 gain.gain.value=({land:.24,jump:.32,throw:.42,coin:.52,water:.45,victory:.85,checkpoint:.65})[name]??.52;
 src.connect(gain).connect(ctx.destination);voices.add(src);
 src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()};
 src.start(0,cue[0],cue[1]);
}
function install(el){
 button=el;if(!button)return;sync();
 button.onclick=()=>{muted=!muted;try{localStorage.setItem(key,muted?'1':'0')}catch{}sync();if(muted)pause();else unlock()};
 // A key or pointer event in the game grants the browser's autoplay permission.
 root.addEventListener('keydown',unlock,true);root.addEventListener('pointerdown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(started)unlock()});
 root.addEventListener('pagehide',()=>{active=false;pause()});
}
root.CaveAudio={snapshot,events,play,install,open(enabled){active=!!enabled;if(button){button.hidden=!active;sync()}if(active)unlock();else pause()},close(){active=false;pause()}};
})(typeof window==='undefined'?globalThis:window);

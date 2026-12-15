// Exploration state, independent of rendering and physics.
(function(root){
'use strict';
const tools=['pickaxe','hook','lantern','aquatic','spear'];
function migrate(n=0){
 return {version:1,tools:n>=2?['pickaxe']:[],items:[...(n>=1?['ore']:[]),...(n>=3?['pearl']:[])],discoveries:[],opened:[]};
}
function normalize(raw){
 if(typeof raw==='number')return migrate(raw);
 const unique=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length))]:[];
 return {version:1,tools:unique(raw?.tools).filter(x=>tools.includes(x)),items:unique(raw?.items),discoveries:unique(raw?.discoveries),opened:unique(raw?.opened)};
}
function allowed(state,req={}){
 return (req.tools||[]).every(x=>state.tools.includes(x))&&(req.items||[]).every(x=>state.items.includes(x))&&(req.discoveries||[]).every(x=>state.discoveries.includes(x));
}
function discover(state,id){if(!id||state.discoveries.includes(id))return false;state.discoveries.push(id);return true}
function open(state,gate){
 if(!gate?.id||!allowed(state,gate.requires))return false;
 if(!state.opened.includes(gate.id))state.opened.push(gate.id);
 return true;
}
function grant(state,kind,id){
 if(!['tools','items'].includes(kind)||typeof id!=='string'||!id||(kind==='tools'&&!tools.includes(id)))return false;
 if(!state[kind].includes(id))state[kind].push(id);return true;
}
const api={migrate,normalize,allowed,discover,open,grant};root.CaveExploration=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

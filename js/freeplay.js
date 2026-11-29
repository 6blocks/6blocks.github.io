import {convertArchive} from './levels.js';
const KEY='6blocks.freeplay.v1';
export function prepareFreeArchive(raw){
 const converted=convertArchive({levels:raw.levels.filter(s=>s.mode==='incastri')});
 return raw.levels.map(s=>({...s,...(s.mode==='incastri'?converted.find(c=>c.schemaId===s.schema_id):{id:s.level,schemaId:s.schema_id})}));
}
export async function loadFreeArchive(){const r=await fetch(new URL('../levels/freeplay.json',import.meta.url),{cache:'no-cache'});if(!r.ok)throw Error('Archivio Partita libera non disponibile');return prepareFreeArchive(await r.json());}
export function createFreeSessions(levels,storage=globalThis.localStorage,random=Math.random){
 let state={};try{state=JSON.parse(storage.getItem(KEY))||{};}catch{}
 const pool=key=>levels.filter(s=>`${s.mode}:${s.difficulty}`===key);
 const entry=key=>state[key]??(state[key]={used:[],game:null});
 function flush(){try{storage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
 return {get:key=>entry(key).game,find:(key,id)=>pool(key).find(s=>s.schemaId===id),save(key,game){entry(key).game=game;return flush();},choose(key){const all=pool(key),e=entry(key);if(!all.length)throw Error('Categoria non disponibile');const old=Array.isArray(e.used)?e.used.filter(id=>all.some(s=>s.schemaId===id)):[];let available=all.filter(s=>!old.includes(s.schemaId));let used=old;if(!available.length){available=all.length>1?all.filter(s=>s.schemaId!==old.at(-1)):all;used=[];}const pick=available[Math.floor(random()*available.length)];e.used=[...used,pick.schemaId];e.game=null;flush();return pick;}};
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {prepareFreeArchive,createFreeSessions} from '../js/freeplay.js';
import {step} from '../js/engine.js';
import {makeEngine,validState} from '../js/intrecci.js';
import {restoreSnapshot} from '../js/level-manager.js';
import {writeSession,readSession} from '../js/storage.js';
const raw=JSON.parse(fs.readFileSync(new URL('../levels/freeplay.json',import.meta.url))), levels=prepareFreeArchive(raw);
const canonical=o=>Array.isArray(o)?o.map(canonical):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,canonical(o[k])])):o;
const dir={alto:[0,-1],basso:[0,1],sinistra:[-1,0],destra:[1,0]};
const compact=ps=>ps.map(({id,x,y})=>({id,x,y}));
assert.equal(levels.length,20);assert.equal(new Set(levels.map(s=>s.schemaId)).size,20);
let steps=0,moves=0;
for(const s of raw.levels){const fields=['mode','columns','rows','rules_version',...(s.mode==='incastri'?['blocks','exits']:['anchors','ropes','layer_order'])];assert.equal(createHash('sha256').update(JSON.stringify(canonical(Object.fromEntries(fields.map(k=>[k,s[k]]))))).digest('hex'),s.checksum);const l=levels.find(l=>l.schemaId===s.schema_id);assert.equal(l.revision,s.revision);assert.equal(l.checksum,s.checksum);
 if(s.mode==='incastri'){const state={W:l.width,H:l.height,gates:l.gates,pieces:l.blocks.map(p=>({...p}))};const history=[];for(const m of s.solution){history.push(compact(state.pieces));const p=state.pieces.find(p=>p.sourceId===m.block);assert(p);for(let i=0;i<m.steps;i++){const r=step(state,p,...dir[m.direction]);assert(r);steps++;if(r==='removed')break;}if(state.pieces.length){const restored=restoreSnapshot(l,{pieces:compact(state.pieces),moves:history.length,history});assert(restored);assert.deepEqual(compact(restored.pieces),compact(state.pieces));}}assert.equal(state.pieces.length,0);}
 else {const e=makeEngine(l);for(const m of s.solution){const before=e.snapshot(),r=e.move(m.rope_id,m.from,m.to);assert(r);assert.deepEqual([...r.removed].sort((a,b)=>a-b),[...m.removed_rope_ids].sort((a,b)=>a-b));assert.equal(e.ropes.length,m.remaining_ropes);const after=e.snapshot();assert(validState(l,after));e.undo();assert.deepEqual(e.snapshot(),before);e.restore(after);moves++;}assert.equal(e.ropes.length,0);e.reset();assert.deepEqual(e.ropes,s.ropes);}
 console.log(s.schema_id,'OK SHA-256 + replay');}
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};const adventure={game:{schemaId:'INC-L01-001'},used:{1:['INC-L01-001']}};writeSession(adventure,storage);let free=createFreeSessions(levels,storage);const keys=['incastri:difficult','incastri:expert','intrecci:difficult','intrecci:expert'];for(const key of keys){let last;for(let i=0;i<10;i++){let ids=Array.from({length:5},()=>free.choose(key).schemaId);assert.equal(new Set(ids).size,5);assert.notEqual(ids[0],last);last=ids.at(-1);}free.save(key,{schemaId:last});}free=createFreeSessions(levels,storage);for(const key of keys)assert(free.find(key,free.get(key).schemaId));assert.deepEqual(readSession(storage),adventure);console.log(`20 hashes, ${steps} passi Incastri, ${moves} mosse Intrecci, 40 cicli estrazione, 4 salvataggi separati OK`);

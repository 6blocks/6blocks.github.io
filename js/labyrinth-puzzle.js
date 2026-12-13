import {step} from './engine.js';
import {loadArchive} from './levels.js';
import {markup} from './renderer.js';
const $=id=>document.getElementById(id),dialog=$('lab-puzzle'),svg=$('lab-board'),status=$('lab-puzzle-status');
let level,state,selected=null,history=[],moves=0,drag=null,done=false,opening=false;
const clone=x=>JSON.parse(JSON.stringify(x));
function publish(){window.dispatchEvent(new CustomEvent("lab-puzzle-progress",{detail:done?null:clone({state,history,moves})}));}function reset(){if(!level)return;state={W:level.width,H:level.height,gates:clone(level.gates),pieces:clone(level.blocks)};history=[];moves=0;selected=null;done=false;render();publish();}
function render(){if(!state)return;svg.innerHTML=markup({...state,drag:selected==null?null:{id:selected},previousVisual:[]});status.textContent=`Mosse ${moves} · Blocchi ${state.pieces.length}`;}
function move(dx,dy){if(!state||done||!dialog.open)return;const p=state.pieces.find(p=>p.id===selected);if(!p)return;const prior=clone(state);if(!step(state,p,dx,dy))return;history.push(prior);moves++;if(!state.pieces.includes(p))selected=null;render();if(state.pieces.length)publish();if(!state.pieces.length){done=true;status.textContent='Meccanismo risolto!';dialog.close();window.dispatchEvent(new Event('lab-puzzle-solved'));}}
window.addEventListener('lab-puzzle-open',async ev=>{if(opening||dialog.open)return;opening=true;dialog.show();status.textContent='Caricamento…';try{level=level||(await loadArchive()).find(x=>x.schemaId==='INC-L01-001');if(!level)throw Error('Schema assente');if(dialog.open){const saved=ev.detail;if(saved&&saved.state?.W===level.width&&saved.state?.H===level.height&&Array.isArray(saved.state.pieces)&&saved.state.pieces.length&&Array.isArray(saved.history)&&Number.isInteger(saved.moves)&&saved.moves===saved.history.length){state=clone(saved.state);history=clone(saved.history);moves=saved.moves;selected=null;done=false;render();}else reset();}}catch{status.textContent='Rompicapo non disponibile. Torna al labirinto e riprova.';}finally{opening=false;}});
$('lab-puzzle-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{drag=null;if(!done)window.dispatchEvent(new Event('lab-puzzle-close'));done=false;});
$('lab-puzzle-reset').onclick=reset;$('lab-puzzle-undo').onclick=()=>{if(!history.length||done)return;state=history.pop();moves--;selected=null;render();publish();};
for(const b of dialog.querySelectorAll('[data-dir]'))b.onclick=()=>move(...b.dataset.dir.split(',').map(Number));
svg.addEventListener('pointerdown',ev=>{const p=ev.target.closest('[data-id]');if(!p||!state||done)return;selected=Number(p.dataset.id);drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY};svg.setPointerCapture(ev.pointerId);render();});
svg.addEventListener('pointerup',ev=>{if(!drag||drag.id!==ev.pointerId)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;drag=null;if(Math.hypot(dx,dy)<10)return;const horizontal=Math.abs(dx)>Math.abs(dy),n=Math.max(1,Math.round(Math.abs(horizontal?dx:dy)/(svg.getBoundingClientRect().width/464*50)));for(let i=0;i<n&&!done&&dialog.open;i++)move(horizontal?Math.sign(dx):0,horizontal?0:Math.sign(dy));});svg.addEventListener('pointercancel',()=>drag=null);

window.addEventListener("lab-puzzle-discard",()=>{state=null;history=[];moves=0;selected=null;done=false;});

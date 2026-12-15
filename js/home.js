const home=document.querySelector('#home'),v=home.querySelector('video'),motion=document.querySelector('#motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let enabled=true,active=!home.hidden,token=0;try{enabled=localStorage.getItem('6blocks.home.motion')!=='off'}catch{}motion.checked=enabled;v.muted=true;
function sync(){const animate=enabled&&!reduced.matches;const run=animate&&active&&!document.hidden;const t=++token;home.classList.toggle('motion-off',!animate);document.body.classList.toggle('living-active',active);if(run){v.play().then(()=>{if(t===token)home.classList.add('video-playing')}).catch(()=>{if(t===token)home.classList.remove('video-playing')});}else{v.pause();home.classList.remove('video-playing')}}
window.setLivingHomeActive=value=>{active=Boolean(value);sync()};document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{++token;v.pause()});window.addEventListener('pageshow',sync);if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
const notice=document.querySelector('#notice');home.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>{document.querySelector('#notice-heading').textContent=b.dataset.name;notice.showModal()});document.querySelector('#settings').onclick=()=>document.querySelector('#settings-panel').showModal();document.querySelector('#help').onclick=()=>document.querySelector('#instructions').showModal();motion.onchange=()=>{enabled=motion.checked;try{localStorage.setItem('6blocks.home.motion',enabled?'on':'off')}catch{}sync()};v.addEventListener('error',()=>home.classList.remove('video-playing'));sync();

// Partita libera locale; nessun servizio online.
const selection=document.querySelector('#selection-panel');
function openSelection(kind){
  const local=kind==='Partita libera';
  selection.classList.toggle('free-glossy',local);
  selection.querySelector('.free-popup-header').hidden=!local;
  selection.querySelectorAll('.free-popup-subtitle,.free-mode-description').forEach(el=>el.hidden=true);
  const circular=selection.querySelector('input[value=circolari]');
  if(!local&&circular.checked)selection.querySelector('input[value=incastri]').checked=true;
  circular.disabled=!local;
  selection.querySelector('.circular-option').hidden=!local;
  selection.querySelector('.mode-standby').hidden=!local;
  document.querySelector('#selection-title').textContent=kind;
  document.querySelector('#selection-confirm').textContent=kind==='Partita libera'?'Gioca':'Sfida un amico';
  updateSelection();
  selection.showModal();
}
document.querySelector('#free-play').onclick=()=>openSelection('Partita libera');
document.querySelector('#friend-play').onclick=()=>openSelection('Sfida un amico');
function updateSelection(){
  const mode=selection.querySelector('[name="puzzle-mode"]:checked').value;
  const difficulty=selection.querySelector('[name="puzzle-difficulty"]:checked').value;
  const local=document.querySelector('#selection-title').textContent==='Partita libera';
  document.querySelector('#selection-confirm').textContent=local?(mode!=='circolari'&&window.hasFreePlay?.(mode,difficulty)?'Continua':'Gioca'):'Sfida un amico';
  document.querySelector('#selection-status').textContent=local?'':'La selezione è disponibile. L’avvio sarà disponibile in un prossimo aggiornamento.';
}
selection.addEventListener('change',updateSelection);
document.querySelector('#selection-confirm').onclick=()=>{
  const mode=selection.querySelector('[name="puzzle-mode"]:checked').value;
  const difficulty=selection.querySelector('[name="puzzle-difficulty"]:checked').value;
  if(document.querySelector('#selection-title').textContent==='Partita libera'){if(mode==='circolari'){selection.close();location.assign('./circular.html?difficulty='+encodeURIComponent(difficulty));return;}if(!window.startFreePlay){document.querySelector('#selection-status').textContent=!document.querySelector('#loading').hidden?'Caricamento degli schemi…':'Archivio Partita libera non disponibile. Riprova dopo un aggiornamento.';return;}selection.close();window.startFreePlay(mode,difficulty);return;}
  document.querySelector('#selection-status').textContent=`${mode==='incastri'?'Incastri':'Intrecci'} · ${difficulty==='difficile'?'Difficile':'Esperto'} — Prossimamente.`;
};
const shareURL='https://6blocks.github.io/',sharePanel=document.querySelector('#share-panel'),shareStatus=document.querySelector('#share-status');
document.querySelector('#share-app').onclick=async()=>{
  if(navigator.share){try{await navigator.share({title:'6 Blocks',url:shareURL});return}catch(e){if(e.name==='AbortError')return}}
  shareStatus.textContent='';sharePanel.showModal();
};
document.querySelector('#copy-share').onclick=async()=>{try{await navigator.clipboard.writeText(shareURL);shareStatus.textContent='Link copiato.'}catch{shareStatus.textContent='Copia manualmente il link mostrato sopra.'}};

// Avventura Labyrinth: pagina permanente, indipendente dagli archivi dei rompicapo.
const characterPanel=document.querySelector('#character-panel');
let protagonist='man';
function chooseProtagonist(value){protagonist=value==='woman'?'woman':'man';characterPanel.querySelectorAll('[data-character]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.character===protagonist)));}
document.querySelector('#play').addEventListener('click',()=>{let value='man';try{value=localStorage.getItem('lab-character')}catch{}chooseProtagonist(value);document.querySelector("#adventure-resume").hidden=!hasAdventure();document.querySelector("#character-confirm").textContent=hasAdventure()?"Nuova avventura":"Gioca";characterPanel.showModal();});
characterPanel.querySelectorAll('[data-character]').forEach(b=>b.addEventListener('click',()=>chooseProtagonist(b.dataset.character)));
function hasAdventure(){try{const x=JSON.parse(localStorage.getItem('lab-adventure-v1'));return x?.version===1&&['man','woman'].includes(x.character)&&!!x.state}catch{return false}}
document.querySelector('#adventure-resume').onclick=()=>{characterPanel.close();location.assign('./labyrinth.html?resume=1')};
document.querySelector('#character-confirm').onclick=()=>{if(hasAdventure()&&!confirm('Iniziare una nuova avventura? Il salvataggio precedente verrà sostituito.'))return;try{localStorage.setItem('lab-character',protagonist)}catch{}characterPanel.close();location.assign('./labyrinth.html?new=1&character='+encodeURIComponent(protagonist));};

// Configurazione Labyrinth, condivisa con il gioco.
const labModeSetting=document.getElementById('lab-setting-mode'),labSideSetting=document.getElementById('lab-setting-side'),labMonitorSetting=document.getElementById('lab-setting-monitor');
function labSetting(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
labModeSetting.value=['AUTO','LIGHT','STANDARD','PREMIUM'].includes(labSetting('lab-mode','AUTO'))?labSetting('lab-mode','AUTO'):'AUTO';
labSideSetting.value=labSetting('lab-side','SX')==='DX'?'DX':'SX';labMonitorSetting.checked=labSetting('lab-monitor','off')==='on';
for(const [el,key] of [[labModeSetting,'lab-mode'],[labSideSetting,'lab-side'],[labMonitorSetting,'lab-monitor']])el.addEventListener('change',()=>{try{localStorage.setItem(key,el.type==='checkbox'?(el.checked?'on':'off'):el.value)}catch{}});

const labExport=document.getElementById('lab-export-diagnostics');
function refreshLabDiagnostics(){labExport.disabled=!labSetting('lab-last-diagnostics','');}
refreshLabDiagnostics();document.getElementById('settings').addEventListener('click',refreshLabDiagnostics);
labExport.addEventListener('click',()=>{const data=labSetting('lab-last-diagnostics','');if(!data)return;const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Labyrinth-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});

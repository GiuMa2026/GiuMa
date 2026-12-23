'use strict';
const SUPA='https://jduwtbetmrvrxhvgeecb.supabase.co';
const SUPA_KEY='sb_publishable_UksaH_UPfj4XyoaZeSJxSg_5N5GArKX';
const app=document.getElementById('app');
const MENUS={
 menu1:['1 · Pizze Fritte e Panuozzi','#1593c7',false],
 menu2:['2 · Pizze Speciali e Ripiene','#159947',true],
 menu3:['3 · Pizze Bianche','#f28c13',true],
 menu4:['4 · Pizze Rosse','#c8102e',true],
 dolci:['5 · Dolci','#b83a7a',false],
 colazioni_dolci:['7 · Colazioni · Dolci','#b83a7a',false],
 creme:['7 · Colazioni · Creme','#d97706',false]
};
let menuData=load('menu_central',window.DOLCE_DEFAULT_MENU);
let newsData=load('news_cache',[]);
let extrasData=load('extras_central',[]);
const ORARI_DEFAULT=[
 {day:'Lunedì',hours:'CHIUSO'},{day:'Martedì',hours:'CHIUSO'},
 {day:'Mercoledì',hours:'18:30-22:00'},{day:'Giovedì',hours:'18:30-22:00'},
 {day:'Venerdì',hours:'18:30-22:00'},{day:'Sabato',hours:'18:30-22:00'},
 {day:'Domenica',hours:'18:30-22:00'},
 {day:'Tutte le domeniche · Colazioni',hours:'08:00-12:00'}];
let hoursData=load('hours_central',[]);
function christmasActive(){const d=new Date();return d.getFullYear()===2026&&d.getMonth()===11&&d.getDate()<=26}
function hoursRows(){const base=Array.isArray(hoursData)&&hoursData.length?hoursData:ORARI_DEFAULT;
 if(!christmasActive())return base;
 const sp=[{day:'🎄 Giovedì 24 dicembre',hours:'12:00-17:00'},{day:'🎄 Venerdì 25 dicembre',hours:'CHIUSO'},{day:'🎄 Sabato 26 dicembre',hours:'18:30-22:00'}];
 return[...sp,...base.filter(r=>!['giovedì','venerdì','sabato'].includes(String(r.day||'').toLowerCase()))]}
function todayName(){return['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'][new Date().getDay()]}
function hoursHtml(){const today=todayName();
 return`<section class="card"><h3 class="hourstitle">🕐 Orari di apertura</h3>`+
 hoursRows().map(r=>{const isToday=String(r.day||'').toLowerCase()===today.toLowerCase();
  const closed=String(r.hours||'').trim().toUpperCase()==='CHIUSO';
  return`<div class="hoursrow${isToday?' today':''}"><span>${esc(r.day)}${isToday?' · oggi':''}</span><strong class="${closed?'red':''}">${esc(r.hours)}</strong></div>`}).join('')+`</section>`}
function load(k,f){try{const v=JSON.parse(localStorage.getItem('dolce_'+k));return v??f}catch(e){return f}}
function save(k,v){try{localStorage.setItem('dolce_'+k,JSON.stringify(v))}catch(e){}}
function orderData(){const o=load('order',null);return o&&Array.isArray(o.lines)?o:{created_at:0,lines:[]}}
function saveOrder(o){if(o.lines.length&&!o.created_at)o.created_at=Date.now();if(!o.lines.length)o.created_at=0;save('order',o)}
function orderCount(){return orderData().lines.reduce((n,l)=>n+(l.qty||1),0)}
function parsePrice(s){const m=String(s||'').match(/([0-9]+(?:[.,][0-9]{1,2})?)/);return m?parseFloat(m[1].replace(',','.')):-1}
function fmtMoney(v){return v.toFixed(2).replace('.',',')+'€'}
function priceOptions(it){const p=(it.price||'').trim();if(!p)return[['','']];
 const out=p.split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{
  let label=line.replace(/\s*[0-9]+[.,][0-9]{2}\s*€?\s*$/,'').trim()||'Prezzo';
  return[label.charAt(0).toUpperCase()+label.slice(1),line];});
 return out.length?out:[['Prezzo',p]];}
function ingredientList(it){return String(it.ingredients||'').trim().replace(/^\(|\)$/g,'').split(',').map(x=>x.trim()).filter(Boolean).map(x=>x.charAt(0).toUpperCase()+x.slice(1))}
function extraOptions(it){
 const sweet=['dolci','colazioni_dolci','creme'].includes(it.menu_key);
 const own=new Set(ingredientList(it).map(x=>x.toLowerCase()));own.add(String(it.name||'').toLowerCase());
 if(!sweet&&Array.isArray(extrasData)&&extrasData.length){
  // Elenco scelto dal proprietario (centrale, salvato da Android col
  // codice): ordine suo, senza riproporre quelli gia' nella pizza.
  const seen=new Set(),out=[];
  for(const raw of extrasData){const n=String(raw||'').trim();if(!n)continue;
   const k=n.toLowerCase();if(own.has(k)||seen.has(k))continue;seen.add(k);out.push(n);}
  return out;}
 const count=new Map();
 const add=(name,n)=>{name=String(name||'').trim();if(!name||name.length>28)return;
  const cap=name.charAt(0).toUpperCase()+name.slice(1),k=cap.toLowerCase();
  if(own.has(k)||['base pizza','olio evo'].includes(k))return;
  count.set(cap,(count.get(cap)||0)+n);};
 if(sweet){menuData.filter(x=>x.menu_key==='creme').forEach(x=>add(x.name,1));}
 else{menuData.filter(x=>['menu1','menu2','menu3','menu4'].includes(x.menu_key))
  .forEach(x=>ingredientList(x).forEach(n=>add(n,1)));
  // Sempre in testa all'elenco salato (se non già nella pizza scelta).
  for(const [n,w] of [['Salame',200000],['Salame piccante',100000],['Prosciutto crudo',90000],['Patatine',80000],['Mozzarella',70000],['Mozzarella di bufala',60000]]){if(!own.has(n.toLowerCase()))count.set(n,w);else count.delete(n);}}
 return[...count.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'it')).slice(0,24).map(x=>x[0]);
}
function orderDateText(o){return o.created_at?new Date(o.created_at).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(',',' alle'):''}
function orderIsToday(o){if(!o.created_at)return true;const a=new Date(),b=new Date(o.created_at);return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
function photoFor(it){const ph=String(it.photo||'').trim();if(ph)return ph;
 // Foto Margherita inserita nella web: resta anche se il menu centrale/cache non ha foto.
 if(it.menu_key==='menu4'&&String(it.name||'').trim().toLowerCase()==='margherita')return'assets/margherita.jpg';
 return'';}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function btn(label,color,href,cls=''){const pill=cls.includes('pill');return `<a class="btn ${cls}" style="${pill?`--c:${color}`:`background:${color}`}" href="${href}">${label}</a>`}
function back(){return btn('← Menu','#c8102e','#/home')}
async function rpc(fn,body){
 const r=await fetch(SUPA+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
 if(!r.ok){let m='HTTP '+r.status;try{const j=await r.json();m=j.message||m}catch(e){}throw new Error(m)}
 const t=await r.text();return t?JSON.parse(t):null;
}
// Area proprietario: visibile la prima volta, finche' il titolare non
// attiva col codice segreto. Codice giusto: modalita' proprietario
// attiva su questo telefono (resta anche chiudendo, non lo chiede ogni
// volta) e la scritta resta solo a lui; agli altri sparisce (stato
// centrale sul server). Codice sbagliato: Non sei autorizzato e la
// scritta sparisce da questo telefono. Telefono nuovo (anche se gia'
// attiva su un altro): tenere premuto logo o titolo e inserire il
// codice segreto per riattivarla.
let ownerCode=load('owner_code','')||'';
function ownerDevice(){return !!load('owner_device',false)&&!!ownerCode}
function showOwnerButton(){
 if(ownerDevice())return true;
 if(load('owner_hidden',false))return false;
 if(load('owner_server_activated',false))return false;
 return true;}
async function refreshOwnerStatus(){
 try{
  const r=await rpc('dolce_owner_status',{});
  const act=!!(r&&r.activated);
  save('owner_server_activated',act);
  if(act&&!ownerDevice())save('owner_hidden',true);
  if(!location.hash||location.hash==='#/home')home();
 }catch(e){/* RPC non ancora creata/offline: scritta visibile la prima volta */}
}
async function ownerVerify(code){
 try{await rpc('dolce_owner_verify',{p_code:code})}
 catch(e){
  if(/dolce_owner_verify|404|schema cache/.test(e.message||'')){
   const cur=await rpc('dolce_extras_list',{});
   await rpc('dolce_extras_save',{p_code:code,p_items:Array.isArray(cur)?cur:[]});
  }else throw e;
 }
}
function ownerGate(){
 if(ownerDevice()){location.hash='#/proprietario';proprietario();return}
 const old=document.getElementById('ownermodal');if(old)old.remove();
 const m=document.createElement('div');m.id='ownermodal';m.className='modalback';
 m.innerHTML=`<section class="modal"><h3>Area proprietario</h3><p>Inserisci il codice segreto.</p>
 <input class="textin" id="ownercode" type="password" autocomplete="off" placeholder="Codice segreto">
 <p class="muted" id="ownererr"></p>
 <button class="btn" style="background:#c8102e" id="ownergo">Attiva</button>
 <button class="btn small" style="background:#777" id="ownercancel">Annulla</button></section>`;
 document.body.appendChild(m);
 const inp=document.getElementById('ownercode');inp.focus();
 document.getElementById('ownercancel').onclick=()=>m.remove();
 const go=async()=>{
  const code=inp.value.trim(),err=document.getElementById('ownererr');
  if(!code){err.textContent='Inserisci il codice segreto.';return}
  err.textContent='Controllo il codice…';
  try{await ownerVerify(code);ownerCode=code;
   save('owner_device',true);save('owner_code',code);save('owner_hidden',false);save('owner_server_activated',true);
   m.remove();alert('Modalità proprietario attivata su questo telefono.');
   location.hash='#/proprietario';proprietario()}
  catch(e){
   if(/sbagliato/.test(e.message||'')){save('owner_hidden',true);err.textContent='Non sei autorizzato.';home();}
   else err.textContent='Codice non controllato: '+(e.message||e)}
 };
 document.getElementById('ownergo').onclick=go;
 inp.onkeydown=e=>{if(e.key==='Enter')go()};
}
function proprietario(){
 if(!ownerDevice()){home();return}
 const hours=hoursRows().map(r=>`${r.day} | ${r.hours}`).join('\n');
 const extras=(Array.isArray(extrasData)?extrasData:[]).join('\n');
 app.innerHTML=back()+`<h2 style="color:#c8102e">Area proprietario</h2>
 <section class="card"><h3>📣 Pubblica novità per tutti</h3>
 <input class="textin" id="owntitle" placeholder="Titolo novità">
 <textarea class="textin" id="ownbody" rows="3" placeholder="Testo novità"></textarea>
 <input class="textin" id="ownimage" placeholder="Indirizzo foto https:// (facoltativo)">
 <input class="textin" id="ownlink" placeholder="Link foto/video Facebook https:// (facoltativo)">
 <button class="btn" style="background:#159947" id="ownpub">📣 Pubblica e avvisa tutti</button></section>
 <section class="card"><h3>🕐 Orari di apertura</h3>
 <p class="muted">Una riga per giorno: Giorno | Orario (oppure CHIUSO).</p>
 <textarea class="textin" id="ownhours" rows="8">${esc(hours)}</textarea>
 <button class="btn" style="background:#5b4636" id="ownsavehours">💾 Salva orari per tutti i clienti</button></section>
 <section class="card"><h3>🧂 Ingredienti da aggiungere</h3>
 <p class="muted">Un ingrediente per riga, nell'ordine voluto. Vuoto = elenco automatico dal menu.</p>
 <textarea class="textin" id="ownextras" rows="8">${esc(extras)}</textarea>
 <button class="btn" style="background:#159947" id="ownsaveextras">💾 Salva elenco per tutti i clienti</button></section>
 <p class="muted center">Modifica menu e foto: dall'app Android, stessa Area proprietario col codice segreto.</p>
 <button class="btn" style="background:#c8102e" id="ownlock">Esci dalla modalità proprietario (questo telefono)</button>`;
 const val=id=>document.getElementById(id).value.trim();
 document.getElementById('ownpub').onclick=async e=>{
  if(!val('owntitle')){alert('Scrivi il titolo della novità.');return}
  e.target.disabled=true;e.target.textContent='Pubblico…';
  try{await rpc('dolce_news_publish',{p_code:ownerCode,p_title:val('owntitle'),p_body:val('ownbody'),p_image:val('ownimage'),p_link:val('ownlink')});
   alert('Novità pubblicata: notifica a tutti i clienti.');location.hash='#/novita';novita()}
  catch(err){e.target.disabled=false;e.target.textContent='📣 Pubblica e avvisa tutti';alert('Non pubblicata: '+(err.message||err))}};
 document.getElementById('ownsavehours').onclick=async()=>{
  const items=val('ownhours').split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{
   const i=line.indexOf('|');return i<0?{day:line,hours:''}:{day:line.slice(0,i).trim(),hours:line.slice(i+1).trim()}});
  if(!items.length||items.length>14){alert('Orari non validi: da 1 a 14 righe.');return}
  try{await rpc('dolce_hours_save',{p_code:ownerCode,p_items:items});hoursData=items;save('hours_central',items);
   alert('Orari salvati per tutti i clienti.')}catch(err){alert('Orari non salvati: '+(err.message||err))}};
 document.getElementById('ownsaveextras').onclick=async()=>{
  const items=val('ownextras').split('\n').map(x=>x.trim()).filter(Boolean);
  if(items.length>60){alert('Elenco troppo lungo: massimo 60 ingredienti.');return}
  try{await rpc('dolce_extras_save',{p_code:ownerCode,p_items:items});extrasData=items;save('extras_central',items);
   alert('Elenco salvato per tutti i clienti.')}catch(err){alert('Elenco non salvato: '+(err.message||err))}};
 document.getElementById('ownlock').onclick=()=>{ownerCode='';save('owner_device',false);save('owner_code','');save('owner_hidden',true);alert('Modalità proprietario disattivata su questo telefono. Per riattivarla tieni premuto il logo e inserisci il codice segreto.');location.hash='#/home';home()};
}
(function(){
 let timer=null;
 const start=e=>{clearTimeout(timer);timer=setTimeout(ownerGate,900)};
 const stop=()=>clearTimeout(timer);
 document.querySelectorAll('.head img,.head h1').forEach(el=>{
  el.addEventListener('pointerdown',start);
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,stop));
  el.addEventListener('contextmenu',e=>e.preventDefault());
 });
})();
function kindLabel(item){
 const title=(item.title||'').toLowerCase(),body=(item.body||'').toLowerCase();
 const image=(item.image_url||'').trim(),link=(item.link_url||'').trim().toLowerCase();
 if(title.includes('menu aggiornato')||title.includes('menù aggiornato')||body.includes('aggiornato il menu')||body.includes('aggiornato il menù'))return'🍕 Menu aggiornato';
 const video=/\/reel|\/videos\/|\/video\/|watch\?|fb\.watch|\.mp4/.test(link)||title.includes('video');
 const photo=!!image||link.includes('/photo')||link.includes('photo.php')||title.includes('foto');
 if(video&&photo&&!image)return'▶ Nuovo video';
 if(video&&!photo)return'▶ Nuovo video';
 if(photo&&!video)return'📷 Nuova foto';
 if(video&&photo)return'📷 Nuova foto / video';
 if(link)return'📷 Nuova foto / video';
 return'📣 Nuova novità';
}
function notificationTitle(item){
 const l=kindLabel(item);
 if(l.includes('Menu aggiornato'))return'Dolce Teglia ha aggiornato il menu';
 if(l.includes('foto / video'))return'Dolce Teglia ha inserito una nuova foto/video';
 if(l.includes('Nuova foto'))return'Dolce Teglia ha inserito una nuova foto';
 if(l.includes('Nuovo video'))return'Dolce Teglia ha inserito un nuovo video';
 return'Dolce Teglia ha inserito una nuova novità';
}
function history(){return load('notifications_history',[])}
function unread(){return history().filter(x=>!x.read).length}
/* Suono approvato da Maurizio: squillo StarTAC + voce femminile
   dolce «nuova novità da Dolce Teglia» (file identico all'anteprima).
   Su iPhone web puo' suonare solo ad app aperta: senza push server
   niente avviso (e niente suono) ad app chiusa. iOS chiede anche un
   primo tocco nell'app prima di far partire l'audio: il suono viene
   sbloccato al primo tocco e, se la novita' arriva prima, parte a
   quel tocco (entro 10 minuti). Una volta sola anche se arrivano
   piu' novita' insieme. */
let notifAudio=null,notifAudioUnlocked=false,pendingNotifSoundAt=0;
function getNotifAudio(){if(!notifAudio){notifAudio=new Audio('assets/notifica-nuova-novita.mp3');notifAudio.preload='auto';}return notifAudio;}
function playNotifSound(){
 const a=getNotifAudio();
 try{a.currentTime=0;}catch(e){}
 const pr=a.play();
 if(pr&&pr.catch)pr.catch(()=>{pendingNotifSoundAt=Date.now();});
}
document.addEventListener('pointerdown',()=>{
 if(pendingNotifSoundAt&&Date.now()-pendingNotifSoundAt<10*60*1000){
  pendingNotifSoundAt=0;notifAudioUnlocked=true;playNotifSound();return;}
 if(notifAudioUnlocked)return;
 const a=getNotifAudio();a.muted=true;
 const pr=a.play();
 if(pr&&pr.then)pr.then(()=>{a.pause();try{a.currentTime=0;}catch(e){}a.muted=false;notifAudioUnlocked=true;}).catch(()=>{a.muted=false;});
 else{a.muted=false;notifAudioUnlocked=true;}
},{passive:true});
async function showLocalNotification(item){
 if(!('Notification'in window)||Notification.permission!=='granted')return;
 try{
  const reg=await navigator.serviceWorker.ready;
  // silent: il suono lo fa playNotifSound, una volta sola, senza
  // sovrapporre il suono di sistema dell'iPhone.
  await reg.showNotification(notificationTitle(item),{body:(item.title||'Tocca per vederla nell’app.'),icon:'assets/icon-192.png',badge:'assets/icon-192.png',tag:'dolce-'+item.id,silent:true,data:{url:'./#/notifiche'}});
 }catch(e){}
}
let newsRefreshPromise=null;
function refreshNews(notify=true){
 // Controlli insieme (apertura, ritorno in primo piano, timer):
 // uno solo alla volta, niente notifiche o suoni doppi.
 if(newsRefreshPromise)return newsRefreshPromise;
 newsRefreshPromise=refreshNewsInner(notify).finally(()=>{newsRefreshPromise=null;});
 return newsRefreshPromise;
}
const CHRISTMAS_ITEM={id:'orari-natale-2026',title:'Orari di Natale',body:'Orari di Natale Dolce Teglia: 24 dicembre 12:00-17:00, 25 dicembre chiuso, 26 dicembre 18:30-22:00.',image_url:'',link_url:''};
async function refreshNewsInner(notify=true){
 let a=[];try{a=await rpc('dolce_news_list',{p_limit:30});}catch(e){if(!christmasActive())throw e;}
 if(christmasActive()&&Array.isArray(a))a=[CHRISTMAS_ITEM,...a.filter(x=>x.id!==CHRISTMAS_ITEM.id)];
 newsData=Array.isArray(a)?a:[];save('news_cache',newsData);
 const seen=new Set(load('news_seen',[]));
 const first=!localStorage.getItem('dolce_news_baseline');
 const deleted=new Set(load('notifications_deleted',[]));
 const old=new Map(history().map(x=>[x.id,x]));
 const fresh=[];
 for(const item of newsData){
  if(!item.id)continue;
  if(!seen.has(item.id)){seen.add(item.id);if(!first||item.id==='orari-natale-2026')fresh.push(item);}
 }
 save('news_seen',[...seen].slice(-200));localStorage.setItem('dolce_news_baseline','1');
 const freshIds=new Set(fresh.map(x=>x.id));
 const merged=[];
 for(const item of newsData){
  if(!item.id||deleted.has(item.id))continue;
  const prev=old.get(item.id);
  merged.push({...item,kind_label:kindLabel(item),notification_title:notificationTitle(item),received_at:prev?.received_at||Date.now(),read:prev?!!prev.read:(first||!freshIds.has(item.id))});
 }
 for(const x of old.values())if(!merged.some(y=>y.id===x.id)&&!deleted.has(x.id))merged.push(x);
 save('notifications_history',merged.slice(0,100));
 if(notify&&fresh.length){playNotifSound();for(const item of [...fresh].reverse())await showLocalNotification(item);}
 return newsData;
}
async function refreshMenu(){
 const a=await rpc('dolce_menu_list',{});
 if(Array.isArray(a)&&a.length){menuData=a;save('menu_central',a);}
 try{const ex=await rpc('dolce_extras_list',{});
  if(Array.isArray(ex)){extrasData=ex;save('extras_central',ex);}}catch(e){}
 try{const h=await rpc('dolce_hours_list',{});
  if(Array.isArray(h)&&h.length){hoursData=h;save('hours_central',h);}}catch(e){}
}
function isIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function standalone(){return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function installBox(){
 if(standalone())return'';
 if(isIOS())return`<section class="install"><strong>Per metterla sull’iPhone:</strong><br>1. Tocca <strong>Condividi</strong> in Safari.<br>2. Tocca <strong>Aggiungi alla schermata Home</strong>.<br>3. Apri <strong>Dolce Teglia</strong> dalla nuova icona.</section>`;
 return`<section class="install"><strong>App web:</strong> dal menu del browser scegli <strong>Installa app</strong> oppure <strong>Aggiungi alla schermata Home</strong>.</section>`;
}
function home(){
 const u=unread();
 app.innerHTML=`<h2 class="red">Menu</h2>${installBox()}
 ${btn('1 · Pizze Fritte e Panuozzi','#1593c7','#/menu/menu1','pill')}
 ${btn('2 · Pizze Speciali e Ripiene','#159947','#/menu/menu2','pill')}
 ${btn('3 · Pizze Bianche','#f28c13','#/menu/menu3','pill')}
 ${btn('4 · Pizze Rosse','#c8102e','#/menu/menu4','pill')}
 ${btn('5 · Dolci','#b83a7a','#/menu/dolci','pill')}
 ${btn('6 · Novità','#1877f2','#/novita','pill')}
 ${btn('7 · Colazioni','#8a5a2b','#/colazioni','pill')}
 ${btn('Chi siamo','#7a3e1d','#/chi-siamo','pill')}
 ${btn('Contatti','#5b4636','#/contatti','pill')}
 ${btn('Notifiche'+(u?`<span class="badge">${u} nuove</span>`:''),'#6d28d9','#/notifiche','pill')}
 ${showOwnerButton()?'<button class="btn" style="background:#222" id="ownerbtn">🔒 Area proprietario</button>':''}`;
 const ob=document.getElementById('ownerbtn');if(ob)ob.onclick=ownerGate;
}
function menuPage(key){
 const [title,color,note]=MENUS[key]||MENUS.menu1;
 const rows=menuData.filter(x=>x.menu_key===key);
 let html=back()+'<p class="center muted"><strong>Scorri il menu e tocca il nome per scegliere.</strong></p>',last='',any=false;
 if(key==='creme'){
  html+=`<h2 style="color:${color}">Creme</h2><p class="center"><strong>Decidi la farcia per la tua brioche<br>tra le seguenti proposte:</strong></p><img class="bigimg" src="assets/creme.jpg" alt="Creme Dolce Teglia">`;
 }
 for(const it of rows){
  any=true;const idx=menuData.indexOf(it);
  if(key!=='creme'&&it.section!==last){html+=`<h2 style="color:${color}">${esc(it.section||title)}</h2>`;last=it.section;}
  // Foto solo nella scheda, non nel menu (richiesta Maurizio).
  html+=`<a class="card cardlink" href="#/scheda/${idx}"><div class="item"><h3>${key==='creme'?'• ':''}${esc(it.name)} ›</h3>${it.price?`<div class="price" style="color:${color}">${esc(it.price)}</div>`:''}</div>${it.ingredients?`<div class="ing">${esc(it.ingredients)}</div>`:''}</a>`;
 }
 if(!any)html+=`<h2 style="color:${color}">${esc(title)}</h2><p class="center">Menu in arrivo.</p>`;
 if(note)html+=`<p class="note">SU TUTTE LE NOSTRE PIZZE AGGIUNGIAMO GRANA PADANO<br>OGNI TEGLIA FINO A 4 GUSTI DIVERSI</p>`;
 app.innerHTML=html;
}
function colazioni(){app.innerHTML=back()+`<h2 style="color:#8a5a2b">Colazioni</h2>`+btn('Dolci','#b83a7a','#/menu/colazioni_dolci')+btn('Creme','#d97706','#/menu/creme')}
function chiSiamo(){app.innerHTML=back()+`<h2 style="color:#7a3e1d">Chi siamo</h2><img class="bigimg" src="assets/manifesto.jpg" alt="Foto manifesto Dolce Teglia"><section class="card text">${esc(window.DOLCE_CHI_SIAMO)}</section>`}
function contatti(){
 const dest=encodeURIComponent('DOLCE TEGLIA Via Postumia Ovest, 227, 31048 Olmi TV');
 app.innerHTML=back()+`<h2 style="color:#5b4636">Contatti</h2><section class="card center"><p class="text"><strong>DOLCE TEGLIA
Via Postumia Ovest, 227, 31048 Olmi TV
Telefono: 376 185 0933</strong></p></section>
 ${hoursHtml()}
 <a class="btn" style="background:#159947" href="tel:+393761850933">📞 Chiama</a>
 <button class="btn" style="background:#1877f2" id="viewcall">👀📞 Visualizza ordine e chiama${orderCount()?` (${orderCount()})`:''}</button>
 <button class="btn" style="background:#c8102e" id="delorder">🗑 Elimina ordine</button>
 <a class="btn" style="background:#5b4636" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${dest}">📍 Indicazioni stradali</a>`;
 bindViewCall();
 bindDeleteOrder(()=>contatti());
}
function bindDeleteOrder(after){
 const b=document.getElementById('delorder');if(!b)return;
 b.onclick=()=>{const o=orderData();
  if(!o.lines.length){alert('Nessun ordine da eliminare.');return;}
  if(confirm('Elimina ordine?\nOrdine del '+orderDateText(o)+'. Viene cancellato da questo telefono.')){saveOrder({created_at:0,lines:[]});after();}};
}
function lineHtml(l){
 let h=`<p class="text"><strong>${l.qty||1} × ${esc(l.name)}${l.formato?` (${esc(l.formato)})`:''}</strong>`;
 if(l.senza&&l.senza.length)h+=`<br>Ingredienti da togliere: ${esc(l.senza.join(', '))}`;
 if(l.aggiungi&&l.aggiungi.length)h+=`<br>Ingredienti da aggiungere: ${esc(l.aggiungi.join(', '))}`;
 if(l.note)h+=`<br>Nota: ${esc(l.note)}`;
 return h+'</p>';
}
function scheda(idx){
 const it=menuData[idx];
 if(!it){home();return;}
 const color=(MENUS[it.menu_key]||[])[1]||'#c8102e';
 const opts=priceOptions(it),ings=ingredientList(it);
 let qty=1,sel=0;const extras=[];
 app.innerHTML=`<a class="btn" style="background:${color}" href="#/menu/${esc(it.menu_key)}">← Torna al menu</a>
 <h2 style="color:${color}">${esc(it.name)}</h2>
 ${it.section?`<p class="center muted"><strong>${esc(it.section)}</strong></p>`:''}
 ${photoFor(it)?`<img class="bigimg" src="${esc(photoFor(it))}" alt="Foto ${esc(it.name)}">`:'<section class="card center photoplaceholder">📷<br>Foto in arrivo</section>'}
 ${it.ingredients?`<p class="center text">${esc(it.ingredients)}</p>`:''}
 ${opts.length>1?`<h3 class="formh">Formato</h3>`+opts.map((o,i)=>`<label class="checkrow"><input type="radio" name="formato" value="${i}"${i===0?' checked':''}> ${esc(o[0])}</label>`).join(''):''}
 <h3 class="formh">Quantità</h3>
 <div class="qtyrow"><button class="qtybtn" id="qminus" style="background:#c8102e">−</button><div class="qtyval" id="qval">1</div><button class="qtybtn" id="qplus" style="background:#159947">＋</button></div>
 ${ings.length?`<h3 class="formh">Ingredienti da togliere</h3><p class="muted">Togli la spunta a quelli che non vuoi.</p>`+ings.map(n=>`<label class="checkrow"><input type="checkbox" class="ingcheck" value="${esc(n)}" checked> ${esc(n)}</label>`).join(''):''}
 <h3 class="formh">Ingredienti da aggiungere</h3>
 <p class="muted">Metti la spunta a quelli che vuoi aggiungere.</p>
 <div class="extragrid">${extraOptions(it).map(n=>`<label class="checkrow extracheckrow"><input type="checkbox" class="extracheck" value="${esc(n)}"> ${esc(n)}</label>`).join('')}</div>
 <p class="muted"><strong>Oppure scrivilo a mano</strong> se non c’è nell’elenco:</p>
 <input class="textin" id="extrain" placeholder="Scrivi l’ingrediente…">
 <button class="btn small" style="background:#159947" id="addextra">＋ Aggiungi quello scritto</button>
 <div id="extrabox"></div>
 <input class="textin" id="notein" placeholder="Nota (facoltativo)">
 <button class="btn" style="background:#159947" id="putorder">🛒 Metti in ordine</button>`;
 const upd=()=>{document.getElementById('qval').textContent=qty;};
 document.querySelectorAll('input[name=formato]').forEach(r=>r.onchange=()=>{sel=+r.value;upd();});
 document.getElementById('qminus').onclick=()=>{if(qty>1)qty--;upd();};
 document.getElementById('qplus').onclick=()=>{if(qty<99)qty++;upd();};
 const drawExtras=()=>{document.getElementById('extrabox').innerHTML=extras.map((x,i)=>`<button class="btn small chip" data-i="${i}" style="background:#8a5a2b">＋ ${esc(x)}&nbsp;&nbsp;✕ togli</button>`).join('');
  document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{extras.splice(+c.dataset.i,1);drawExtras();});};
 document.getElementById('addextra').onclick=()=>{const inp=document.getElementById('extrain'),v=inp.value.trim();
  if(!v){alert("Scrivi l'ingrediente da aggiungere.");return;}extras.push(v);inp.value='';drawExtras();};
 document.getElementById('putorder').onclick=()=>{
  const senza=[...document.querySelectorAll('.ingcheck')].filter(c=>!c.checked).map(c=>c.value);
  const line={name:it.name,section:it.section||'',menu_key:it.menu_key,formato:opts.length>1?opts[sel][0]:'',qty,
   senza,aggiungi:[...new Map([...document.querySelectorAll('.extracheck')].filter(c=>c.checked).map(c=>c.value).concat(extras,[document.getElementById('extrain').value.trim()]).filter(Boolean).map(x=>[x.toLowerCase(),x])).values()],
   note:document.getElementById('notein').value.trim(),added_at:Date.now()};
  const o=orderData();o.lines.push(line);saveOrder(o);ordineConferma(line);};
 upd();
}
function ordineConferma(line){
 const o=orderData();
 app.innerHTML=`<h2 style="color:#159947">✅ Messo in ordine</h2>
 <section class="card">${lineHtml(line)}<p class="muted">Ordine del ${esc(orderDateText(o))}</p></section>
 ${btn('Continua a scegliere','#1877f2','#/home')}
 <button class="btn" style="background:#1877f2" id="viewcall">👀📞 Visualizza ordine e chiama</button>
 <a class="btn" style="background:#159947" href="tel:+393761850933">📞 Chiama</a>`;
 bindViewCall();
}
function bindViewCall(){
 const b=document.getElementById('viewcall');if(!b)return;
 b.onclick=()=>{
  location.hash='#/ordine';
  ordine();
  if(orderData().lines.length){
   setTimeout(()=>{location.href='tel:+393761850933';},700);
  }
 };
}
function ordine(){
 const o=orderData();
 let html=`<a class="btn" style="background:#5b4636" href="#/contatti">← Contatti</a><h2 style="color:#1877f2">Visualizza ordine</h2>`;
 if(!o.lines.length){
  app.innerHTML=html+`<p class="center text">Nessun ordine per ora.<br>Scorri un menu, tocca il nome e metti in ordine.</p>`+btn('Vai al menu','#c8102e','#/home');return;}
 html+=`<section class="card center"><p class="text"><strong>🗓 Ordine del ${esc(orderDateText(o))}</strong>${orderIsToday(o)?'':'<br><span class="red"><strong>⚠️ Ordine vecchio: controlla la data prima di chiamare.</strong></span>'}</p></section>`;
 o.lines.forEach((l,i)=>{
  html+=`<section class="card">${lineHtml(l)}<button class="btn small rmline" data-i="${i}" style="background:#c8102e">🗑 Togli dall'ordine</button></section>`;});
 html+=`<p class="muted">Quando chiami, leggi questa lista: nome, quantità, ingredienti da togliere e ingredienti da aggiungere.</p>
 <a class="btn" style="background:#159947" href="tel:+393761850933">📞 Chiama</a>
 ${btn('Continua a scegliere','#1877f2','#/home')}
 <button class="btn" style="background:#c8102e" id="delorder">🗑 Elimina ordine</button>`;
 app.innerHTML=html;
 document.querySelectorAll('.rmline').forEach(b=>b.onclick=()=>{const oo=orderData();oo.lines.splice(+b.dataset.i,1);saveOrder(oo);ordine();});
 bindDeleteOrder(()=>ordine());
}
function newsCard(item){
 return`<section class="card"><div class="kind" style="color:#1877f2">${esc(item.kind_label||kindLabel(item))}</div>
 <h3 class="red">${esc(item.title||'Novità')}</h3>${item.body?`<p class="text">${esc(item.body)}</p>`:''}
 ${item.image_url?`<img class="newsimg" loading="lazy" src="${esc(item.image_url)}" alt="Foto novità Dolce Teglia">`:''}
 ${item.link_url?`<a class="btn small" style="background:#1877f2" target="_blank" rel="noopener" href="${esc(item.link_url)}">▶ Apri foto / video</a>`:''}</section>`;
}
async function novita(){
 app.innerHTML=back()+`<h2 style="color:#1877f2">Novità</h2><div id="news">${newsData.length?newsData.map(newsCard).join(''):'<p class="center">Carico le novità…</p>'}</div>`;
 try{await refreshNews(true);const el=document.getElementById('news');if(el)el.innerHTML=newsData.length?newsData.map(newsCard).join(''):'<p class="center">Nessuna novità per ora.</p>';}
 catch(e){const el=document.getElementById('news');if(el&&!newsData.length)el.innerHTML='<p class="center">Novità non disponibili ora. Controlla la connessione e riprova.</p>';}
}
function fmtDate(item){
 const d=item.created_at?new Date(item.created_at):new Date(item.received_at||Date.now());
 return isNaN(d)?'':d.toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
}
function permissionBox(){
 if(!('Notification'in window))return`<section class="install">Questo browser non mostra avvisi. Le notifiche restano comunque salvate qui dentro quando apri l’app.</section>`;
 if(Notification.permission==='granted')return`<section class="install"><strong>Avvisi attivi.</strong> Quando apri Dolce Teglia e c’è una nuova foto, video, novità o menu, l’iPhone può mostrarti l’avviso e suona «nuova novità da Dolce Teglia» (dopo il primo tocco nell’app). Ad app chiusa l’avviso non arriva. Qui sotto ritrovi tutto in seguito.</section>`;
 if(Notification.permission==='denied')return`<section class="install"><strong>Avvisi bloccati nelle impostazioni iPhone.</strong> Puoi riattivarli da Impostazioni → Notifiche → Dolce Teglia. Qui sotto ritrovi comunque le novità quando apri l’app.</section>`;
 return`<button class="btn" style="background:#6d28d9" id="allow">🔔 Attiva avvisi</button><p class="muted center">Su iPhone prima aggiungi Dolce Teglia alla schermata Home e aprila dalla sua icona.</p>`;
}
async function notifiche(){
 const h=history();
 app.innerHTML=back()+`<h2 style="color:#6d28d9">🔔 Notifiche</h2>
 <p>Qui ritrovi in seguito tutte le notifiche: nuove foto, video, novità e menu aggiornato.</p>${permissionBox()}
 <div id="hist">${historyHtml(h)}</div>`;
 const allow=document.getElementById('allow');
 if(allow)allow.onclick=async()=>{try{await Notification.requestPermission()}catch(e){}notifiche();};
 bindHistory();
 try{await refreshNews(true);const el=document.getElementById('hist');if(el){el.innerHTML=historyHtml(history());bindHistory();markAllReadSoon();}}
 catch(e){}
 markAllReadSoon();
}
function historyHtml(h){
 if(!h.length)return`<p class="center">Nessuna notifica per ora.<br>Quando Dolce Teglia pubblica una foto, un video, una novità o aggiorna il menu, la trovi qui.</p>`;
 return`<button class="btn small" style="background:#c8102e" id="delall">🗑 Cancella tutte le notifiche</button>`+h.map(item=>`
 <section class="card ${item.read?'':'unread'}">
  <div class="kind" style="color:#6d28d9">${esc(item.kind_label||kindLabel(item))}${item.read?'':' · <span class="newtag">NUOVA</span>'}</div>
  <h3 class="red">${esc(item.notification_title||notificationTitle(item))}</h3>
  ${item.title?`<p><strong>${esc(item.title)}</strong></p>`:''}${item.body&&item.body!==item.title?`<p class="text">${esc(item.body)}</p>`:''}
  <p class="muted">${esc(fmtDate(item))}</p>
  ${item.image_url?`<img class="newsimg" loading="lazy" src="${esc(item.image_url)}" alt="Foto notifica Dolce Teglia">`:''}
  ${item.link_url?`<a class="btn small" style="background:#1877f2" target="_blank" rel="noopener" href="${esc(item.link_url)}">▶ Vedi foto / video</a>`:''}
  <a class="btn small" style="background:#6d28d9" href="#/novita">👀 Vedi in Novità</a>
  <button class="btn small delone" style="background:#c8102e" data-id="${esc(item.id)}">🗑 Cancella notifica</button>
 </section>`).join('');
}
function bindHistory(){
 const all=document.getElementById('delall');
 if(all)all.onclick=()=>{if(confirm('Cancella tutte le notifiche? Le novità restano nella sezione Novità.')){deleteHistory(null);notifiche();}};
 document.querySelectorAll('.delone').forEach(b=>b.onclick=()=>{deleteHistory(b.dataset.id);notifiche();});
}
function deleteHistory(id){
 const deleted=new Set(load('notifications_deleted',[]));
 const kept=[];
 for(const x of history()){if(id===null||x.id===id)deleted.add(x.id);else kept.push(x);}
 if(id)deleted.add(id);
 save('notifications_deleted',[...deleted]);save('notifications_history',kept);
}
let readTimer=null;
function markAllReadSoon(){
 clearTimeout(readTimer);
 readTimer=setTimeout(()=>{const h=history().map(x=>({...x,read:true}));save('notifications_history',h);},1200);
}
function route(){
 const h=(location.hash||'#/home').replace(/^#\//,'');
 window.scrollTo(0,0);
 if(h.startsWith('menu/'))menuPage(h.slice(5));
 else if(h.startsWith('scheda/'))scheda(+h.slice(7));
 else if(h==='ordine')ordine();
 else if(h==='colazioni')colazioni();
 else if(h==='chi-siamo')chiSiamo();
 else if(h==='contatti')contatti();
 else if(h==='novita')novita();
 else if(h==='notifiche')notifiche();
 else if(h==='proprietario')proprietario();
 else home();
}
window.addEventListener('hashchange',route);
route();
refreshMenu().then(()=>{if(location.hash.startsWith('#/menu/')||location.hash==='#/contatti')route()}).catch(()=>{});
refreshNews(true).then(()=>{if(!location.hash||location.hash==='#/home')home()}).catch(()=>{});refreshOwnerStatus();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshMenu().catch(()=>{});refreshNews(true).then(()=>{if(!location.hash||location.hash==='#/home')home()}).catch(()=>{});}});
setInterval(()=>{if(!document.hidden)refreshNews(true).catch(()=>{})},5*60*1000);
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

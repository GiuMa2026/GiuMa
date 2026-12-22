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
function load(k,f){try{const v=JSON.parse(localStorage.getItem('dolce_'+k));return v??f}catch(e){return f}}
function save(k,v){try{localStorage.setItem('dolce_'+k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function btn(label,color,href,cls=''){return `<a class="btn ${cls}" style="background:${color}" href="${href}">${label}</a>`}
function back(){return btn('← Menu','#c8102e','#/home')}
async function rpc(fn,body){
 const r=await fetch(SUPA+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
 if(!r.ok)throw new Error('HTTP '+r.status);
 return r.json();
}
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
async function showLocalNotification(item){
 if(!('Notification'in window)||Notification.permission!=='granted')return;
 try{
  const reg=await navigator.serviceWorker.ready;
  await reg.showNotification(notificationTitle(item),{body:(item.title||'Tocca per vederla nell’app.'),icon:'assets/icon-192.png',badge:'assets/icon-192.png',tag:'dolce-'+item.id,data:{url:'./#/notifiche'}});
 }catch(e){}
}
async function refreshNews(notify=true){
 const a=await rpc('dolce_news_list',{p_limit:30});
 newsData=Array.isArray(a)?a:[];save('news_cache',newsData);
 const seen=new Set(load('news_seen',[]));
 const first=!localStorage.getItem('dolce_news_baseline');
 const deleted=new Set(load('notifications_deleted',[]));
 const old=new Map(history().map(x=>[x.id,x]));
 const fresh=[];
 for(const item of newsData){
  if(!item.id)continue;
  if(!seen.has(item.id)){seen.add(item.id);if(!first)fresh.push(item);}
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
 if(notify)for(const item of [...fresh].reverse())await showLocalNotification(item);
 return newsData;
}
async function refreshMenu(){
 const a=await rpc('dolce_menu_list',{});
 if(Array.isArray(a)&&a.length){menuData=a;save('menu_central',a);}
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
 ${btn('1 · Pizze Fritte e Panuozzi','#1593c7','#/menu/menu1')}
 ${btn('2 · Pizze Speciali e Ripiene','#159947','#/menu/menu2')}
 ${btn('3 · Pizze Bianche','#f28c13','#/menu/menu3')}
 ${btn('4 · Pizze Rosse','#c8102e','#/menu/menu4')}
 ${btn('5 · Dolci','#b83a7a','#/menu/dolci')}
 ${btn('6 · Novità','#1877f2','#/novita')}
 ${btn('7 · Colazioni','#8a5a2b','#/colazioni')}
 ${btn('Chi siamo','#7a3e1d','#/chi-siamo')}
 ${btn('Contatti','#5b4636','#/contatti')}
 ${btn('🔔 Notifiche'+(u?`<span class="badge">${u} nuove</span>`:''),'#6d28d9','#/notifiche')}`;
}
function menuPage(key){
 const [title,color,note]=MENUS[key]||MENUS.menu1;
 const rows=menuData.filter(x=>x.menu_key===key);
 let html=back(),last='',any=false;
 if(key==='creme'){
  html+=`<h2 style="color:${color}">Creme</h2><p class="center"><strong>Decidi la farcia per la tua brioche<br>tra le seguenti proposte:</strong></p><img class="bigimg" src="assets/creme.jpg" alt="Creme Dolce Teglia">`;
 }
 for(const it of rows){
  any=true;
  if(key!=='creme'&&it.section!==last){html+=`<h2 style="color:${color}">${esc(it.section||title)}</h2>`;last=it.section;}
  html+=`<section class="card"><div class="item"><h3>${key==='creme'?'• ':''}${esc(it.name)}</h3>${it.price?`<div class="price" style="color:${color}">${esc(it.price)}</div>`:''}</div>${it.ingredients?`<div class="ing">${esc(it.ingredients)}</div>`:''}</section>`;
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
 <a class="btn" style="background:#159947" href="tel:+393761850933">📞 Chiama</a>
 <a class="btn" style="background:#c8102e" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${dest}">📍 Indicazioni stradali</a>`;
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
 if(Notification.permission==='granted')return`<section class="install"><strong>Avvisi attivi.</strong> Quando apri Dolce Teglia e c’è una nuova foto, video, novità o menu, l’iPhone può mostrarti l’avviso. Qui sotto ritrovi tutto in seguito.</section>`;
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
 else if(h==='colazioni')colazioni();
 else if(h==='chi-siamo')chiSiamo();
 else if(h==='contatti')contatti();
 else if(h==='novita')novita();
 else if(h==='notifiche')notifiche();
 else home();
}
window.addEventListener('hashchange',route);
route();
refreshMenu().then(()=>{if(location.hash.startsWith('#/menu/'))route()}).catch(()=>{});
refreshNews(true).then(()=>{if(!location.hash||location.hash==='#/home')home()}).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshMenu().catch(()=>{});refreshNews(true).then(()=>{if(!location.hash||location.hash==='#/home')home()}).catch(()=>{});}});
setInterval(()=>{if(!document.hidden)refreshNews(true).catch(()=>{})},5*60*1000);
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

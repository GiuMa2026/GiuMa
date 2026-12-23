const CACHE='dolce-teglia-web-v17';
const ASSETS=['./','index.html','app.css','app.js','data.js','manifest.webmanifest','assets/logo.jpg','assets/manifesto.jpg','assets/creme.jpg','assets/margherita.jpg','assets/icon-192.png','assets/icon-512.png','assets/apple-touch-icon.png','assets/notifica-nuova-novita.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('index.html',copy));return r}).catch(()=>caches.match('index.html')));
  return;
 }
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r})));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const target=(e.notification.data&&e.notification.data.url)||'./#/notifiche';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const c of list){if('focus'in c){c.navigate(target);return c.focus()}}
  return clients.openWindow(target);
 }));
});
/* Pronto per Web Push futuro: richiede server VAPID + iscrizioni salvate.
   Senza quel server iOS non consegna avvisi ad app chiusa, e il
   suono con la voce non puo' partire ad app chiusa: suona solo ad
   app aperta (vedi app.js). Con un push futuro iOS userebbe il
   suono di sistema, non questo file. */
self.addEventListener('push',e=>{
 let d={title:'Dolce Teglia ha inserito una nuova novità',body:'Tocca per vederla nell’app.',url:'./#/notifiche'};
 try{Object.assign(d,e.data?e.data.json():{})}catch(_){}
 e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'assets/icon-192.png',badge:'assets/icon-192.png',data:{url:d.url}}));
});

# Dolce Teglia web per iPhone (PWA)

Anteprima pronta da pubblicare, non ancora online.

## Cosa contiene
- Menu 1 azzurro, 2 verde, 3 arancio, 4 rosso, 5 Dolci rosa, 6 Novità, 7 Colazioni (Dolci + Creme), Chi siamo, Contatti, Notifiche.
- Menu centrale letto da Supabase `dolce_menu_list`; se centrale vuoto/offline usa menu originale e cache.
- Novità centrali da `dolce_news_list`, uguali ad Android: foto, video/link, testo.
- Centro **Notifiche** dentro l'app: storico locale ultime 100, NUOVA, data/ora, Vedi foto/video, Vedi in Novità, Cancella una/tutte. Cancellate non ricompaiono.
- Suono avviso approvato da Maurizio (23 dicembre 2026): squillo StarTAC suo + voce femminile dolce «nuova novità da Dolce Teglia» (`assets/notifica-nuova-novita.mp3`, identico all'anteprima approvata). Suona una volta sola ad app aperta quando arriva una novità/foto/video/menu aggiornato, dopo il primo tocco nell'app (regola iOS); notifica di sistema muta per non sovrapporre due suoni. Ad app chiusa non suona senza push server.
- Scritte avviso chiare: «Dolce Teglia ha inserito una nuova foto / un nuovo video / una nuova novità», «Dolce Teglia ha aggiornato il menu».
- Contatti esatti, Chiama e Indicazioni stradali.
- Installabile su iPhone: Safari → Condividi → Aggiungi alla schermata Home; icona logo, apertura a tutto schermo, cache offline menu/Chi siamo/Contatti/storico.
- Area proprietario visibile la prima volta: codice segreto giusto attiva la modalita' proprietario su quel telefono (resta attiva, non lo chiede ogni volta) e la scritta resta solo a lui; agli altri sparisce. Codice sbagliato: Non sei autorizzato e sparisce. Telefono nuovo: tenere premuto logo/titolo e inserire il codice per riattivarla, anche se gia' attiva su un altro. Modifica menu/foto resta da Android.

## Limiti iOS onesti
- Serve iPhone con **iOS 16.4 o successivo** per avvisi web; versioni vecchie vedono menu/Novità/Notifiche dentro l'app, senza avviso telefono.
- L'avviso va attivato dall'icona Home (pulsante **Attiva avvisi** in Notifiche), non basta aprire il link in Safari.
- **Senza server push**, l'avviso telefono arriva solo quando l'app viene aperta/riportata davanti e trova la novità (controllo apertura, ritorno in primo piano e ogni 5 minuti mentre è aperta). App chiusa da ore = nessun avviso finché non la riapre; dentro **Notifiche** però ritrova tutto.
- Per avviso vero ad app chiusa serve Web Push completo: chiavi VAPID, salvataggio iscrizioni iPhone lato server e invio alla pubblicazione proprietario (es. Supabase tabella iscrizioni + Edge Function). Il service worker è già pronto a ricevere `push`, ma iscrizione/invio server non sono attivi: non prometterlo finché non costruiti e provati su iPhone vero.
- Foto/video Facebook si aprono nel browser/app Facebook; la web non scarica post Facebook da sola, legge ciò che proprietario pubblica nel centrale.
- Prima sincronizzazione silenziosa: novità vecchie entrano nello storico senza avviso.

## Pubblicazione consigliata
Mettere questa cartella in GitHub Pages GiuMa sotto `dolce-teglia/app/`:
`https://giuma2026.github.io/GiuMa/dolce-teglia/app/`
Nella pagina singola Dolce Teglia aggiungere per iPhone: «Apri Dolce Teglia su iPhone» + istruzioni Safari/Condividi/Aggiungi alla schermata Home. QR esistente può restare sulla pagina singola che smista Android/iPhone.

## Verifica locale
- `node --check app.js`, `node --check sw.js`, `node --check data.js`
- Servire via HTTPS (o localhost) per service worker/notifiche; `file://` non basta.
- Prova vera richiesta: iPhone Safari → Home → Attiva avvisi → proprietario pubblica da Android → aprire web e controllare Novità/Notifiche; poi valutare server push per app chiusa.

## Ordine (22 dicembre 2026)
Tocca il nome in qualsiasi menu (1-5, colazioni, creme): scheda con foto (la aggiunge il proprietario da Android: galleria o link https, campo `photo` nel menu centrale), formato trancio/teglia se presente, quantità, ingredienti da togliere (senza), ingrediente da aggiungere, nota, **Metti in ordine**. Ordine solo sul telefono (localStorage), con data/ora di creazione; in **Contatti**: **Chiama**, **Visualizza ordine**, **Elimina ordine**. In Visualizza ordine: data/ora (avviso se vecchio), righe senza/aggiungi, totale, togli singola voce, Chiama, Elimina ordine. L'ordine non viene inviato al locale: il cliente chiama e legge la lista.

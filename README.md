# Rafla Tech — bozza sito web (v0.1)

Apri `index.html` nel browser (doppio clic). Nessuna dipendenza esterna: font, script e immagini sono in `assets/`.

## Struttura della pagina
1. Hero interattivo: mappa topografica che reagisce a mouse e tocco, radar, clic o tap = waypoint di una rotta
2. Settori: scorrimento orizzontale "agganciato" (swipe su mobile)
3. Problemi: 5 criticità con radar che segue lo scroll
4. Configuratore di missione: settore × criticità → loadout consigliato → precompila il form
5. Sistemi: catalogo con specifiche dalle schede tecniche (tab, trascinamento, frecce da tastiera)
6. Credenziali: ISO 9001, conformità, progetti R&S
7. Metodo: 4 fasi
8. Contatti: form commerciale qualificato (settore, criticità, ruolo)

## Da completare prima della pubblicazione
- Form: non è collegato a un backend o a un CRM (mostra solo il messaggio di conferma)
- Logo: il marchio è testuale; va sostituito con il logo ufficiale
- Link a privacy policy e cookie policy: da collegare
- Versione inglese
- Testi di Settori, Metodo e Configuratore: proposte da validare con l'azienda
- Immagini: render estratti dalle schede tecniche PDF; servono foto o render ad alta risoluzione (ReFly 4 in particolare)

## File
- `assets/css/style.css`: token di design (colori, font, spaziature) in `:root`
- `assets/js/main.js`: dati di settori, criticità e sistemi in cima al file (oggetti `SECTORS`, `PROBLEMS`, `SYS`)
- Font: Archivo e JetBrains Mono (licenza OFL); smooth scroll: Lenis (MIT)

## Hero 3D (parete esagonale)
- `src/hexwall.js` è il sorgente (Three.js); `assets/js/hexwall.js` è il bundle già pronto, caricato come script classico (funziona anche aprendo il file in locale).
- Per ricompilarlo: `npm i three esbuild` e poi
  `npx esbuild src/hexwall.js --bundle --format=iife --minify --outfile=assets/js/hexwall.js`
- Senza WebGL la pagina torna in automatico alla mappa topografica 2D.

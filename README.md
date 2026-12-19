# Rafla Tech — bozza sito web (v0.2)

Apri `index.html` nel browser (doppio clic). Nessuna dipendenza esterna: font, script e immagini sono in `assets/`.

## Struttura della pagina
1. Hero: parete 3D di celle esagonali che reagisce a mouse e tocco (clic o tap = onda d'urto)
2. Manifesto: frase che si accende parola per parola con lo scroll, più i tre pilastri aria · terra · centrale
3. Settori: alveare 3D di 6 esagoni; lo scroll (o il tocco) cambia settore
4. Problemi: 5 colonne che si espandono, "Oggi" → "Con Rafla"
5. Configuratore di missione: settore × criticità → loadout consigliato → precompila il form
6. Sistemi: showroom con piattaforma esagonale, miniature, trascinamento e frecce
7. Credenziali e metodo: griglia a riquadri (R&S, ISO 9001, brevetto, conformità) e 4 fasi
8. Contatti: la parete esagonale torna come sfondo del form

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
- Lo stesso modulo è usato due volte: hero e sezione contatti.
- Senza WebGL hero e contatti mostrano uno sfondo statico.

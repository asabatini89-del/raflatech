# Rafla Tech — bozza sito web (v0.2)

Apri `index.html` nel browser (doppio clic). Nessuna dipendenza esterna: font, script e immagini sono in `assets/`.

## Struttura della pagina
1. Hero: video a tutto schermo in loop (ripresa termica provvisoria, generata al computer) con interfaccia da ripresa ISR e pulsante pausa
2. Manifesto: frase che si accende parola per parola con lo scroll, più i tre pilastri aria · terra · centrale
3. Settori: radar a 6 spicchi, uno per settore, con fascio rotante che illumina i contatti; lo scroll (o il tocco su un contatto o uno spicchio) cambia settore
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
- Il modulo è usato nella sezione contatti; senza WebGL resta uno sfondo statico.

## Video dell'hero
- File in `assets/video/`: `hero-1600.mp4` (desktop, 16:9) e `hero-720p.mp4` (telefoni, verticale 9:16), con le versioni `.webm` di riserva e i poster `.webp`.
- Il video attuale è **provvisorio**: è una ripresa termica generata al computer, non un filmato reale. Va sostituito con riprese dei vostri sistemi.
- Per sostituirlo basta sovrascrivere i file con gli stessi nomi (consigliati: loop di 10–20 s, senza audio, H.264, circa 2 MB per desktop e 1 MB per mobile).
- Il video parte solo quando l'hero è visibile, si ferma quando esce dallo schermo e non parte da solo se l'utente ha chiesto di ridurre le animazioni.

## Cache
In `index.html` CSS e JS hanno un parametro `?v=...`: a ogni modifica di quei file va aggiornato, così il browser non mescola file vecchi e nuovi.

## Versione inglese
- `en/index.html` è la pagina inglese. Si genera da `index.html` con `python3 tools/make_en.py`, lanciato dalla cartella del sito.
- I testi creati dallo script (settori, sistemi, configuratore, messaggi) sono in `assets/js/main.js`: la versione inglese si attiva quando la pagina ha `lang="en"`.
- Dopo ogni modifica dei testi italiani rilancia lo script. Se un testo italiano non trova la sua traduzione, lo script si ferma e lo indica.

## Logo e colore
- Logo monocromo: il simbolo prende il colore del testo (bianco su scuro, nero su chiaro).
- Il giallo #F2C230 è solo colore di segnale: pulsanti, stato attivo, radar, marcature. Al massimo il 5% della superficie.

## Versione 2 (grafica pulita)
Cartella `v2/`, online su `/raflatech/v2/`. La versione 1 resta invariata nella radice.
- Sezioni chiare e scure alternate, meno effetti, immagini grandi.
- Usa font, video e immagini di `assets/` (percorsi `../assets/`); file propri in `v2/` (`v2.css`, `v2.js`, `img/`).
- Foto dei settori in `v2/img/settori/` (Unsplash, licenza Unsplash, crediti nel footer). Per cambiarne una sostituire il file con lo stesso nome (1600×900) e aggiornare il credito.
- Dopo modifiche a CSS o JS aggiornare `?v=` nei link di `v2/index.html`.

## Versione 3 (motion)
Cartella `v3/`, online su `/raflatech/v3/`. Contenuti della v2 con più movimento:
- Hero: il video dell'orbita (`v3/media/orbit-*.mp4`, codificato con un fotogramma chiave ogni 4 per lo scrub) avanza con lo scroll; i dati chiave salgono ai lati del sito; alla fine un esagono "inonda" la scena e porta alla sezione chiara.
- Missione: sezione fissata con una sola forma che cambia stato (hangar → decollo → percorso → anomalia termica → report).
- Titoli che salgono parola per parola, manifesto che si accende con lo scroll, fascia di testo cinetico, immagini dei sistemi che si aprono dal centro, contatori.
- Settori: la sezione resta ferma e lo scroll passa da un settore all'altro (barra di avanzamento, zoom della foto).
- Sistemi: i prodotti scorrono in orizzontale mentre si scende.
- Centrale: zoom sulla mappa, linea di scansione e telemetria che cambia con lo scroll.
- Perché Rafla: la voce al centro dello schermo si apre da sola. Azienda: la linea delle 4 fasi si disegna. Contatti: radar di sfondo. Footer: logotipo che scorre.
- Con "riduci movimento" attivo le animazioni sono disattivate.

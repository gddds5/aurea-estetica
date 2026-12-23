# Aurea

Atelier di estetica a Firenze · Servizi su appuntamento.

## Apri o pubblica

1. Estrai l’intero ZIP in una cartella, conservando la sottocartella assets.
2. Apri index.html. Foto e moduli funzionano anche senza connessione.
3. Per GitHub Pages carica i file estratti, con index.html nella radice di pubblicazione. In Settings → Pages seleziona Deploy from a branch, il ramo con i file e /(root). Mantieni maiuscole, minuscole e sottocartelle come nel pacchetto.

[Guida ufficiale GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Personalizza

- Testi, orari visibili, listino e scheda attività in index.html.
- Prezzi, durate, orari usati dal calendario e tipo di prenotazione in config.js. I servizi seguono lo stesso ordine del listino HTML e delle opzioni nel selettore.
- Colori, impaginazione e movimento in styles.css.
- Foto WebP locali in assets/hero.webp e assets/story.webp. Aggiorna i testi alternativi in HTML se sostituisci le foto.

## Collega servizi reali

app.js contiene i gestori del modulo contatti, della prenotazione e dei canali dimostrativi. Sostituisci i gestori di invio con richieste HTTPS a un servizio autorizzato, con validazione e gestione degli errori. Collega il calendario a un fornitore che verifichi e riservi gli slot sul server al momento della conferma. Configura numero e collegamento WhatsApp reali soltanto dopo autorizzazione del titolare. GitHub Pages serve i file statici e l’eventuale backend vive altrove.

Le foto sono generate per questo progetto con lo strumento integrato ImageGen. Rappresentano l’Servizi su appuntamento.

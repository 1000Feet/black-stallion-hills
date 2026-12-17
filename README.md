# blackstallionhills.com

Nuovo sito statico di Black Stallion Eco Ranch (Tamarindo, Costa Rica), in inglese (`/`) e spagnolo (`/es/`).

## Come si costruisce

```bash
node build.mjs
```

Nessuna dipendenza. Il sito pronto finisce in `dist/`. Netlify lo fa da solo (`netlify.toml`).

- `build.mjs`: testi EN/ES, prezzi, contatti, illustrazioni e modello delle pagine.
- `src/assets/`: logo (normale e bianco), CSS, JS, favicon, anteprima social, foto in `photos/`.
- Il form `booking` usa Netlify Forms; dopo l'invio porta a `/thanks/` o `/es/gracias/`.
- `_redirects` (generato) porta i vecchi indirizzi `/en`, `/en/real-estate`, `/en/activity/...` alle nuove sezioni.

## Da verificare prima di andare online

I contenuti vengono dai risultati di ricerca pubblici del sito attuale (dicembre 2026), non da una copia completa del sito, che da qui non era leggibile.

- Prezzi "from" in `PRICES` (in rete alcuni combo compaiono con due prezzi diversi: Horseback + BBQ 120/125, Zipline + ATV 135/128, Super Ranch Combo 160/150).
- Prezzo del Canopy Zipline Tour da solo: non trovato, la scheda dice "Ask for rates".
- Il numero +506 8869 9765 risponde su WhatsApp? I pulsanti WhatsApp lo danno per buono.
- Email di contatto: non trovata, non c'è sul sito.
- Lotti: "circa 1,2 acri" viene dalla pagina Facebook; nessun prezzo pubblicato.
- Tekana: tariffe e link a tekana.cr.
- Prenotazione online: il sito attuale ha un motore di prenotazione con pagine per attività; qui c'è una richiesta via form, telefono e WhatsApp.
- Video di apertura: `src/assets/hero.mp4` e `hero-small.mp4` (telefoni), quattro spezzoni senza scritte dal video YouTube del canopy, muti, in ciclo.
- Foto: sono quelle del sito attuale, fornite da Angelo il 16/12/2026 (`src/assets/photos/`, WebP). Tekana, canopy nella scheda tour e ATV in galleria sono piccole (600x400): servirebbero gli originali. Per i lotti manca una foto dedicata: c'è la vista dalle colline con la piattaforma del canopy.

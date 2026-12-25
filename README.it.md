# Redditività delle campagne email e selezione dei destinatari

[![Buste illustrate per una campagna email](assets/email-targeting-evaluation.jpg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html)

Un negozio può inviare 500 email ogni 1.000 clienti idonei. Ho usato i dati di un esperimento randomizzato per stimare il margine della campagna e valutare quanto convenga pagare per cambiare la lista dei destinatari.

| Lingua | Dashboard | Rapporto | Sintesi |
| --- | --- | --- | --- |
| **Italiano** | [Apri](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) | [PDF · 31 pagine](reports/email-targeting-evaluation-report-it.pdf) | [PDF · 1 pagina](reports/email-targeting-evaluation-brief-it.pdf) |
| [English](README.md) | [Open](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html) | [PDF · 31 pages](reports/email-targeting-evaluation-report-en.pdf) | [PDF · 1 page](reports/email-targeting-evaluation-brief-en.pdf) |

## Risultati

Nello scenario della dashboard, il servizio costa 20 dollari per 1.000 clienti esaminati. Seleziona i destinatari in base alla categoria di prodotto e alla data dell’ultimo acquisto. A parità di messaggio e di numero di invii, **il valore del servizio dipende dalla lista di partenza**.

| Confronto della nuova lista | Prima del servizio | Dopo il servizio | Intervallo al 95% dopo il servizio |
|---|---:|---:|---:|
| Nessun invio | +157,80 | +137,80 | da +51,08 a +224,52 |
| Categoria | +29,61 | +9,61 | da −41,47 a +60,70 |
| Ultimo acquisto | +14,16 | −5,84 | da −32,81 a +21,14 |

La tabella riporta il margine incrementale stimato in dollari per 1.000 clienti idonei in 14 giorni, con un margine sulle vendite del 30%, invio gratuito e nessuna commissione. La prima riga misura l’effetto dell’intera campagna. Le altre due isolano il valore di cambiare i destinatari.

[![Al netto del servizio, il margine stimato varia di +9,61 dollari rispetto alla categoria e di −5,84 rispetto all’ultimo acquisto. Entrambi gli intervalli appaiati al 95% comprendono zero.](assets/preview-it.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html)

### Il costo per destinatario sostituito

Se il negozio sceglie i destinatari in base alla categoria dei capi acquistati, il servizio sostituisce circa 223 destinatari su 500. Per recuperare i 20 &#36; bastano in media 9 centesimi di margine in più per sostituzione. Se il negozio dà già la precedenza agli acquisti recenti, cambiano appena 37 destinatari. Per coprire lo stesso costo occorrono circa 55 centesimi a sostituzione.

[![Su 500 destinatari il servizio ne conferma circa 277 rispetto alla categoria e 463 rispetto alla data di acquisto.](assets/study-it.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html)

## Metodo

Nell’[esperimento pubblicato da Kevin Hillstrom nel 2008](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) il rivenditore ha assegnato a sorte 64.000 clienti a tre gruppi. Le alternative erano un’email sulla collezione uomo, una sulla collezione donna o nessun invio. Il gruppo senza email permette di stimare quanto i clienti avrebbero speso comunque. L’apertura dei messaggi non è osservata.

Ho riservato 21.333 clienti allo sviluppo e 42.667 alla valutazione. Per confrontare le liste ho mantenuto fisso il messaggio sulla collezione uomo e stimato il margine di ciascuna strategia sugli stessi clienti con il metodo AIPW (*augmented inverse probability weighting*). L’idea di combinare categoria e data è nata dopo i primi risultati. **Il confronto tra liste è esplorativo.** Gli intervalli al 95% riguardano i singoli confronti e non correggono per la scelta della regola a risultati noti.

### Stabilità delle stime e limiti

La composizione del campione incide sulla stima. Rispetto alla selezione per categoria, il guadagno netto iniziale di **9,61 dollari** diventa una perdita media di **9,30 dollari** valutando a turno cinque gruppi della stessa campagna.

L’archivio non indica quale lista userebbe oggi il negozio. Prima di acquistare il servizio, confronterei la lista proposta con quella realmente in uso. Fra i clienti per cui le decisioni divergono, sorteggerei l’invio e misurerei il margine netto a 60 giorni, tenendo conto anche dei resi e degli sconti.

## Esplora la dashboard

Nella [dashboard](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) porta il costo della selezione da 20 a 0 dollari. Osserva come cambia il saldo rispetto alla categoria e alla data dell’ultimo acquisto. Apri **Quanto è robusto il risultato?** per confrontare le cinque stime.

## Verifica dei risultati

Per lavorare offline, [scarica il progetto](https://github.com/Salvatore-Megna/email-targeting-evaluation/archive/refs/heads/main.zip), estrai lo ZIP e apri `docs/it/index.html` nel browser. Esegui i comandi dalla cartella principale.

Con Python 3.10 o successivo e la sola libreria standard, ricalcola i tre saldi a partire dal [CSV della dashboard](assets/Marketing_cambio_lista.csv). Il secondo comando azzera il prezzo del servizio.

```sh
python -B -m analysis
python -B -m analysis --fee 0
python -B tools/study_figure.py --check
python -B -m unittest discover -s tests -v
```

La [guida ai calcoli](guide/README.md) spiega come cambiare il prezzo, verificare gli intervalli e ricostruire gli HTML. La [replica in Python e SQL](research/README.md) descrive come risalire dai dati individuali alle stime. Richiede una copia del dataset ottenuta separatamente.

[Calcolo dei margini](analysis/) · [Stima in Python e SQL](research/) · [Dashboard](dashboard/) · [Test](tests/)

---

**Salvatore Megna** · [Indice dei rapporti](reports/) · [Fonti e crediti](THIRD_PARTY.md) · [Portfolio](https://salvatore-megna.github.io/Salvatore-Megna/)

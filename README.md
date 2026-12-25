# Conviene pagare per scegliere a chi inviare le email?

[English](README.en.md) · [Dashboard IT](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) · [Dashboard EN](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html) · [PDF IT](reports/Marketing_Megna_IT.pdf)

*Esperimento randomizzato su 64.000 clienti · Confronto esplorativo tra liste*

Per 20 &#36; un servizio esamina 1.000 clienti idonei e ne seleziona 500 per categoria di prodotto e data dell’ultimo acquisto. Rispetto al mancato invio, il margine stimato al netto del servizio è di **+137,80 &#36;**.

**Prima di pagare il servizio, farei una prova.** Se il negozio sceglie i clienti per categoria, il guadagno stimato è di **9,61 &#36;**. Se dà la precedenza agli acquisti più recenti, il margine stimato scende di **5,84 &#36;**. In entrambi i casi il segno della variazione resta incerto.

[![Al netto del servizio, il margine stimato varia di +9,61 dollari rispetto alla categoria e di −5,84 rispetto all’ultimo acquisto. Entrambi gli intervalli appaiati al 95% comprendono zero.](assets/preview-it.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html)

Il vantaggio rispetto al mancato invio ha un intervallo al 95% da +51,08 a +224,52 &#36;. Le stime si riferiscono a 14 giorni e ipotizzano un margine sulle vendite del 30%, invii gratuiti e nessuna commissione.

## Quanto cambia la lista

Se il negozio sceglie i destinatari in base alla categoria dei capi acquistati, il servizio sostituisce circa 223 destinatari su 500. Per recuperare i 20 &#36; bastano in media 9 centesimi di margine in più per sostituzione. Se il negozio dà già la precedenza agli acquisti recenti, cambiano appena 37 destinatari. Per coprire lo stesso costo occorrono circa 55 centesimi a sostituzione.

Lo stesso cambio di lista può dare risultati diversi a seconda dei clienti osservati. Rispetto alla categoria, il guadagno netto iniziale di **9,61 &#36;** diventa una perdita media di **9,30 &#36;** su cinque blocchi della stessa campagna, valutati a turno. Nella dashboard, **Quanto è robusto il risultato?** mostra i cinque confronti al variare del prezzo.

## Che cosa ha misurato l’esperimento

Nell’[esperimento pubblicato da Kevin Hillstrom nel 2008](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) il rivenditore ha assegnato a sorte 64.000 clienti a tre gruppi. Le alternative erano un’email sulla collezione uomo, una sulla collezione donna o nessun invio. Il gruppo senza email permette di stimare quanto i clienti avrebbero speso comunque. L’apertura dei messaggi non è osservata.

Ho riservato 21.333 clienti allo sviluppo e 42.667 alla valutazione. Per confrontare le liste ho mantenuto fisso il messaggio sulla collezione uomo e stimato il margine di ciascuna strategia sugli stessi clienti con il metodo AIPW (*augmented inverse probability weighting*). L’idea di combinare categoria e data è nata dopo i primi risultati. **Il confronto tra liste è esplorativo.** Gli intervalli al 95% riguardano i singoli confronti e non correggono per la scelta della regola a risultati noti.

L’archivio non indica quale lista userebbe oggi il negozio. Prima di acquistare il servizio, confronterei la lista proposta con quella realmente in uso. Fra i clienti per cui le decisioni divergono, sorteggerei l’invio e misurerei il margine netto a 60 giorni, tenendo conto anche dei resi e degli sconti.

## Riprodurre il risultato

Per consultare la dashboard offline, estrai il progetto e apri `docs/it/index.html` o `docs/en/index.html` in un browser con JavaScript attivo. Grafici ed esportazioni CSV funzionano offline.

Dalla radice del progetto, con Python 3.10 o successivo e senza pacchetti aggiuntivi, il comando seguente ricalcola i tre saldi, verifica la media dei cinque gruppi e rigenera in memoria le due figure dal [CSV della dashboard](assets/Marketing_cambio_lista.csv).

```sh
python -B -m analysis
```

La [guida ai calcoli](guide/README.md) spiega come cambiare il prezzo, verificare gli intervalli e ricostruire gli HTML. La [replica in Python e SQL](research/README.md) descrive come risalire dai dati individuali alle stime. Richiede una copia del dataset ottenuta separatamente.

**Salvatore Megna** · [Fonti, contributi e software](THIRD_PARTY.md)

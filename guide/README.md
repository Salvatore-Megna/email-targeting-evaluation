# Dalla stima al costo del servizio

[Progetto](../README.it.md) · [English](README.en.md) · [Replica sui dati individuali](../research/README.md)

## Un controllo con la calcolatrice

Il [rapporto](../reports/email-targeting-evaluation-report-it.pdf) valuta a pagina 27 il passaggio a una lista costruita per categoria e data dell’ultimo acquisto. L’offerta costa 2 centesimi per ogni cliente esaminato. Si esaminano 1.000 clienti per inviare 500 email, quindi si spendono 20 dollari. I costi comuni alle due liste si annullano nel confronto. Per il confronto con nessun invio, il costo per email è posto a zero.

| Confronto della nuova lista | Prima del servizio | Dopo il servizio | Intervallo al 95% dopo il servizio |
|---|---:|---:|---:|
| Nessun invio | +157,80 | +137,80 | da +51,08 a +224,52 |
| Categoria | +29,61 | +9,61 | da −41,47 a +60,70 |
| Ultimo acquisto | +14,16 | −5,84 | da −32,81 a +21,14 |

I valori sono dollari per 1.000 idonei nei 14 giorni osservati, con margine del 30% e commissione nulla. I 20 dollari si sottraggono una volta alla stima e a entrambi gli estremi perché in questo scenario la tariffa è fissa. Il prezzo di pareggio con la categoria è circa 29,61 dollari. È una stima puntuale, insufficiente a garantire il recupero del costo.

Il confronto con l’ultimo acquisto aiuta a verificare gli arrotondamenti. Sottraendo i margini visualizzati di 137,80 e 143,63 si ottiene −5,83. La differenza appaiata prima del servizio è invece 14,164806… dollari. Sottraendo 20 e arrotondando solo alla fine si ottiene **−5,84**. Per l’incertezza occorre usare gli scarti fra le due regole sugli stessi clienti. Sottrarre gli estremi di due intervalli separati ignorerebbe la correlazione fra le stime.

## Ricalcolo dagli aggregati

I comandi si eseguono dalla radice con Python 3.10 o successivo. Non richiedono connessione, dati dei clienti o pacchetti esterni. Scegliere cartelle di destinazione inesistenti.

```sh
python -B -m analysis
python -B -m analysis --fee 0
python -B -m analysis --fee 14.16
python -B -m analysis --out ../figures
python -B -m unittest discover -s tests -v
```

[Il calcolo](../analysis/economics.py) legge due file. In [dati.json](../dashboard/shared/dati.json), `campaign → 500-30-0` identifica invii, margine e commissione. Ogni terna riporta stima, limite inferiore e limite superiore. La voce `diff` confronta la nuova lista con la categoria. In `list → 500` il quarto numero di ciascuna riga è il numero atteso di sostituzioni. La stessa spesa di invio si elide a parità di volume. Il confronto appaiato con l’ultimo acquisto è disponibile al 30% senza commissioni. Quando si scrive a tutti, i tre criteri producono la stessa lista.

In [blocchi.json](../dashboard/shared/blocchi.json), `category → values` contiene i cinque scarti prima del servizio (tabella 12). La media è 10,696870… dollari. Con la stessa tariffa di 20 dollari il saldo diventa **−9,30**. Non è stato stimato un intervallo complessivo per questa media. I cinque test usano clienti della stessa campagna e campioni di addestramento parzialmente comuni.

A parità di vendite stimate, una commissione colpisce tutte le vendite ai destinatari, comprese quelle che sarebbero avvenute comunque. La percentuale di margine si applica invece alle vendite incrementali. La [replica scientifica](../research/policy.py) costruisce le stime per ciascuna coppia di aliquote. Il calcolo sugli aggregati usa direttamente la terna corrispondente e sottrae i soli costi fissi e di invio.

## Figura e pagine offline

Aprire [Cambio di lista](../docs/it/index.html), ripristinare lo scenario iniziale ed esportare il CSV. Le ultime due righe del [file di riferimento](../assets/Marketing_cambio_lista.csv) contengono le stime appaiate. [Il generatore](../analysis/figure.py) verifica scenario e valori prima di disegnare entrambi gli SVG. L’opzione `--fee` cambia il calcolo a schermo. Le figure restano riferite alla tariffa di 20 dollari.

```sh
python -B dashboard/build.py
python -B dashboard/build.py --out ../offline
python -B tools/serve.py
```

[La compilazione](../dashboard/build.py) combina i modelli HTML e gli script nelle cartelle di lingua con gli aggregati, i caratteri, la busta e il codice D3 locale. In assenza di destinazione controlla in memoria l’identità con le pagine distribuite. La seconda istruzione scrive due copie autonome. Il [server facoltativo](../tools/serve.py) ascolta solo su questo computer e offre le due versioni già incluse in `docs`. La pagina iniziale è un selettore di lingua. Per fermarlo premere Ctrl+C.

Per risalire dai dati di acquisto alle stime AIPW seguire la [procedura separata](../research/README.md). L’[elenco delle fonti](../THIRD_PARTY.md) distingue contributi e componenti esterni.

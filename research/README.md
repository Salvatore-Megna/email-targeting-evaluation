# Replica del confronto fra liste

[English](README.en.md) · [Progetto](../README.it.md)

La prova decisiva per il negozio è a parità di messaggio e di volume. Se la nuova lista e quella abituale raggiungono lo stesso cliente, il suo contributo si annulla nel confronto. Calcolare prima la differenza per ogni idoneo consente di misurare anche l’incertezza del cambio di lista.

Questo codice riproduce le stime che alimentano le dashboard, la verifica sui cinque blocchi e la sensibilità a 30 ripartizioni. Il [rapporto italiano](../reports/email-targeting-evaluation-report-it.pdf) approfondisce anche altri metodi, la selezione fra modelli e il dimensionamento di un nuovo esperimento. Queste ulteriori analisi non rientrano nella replica.

## Prove senza i dati individuali

Dalla radice del progetto, con Python 3.12 e SQLite 3.25 o successivo, creare un ambiente esterno alla cartella di progetto. I comandi seguenti usano una shell POSIX.

```sh
python3.12 -m venv ../email-venv
. ../email-venv/bin/activate
python -m pip install -r research/requirements.txt
python -B -m unittest discover -s research -v
```

Dopo l’installazione si lavora offline. I [test](test_policy.py) verificano la suddivisione del campione, la costruzione delle liste, il calcolo AIPW e i saldi del caso iniziale. I piccoli esempi artificiali controllano il codice. Le verifiche sui risultati usano gli [aggregati](../dashboard/shared/dati.json) e i [cinque blocchi](../dashboard/shared/blocchi.json) della campagna.

## Replica con una copia autorizzata

La fonte è l’esperimento di Kevin Hillstrom, *The MineThatData E-Mail Analytics and Data Mining Challenge*, 20 marzo 2008. Il progetto non distribuisce i record. Procurarsi separatamente una delle due copie indicate, nel rispetto delle condizioni della fonte, e conservarla fuori dal progetto. Il [lettore](hillstrom.py) verifica l’impronta SHA-256 del file e quella dei campi normalizzati nell’ordine originario. Le due copie rappresentano gli stessi clienti. Per replicare l’analisi ne basta una.

- [CSV di Hillstrom](http://www.minethatdata.com/Kevin_Hillstrom_MineThatData_E-MailAnalytics_DataMiningChallenge_2008.03.20.csv) · `0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece`
- [Copia compressa scikit-uplift](https://github.com/maks-sh/scikit-uplift-data/releases/download/hillstrom-v1/hillstorm_no_indices.csv.gz) · `bab6578f60db5d792f1c2372c502f029152a5249cf5ea84390f3b7f885d7234f`

I riferimenti identificano i file dello studio. La loro disponibilità può cambiare. Fornire il percorso del file intatto, senza decomprimerlo, riordinarlo o risalvarlo. Se l’impronta è diversa, individuare la versione corretta.

```sh
python -B research/replicate.py "$HILLSTROM_FILE"
```

Impostare prima `HILLSTROM_FILE` sul percorso locale. Il [programma](replicate.py) ricalcola le stime e le confronta con gli aggregati numerici della dashboard entro una tolleranza assoluta di 0,0000001. Stampa un riepilogo JSON a verifica conclusa. Non esporta record, punteggi o liste. Questa edizione è stata controllata sugli aggregati e su dati di prova. Per rieseguire la stima sui clienti reali occorre il file esterno.

## Dall’assegnazione al margine

**Campione.** L’esperimento ha assegnato ciascuno dei 64.000 clienti a una delle tre condizioni con probabilità 1/3. Si osserva la spesa nei 14 giorni successivi all’assegnazione. La ripartizione analitica è distinta dal sorteggio sperimentale. Si ordinano le righe per SHA-256 di `C61-HILLSTROM-v1|i`, dove `i` è la posizione originaria a partire da 1. Le prime 21.333 servono per lo sviluppo, le altre 42.667 per la valutazione.

**Liste.** La categoria dà precedenza a chi ha acquistato entrambi i tipi di capi, poi solo uomo, poi solo donna. Il criterio temporale privilegia chi ha comprato più di recente. La regola proposta distingue chi ha acquistato entrambe le categorie da chi ne ha acquistata una sola e ordina ciascun gruppo per recenza. A parità di mesi si privilegia la spesa storica maggiore. Al confine di ogni graduatoria i posti residui si dividono in probabilità uguali fra gli ex aequo. [Python](policy.py) e [SQLite](selection.sql) confrontano il numero atteso di invii per gruppo e mese.

**Spesa.** Una regressione Ridge per gruppo sperimentale, con intercetta libera e penalità unitaria sulla somma dei quadrati dei coefficienti, stima la spesa condizionata alla storia di acquisto. Medie e scale delle nove variabili si ricavano dai soli dati di addestramento. Per ogni azione si aggiunge alla previsione tre volte il residuo se il cliente è stato assegnato a quell’azione. Questa correzione AIPW usa la probabilità nota di assegnazione. Il confronto considera l’email uomo e il mancato invio. Anche gli assegnati all’email donna contribuiscono attraverso le previsioni.

**Confronto.** A margine del 30% e commissione nulla, per ogni idoneo si moltiplica la differenza di spesa stimata fra email uomo e mancato invio per 0,30 e per la differenza fra le probabilità di inclusione nelle due liste. La media, moltiplicata per 1.000, dà il vantaggio prima del costo del servizio. Il costo fisso di 20 &#36; si sottrae una volta alla stima e agli estremi. Il costo per email si annulla a parità di volume. Se prevista, la commissione incide su tutte le vendite ai destinatari. Lo scenario mantiene ferme le vendite al variare dei costi.

**Incertezza.** Gli intervalli normali al 95% usano l’errore standard dei contributi appaiati. Sono marginali e non correggono la scelta successiva delle strategie. La regola combinata è emersa dopo i primi risultati. Nei cinque blocchi di 12.800 clienti (seme 33002) il modello viene ristimato sui restanti 51.200. Si pubblicano gli intervalli dei singoli blocchi e la media delle cinque stime. Nelle 30 ripartizioni sovrapposte (semi 33101–33130) il vantaggio sulla categoria prima del costo è positivo 22 volte. Nessun limite inferiore è positivo. Si riutilizza sempre la stessa campagna.

Per l’invio a tutti il codice riproduce anche la standardizzazione per le tre storie di acquisto. A margine del 30% si ottengono 213,74 &#36; con la standardizzazione e 214,05 &#36; con AIPW. Le due stime si riferiscono agli stessi clienti e utilizzano aggiustamenti diversi.

# Fonti e attribuzioni · Sources and credits

## Italiano

**Esperimento.** Kevin Hillstrom ha pubblicato [The MineThatData E-Mail Analytics And Data Mining Challenge](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) il 20 marzo 2008. Il rivenditore ha assegnato a sorte 64.000 clienti a un’email sulla collezione uomo, a una sulla collezione donna o a nessun invio. La spesa è stata osservata nei 14 giorni successivi. La copia descritta da [scikit-uplift](https://www.uplift-modeling.com/en/latest/api/datasets/fetch_hillstrom.html) riguarda lo stesso esperimento.

**Contributo.** Salvatore Megna è l’autore dello [studio](reports/email-targeting-evaluation-report-it.pdf). La valutazione delle liste e dei margini è un’elaborazione successiva. Le ipotesi sui costi del servizio sono scenari di analisi. Il rapporto raccoglie i riferimenti metodologici in bibliografia. L’autore si è avvalso di ChatGPT e Codex per la programmazione, la verifica dei calcoli, la redazione e l’adattamento bilingue della dashboard.

**Dati.** Gli HTML incorporano risultati aggregati consultabili nel codice sorgente. I CSV esportano riepiloghi per strategia e confronto. I dati dei singoli clienti sono esclusi. La replica a partire dai dati individuali richiede una copia ottenuta autonomamente nel rispetto delle condizioni della fonte. Questo progetto non conferisce diritti sul dataset originale.

## English

**Experiment.** Kevin Hillstrom published [The MineThatData E-Mail Analytics And Data Mining Challenge](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) on March 20, 2008. The retailer randomly assigned 64,000 customers to receive a menswear email, a womenswear email or no email. It tracked spending over the following 14 days. The copy documented by [scikit-uplift](https://www.uplift-modeling.com/en/latest/api/datasets/fetch_hillstrom.html) covers the same experiment.

**Contribution.** Salvatore Megna wrote the [research report](reports/email-targeting-evaluation-report-en.pdf). The comparison of mailing lists and the margin estimates come from a subsequent analysis. The service fees are scenario assumptions. The report includes a bibliography of the methods used. ChatGPT and Codex assisted with programming, numerical checks, editing and dashboard localization.

**Data.** The HTML source contains aggregate results. The CSV exports summarize strategies and comparisons. Customer records are excluded. To replicate the analysis from individual records, obtain your own copy under the source’s terms. This project grants no rights to the underlying dataset.

## Componenti inclusi · Bundled components

| Componente · Component | Uso · Use | Avvisi · Notices |
|---|---|---|
| [d3-sankey](https://github.com/d3/d3-sankey) · [d3-ease](https://github.com/d3/d3-ease) 3.0.1 | Flussi e transizioni · Flow layout and transitions | [BSD-3-Clause](dashboard/shared/codice/LICENZE.txt) |
| [d3-array](https://github.com/d3/d3-array) 3.2.5 · [d3-path](https://github.com/d3/d3-path) 3.1.1 · [d3-shape](https://github.com/d3/d3-shape) 3.2.1 · [InternMap](https://github.com/mbostock/internmap) 2.0.3 | Supporto grafico · Supporting modules | [ISC](dashboard/shared/codice/LICENZE.txt) |
| [DM Sans](https://github.com/googlefonts/dm-fonts) | Testi e comandi · Body text and controls | [SIL OFL 1.1](dashboard/shared/caratteri/DMSans/OFL.txt) |
| [Lora](https://github.com/cyrealtype/Lora-Cyrillic) | Titoli · Headings | [SIL OFL 1.1](dashboard/shared/caratteri/Lora/OFL.txt) |

Il diagramma si ispira a [Flow-O-Matic di Mike Bostock](https://observablehq.com/@mbostock/flow-o-matic). L’illustrazione della busta è originale. I due HTML includono gli avvisi di licenza dei componenti elencati. Il PDF incorpora sottoinsiemi dei caratteri Liberation Sans, Liberation Serif, Computer Modern e AMS. Le licenze dei componenti riguardano il rispettivo materiale.

[Mike Bostock’s Flow-O-Matic](https://observablehq.com/@mbostock/flow-o-matic) informed the design of the flow diagram. The envelope illustration is original. Both HTML files include the notices for the components listed above. The PDF embeds subsets of Liberation Sans, Liberation Serif, Computer Modern and AMS fonts. Each license applies to its respective component.

## Publication credits · Crediti editoriali

Salvatore Megna, 2026. The cover illustration was generated with OpenAI’s image generation tool for this project. It is an illustration, independent of the empirical results. The figures use the study’s data. AI tools also assisted with the English edition and editorial review.

Salvatore Megna, 2026. L’illustrazione di copertina è stata generata con lo strumento di OpenAI per questo progetto. I grafici derivano dai dati dello studio. Strumenti di intelligenza artificiale hanno assistito anche nella traduzione inglese e nella revisione editoriale.

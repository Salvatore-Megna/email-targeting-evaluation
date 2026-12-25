# Email campaign profitability and recipient selection

[![Envelopes in an email campaign](assets/email-targeting-evaluation.jpg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html)

A retailer can send 500 emails per 1,000 eligible customers. I used a randomised experiment to estimate the margin from running the campaign and how much the retailer could afford to pay for a different mailing list.

| Language | Dashboard | Full report | Brief |
| --- | --- | --- | --- |
| **English** | [Open](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html) | [PDF · 31 pages](reports/email-targeting-evaluation-report-en.pdf) | [PDF · 1 page](reports/email-targeting-evaluation-brief-en.pdf) |
| [Italiano](README.it.md) | [Apri](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) | [PDF · 31 pagine](reports/email-targeting-evaluation-report-it.pdf) | [PDF · 1 pagina](reports/email-targeting-evaluation-brief-it.pdf) |

## Findings

In the dashboard scenario, the service charges &#36;20 to screen 1,000 customers and selects recipients by product category and purchase recency. With the message and send volume held fixed, **the value of the service depends on the retailer’s current list**.

| Proposed list vs. | Before the fee | After the fee | 95% interval after the fee |
|---|---:|---:|---:|
| No email | +&#36;157.80 | +&#36;137.80 | +&#36;51.08 to +&#36;224.52 |
| Category | +&#36;29.61 | +&#36;9.61 | −&#36;41.47 to +&#36;60.70 |
| Recency | +&#36;14.16 | −&#36;5.84 | −&#36;32.81 to +&#36;21.14 |

Amounts are estimated incremental margins per 1,000 eligible customers over 14 days at a 30% sales margin, with no sending cost or commission. The first row measures the whole campaign. The other two isolate the value of changing recipients.

[![After the fee, the estimated change in margin is +&#36;9.61 versus category targeting and −&#36;5.84 versus recency. Both paired 95% confidence intervals include zero.](assets/preview-en.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html)

### The cost per replacement

If the retailer selects customers by product category, the service replaces about 223 of the 500 recipients. Each replacement needs to generate about 9 cents in additional margin on average to cover the fee. If the retailer already prioritises recent buyers, only about 37 recipients change. Each replacement then needs to generate about 55 cents.

[![Of 500 names, the service retains about 277 from the category list and 463 from the recency list.](assets/study-en.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html)

## Method

In the [experiment published by Kevin Hillstrom in 2008](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0), the retailer randomly assigned 64,000 customers to a menswear email, a womenswear email or no email. The control group helps estimate how much customers would have spent anyway over the next 14 days. The data do not record email opens.

I set aside 21,333 customers for development and 42,667 for evaluation. Holding the menswear email fixed, I used augmented inverse probability weighting (AIPW) to estimate the margin of each strategy for the same customers. The idea of combining category and recency came after the initial results. **The list comparison is exploratory.** Each 95% interval covers a single comparison without adjusting for the choice of strategy after reviewing the data.

### Stability and limitations

The estimate is sensitive to the evaluation sample. Against category targeting, the initial **&#36;9.61 net gain** becomes an **average loss of &#36;9.30** when each of five groups from the same campaign is evaluated in turn.

The data do not tell us how the retailer selects recipients today. Before buying the service, I would compare its proposed list with the one the retailer actually uses. Among customers on just one of the two lists, I would randomise who receives the email and track net margin over 60 days, allowing for returns and discounts.

## Explore the dashboard

In the [dashboard](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html), reduce the fee from &#36;20 to zero and compare the two existing lists. Open **How reliable is this result?** to see how all five estimates respond to the fee.

## Reproduce the results

To work offline, [download the project](https://github.com/Salvatore-Megna/email-targeting-evaluation/archive/refs/heads/main.zip), extract the ZIP and open `docs/en/index.html` in a browser. Run the commands from the project root.

With Python 3.10 or later and the standard library, recalculate the three differences from the [dashboard CSV](assets/Marketing_cambio_lista.csv). The second command sets the service fee to zero.

```sh
python -B -m analysis
python -B -m analysis --fee 0
python -B tools/study_figure.py --check
python -B -m unittest discover -s tests -v
```

The [calculation guide](guide/README.en.md) explains how to change the fee, check the intervals and rebuild the HTML files. The [Python and SQL replication guide](research/README.en.md) covers estimation from customer records. It requires a separately obtained copy of the dataset.

[Margin calculation](analysis/) · [Python and SQL estimation](research/) · [Dashboard](dashboard/) · [Tests](tests/)

---

**Salvatore Megna** · [Report contents](reports/) · [Sources and credits](THIRD_PARTY.md) · [Portfolio](https://salvatore-megna.github.io/Salvatore-Megna/en.html)

# Is it worth paying to choose who gets your email?

[Italiano](README.md) · [Dashboard EN](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html) · [Dashboard IT](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) · [PDF (IT)](reports/Marketing_Megna_IT.pdf)

*Randomized experiment with 64,000 customers · Exploratory comparison of mailing lists*

For &#36;20, a service screens 1,000 eligible customers and selects 500 by purchase category and recency. After the fee, the campaign adds an estimated **&#36;137.80 in margin compared with sending no email**.

**I would test the service before paying for it.** If the retailer currently selects customers by product category, the estimated gain is **&#36;9.61**. If it prioritizes recent buyers, estimated margin falls by **&#36;5.84**. Both confidence intervals include zero.

[![After the fee, the estimated change in margin is +&#36;9.61 versus category targeting and −&#36;5.84 versus recency. Both paired 95% confidence intervals include zero.](assets/preview-en.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html)

The 95% interval for the campaign versus no email runs from +&#36;51.08 to +&#36;224.52. Estimates cover 14 days and assume a 30% margin on sales, no sending costs and no commission.

## How many recipients would change?

If the retailer selects customers by product category, the service replaces about 223 of the 500 recipients. Each replacement needs to generate about 9 cents in additional margin on average to cover the fee. If the retailer already prioritizes recent buyers, only about 37 recipients change. Each replacement then needs to generate about 55 cents.

The choice of evaluation sample can also change the decision. Compared with category targeting, the initial **&#36;9.61 net gain** becomes an **average loss of &#36;9.30** when each of five groups from the same campaign is evaluated in turn. Open **How reliable is this result?** in the dashboard to see how all five estimates respond to the fee.

## What did the experiment measure?

In the [experiment published by Kevin Hillstrom in 2008](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0), the retailer randomly assigned 64,000 customers to a menswear email, a womenswear email or no email. The control group helps estimate how much customers would have spent anyway over the next 14 days. The data do not record email opens.

I set aside 21,333 customers for development and 42,667 for evaluation. Holding the menswear email fixed, I used augmented inverse probability weighting (AIPW) to estimate the margin of each strategy for the same customers. The idea of combining category and recency came after the initial results. **The list comparison is exploratory.** Each 95% interval covers a single comparison without adjusting for the choice of strategy after reviewing the data.

The data do not tell us how the retailer selects recipients today. Before buying the service, I would compare its proposed list with the one the retailer actually uses. Among customers on just one of the two lists, I would randomize who receives the email and track net margin over 60 days, allowing for returns and discounts.

## Reproduce the result

To use the dashboard offline, extract the project and open `docs/en/index.html` or `docs/it/index.html` in a browser with JavaScript enabled. Charts and CSV exports work offline.

Run the following command from the project root with Python 3.10 or later. It uses only the standard library to recalculate the three net gains, check the five-fold average and rebuild both figures in memory from the [dashboard CSV](assets/Marketing_cambio_lista.csv).

```sh
python -B -m analysis
```

The [calculation guide](guide/README.en.md) explains how to change the fee, check the intervals and rebuild the HTML files. The [Python and SQL replication guide](research/README.en.md) covers estimation from customer records. It requires a separately obtained copy of the dataset.

**Salvatore Megna** · [Sources, contributions and software](THIRD_PARTY.md)

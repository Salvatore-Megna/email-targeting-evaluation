# From estimated margin to a purchasing decision

[Project](../README.md) · [Italiano](README.md) · [Replication from customer records](../research/README.en.md)

## Check the calculation

Page 27 of the [English report](../reports/email-targeting-evaluation-report-en.pdf) considers a switch to a list ranked by purchase category and recency. A fee of 2 cents per customer assessed costs &#36;20 because the retailer screens all 1,000 customers to select 500 recipients. Equal sending costs cancel out when comparing lists. The comparison with sending no email assumes zero delivery cost.

| Proposed list vs. | Before the fee | After the fee | 95% interval after the fee |
|---|---:|---:|---:|
| No email | +&#36;157.80 | +&#36;137.80 | +&#36;51.08 to +&#36;224.52 |
| Category | +&#36;29.61 | +&#36;9.61 | −&#36;41.47 to +&#36;60.70 |
| Recency | +&#36;14.16 | −&#36;5.84 | −&#36;32.81 to +&#36;21.14 |

Amounts are in US dollars per 1,000 eligible customers over 14 days, assuming a 30% margin and no commission. A fixed &#36;20 fee shifts the estimate and both interval bounds down by &#36;20. The estimated break-even fee against category targeting is &#36;29.61. The retailer could still lose money at this price.

The Recency comparison illustrates why rounding matters. Subtracting the displayed margins of &#36;137.80 and &#36;143.63 gives −&#36;5.83. The estimated paired difference before the fee is &#36;14.164806… Subtracting &#36;20 and rounding once yields **−&#36;5.84**. To quantify uncertainty, use the customer-level differences between the two strategies. Subtracting separate interval bounds would ignore the correlation between estimates.

## Recalculate from aggregates

Run the commands below from the project root using Python 3.10 or later. They work offline with the standard library and require no customer records. Choose output directories that do not already exist.

```sh
python -B -m analysis
python -B -m analysis --fee 0
python -B -m analysis --fee 14.16
python -B -m analysis --out ../figures
python -B -m unittest discover -s tests -v
```

[The calculation](../analysis/economics.py) reads two files. In [dati.json](../dashboard/shared/dati.json), `campaign → 500-30-0` identifies email volume, margin and commission. Each triple holds an estimate, lower bound and upper bound. The `diff` entry compares the service with category targeting. In `list → 500`, the fourth number in each row is the expected number of replacements. Paired intervals against Recency are available at a 30% margin with zero commission. At full coverage, all three rules select the same customers.

In [blocchi.json](../dashboard/shared/blocchi.json), `category → values` contains the five differences before the fee (Table 12). Their mean is &#36;10.696870… Subtracting the same &#36;20 fee gives **−&#36;9.30**. No pooled interval was estimated for this mean. The five evaluations reuse one campaign and their training samples overlap.

The scenario holds sales estimates fixed. Commission applies to all sales to recipients, including purchases that would have occurred anyway. The margin rate applies to incremental sales. The [replication code](../research/policy.py) builds estimates for each combination of rates. The aggregate calculation uses the appropriate triple and deducts only the sending costs and any selection fee.

## Chart and standalone pages

Open the [Italian dashboard](../docs/it/index.html), reset the scenario and export the CSV. The last two rows of the [reference file](../assets/Marketing_cambio_lista.csv) contain the paired estimates. The [chart generator](../analysis/figure.py) checks the assumptions and amounts before drawing the two SVGs. The `--fee` option changes the console estimates. Both reference charts retain the &#36;20 scenario.

```sh
python -B dashboard/build.py
python -B dashboard/build.py --out ../offline
python -B tools/serve.py
```

The [build script](../dashboard/build.py) combines each language’s templates and scripts with the shared estimates, fonts, envelope artwork and bundled D3 code. With no output folder, it checks that both pages match the distributed files byte for byte. The second command writes standalone copies. The [optional server](../tools/serve.py) runs on the local machine and serves only the language selector and the two pages in `docs`. Press Ctrl+C to stop it.

For AIPW estimates from customer records, see the [replication guide](../research/README.en.md). The [credits](../THIRD_PARTY.md) identify sources, contributions and third-party components.

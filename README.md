# Email Targeting and Incremental Margin

**Python · SQL · Randomised experiments · Causal inference**

A retailer can email 500 of every 1,000 eligible customers. A service offers to select the recipients for &#36;20 using what customers bought and how recently they bought it. I used a randomised experiment to estimate how much the retailer would gain from the campaign and how much it would gain by paying for a different mailing list.

## Reports and dashboards

| Resource | English | Italiano |
| --- | --- | --- |
| Dashboard | [Open dashboard](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html) | [Apri la dashboard](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/it/index.html) |
| Analysis | [Read the study](README.en.md) | [Leggi lo studio](README.it.md) |
| PDF | [One-page overview](docs/project-page.pdf) | [Rapporto completo · 30 pagine](reports/Marketing_Megna_IT.pdf) |

## At a glance

| Study design | Details |
| --- | --- |
| Data | Kevin Hillstrom’s 2008 email experiment with 64,000 customers |
| Assignment | Menswear email, womenswear email or no email |
| Evaluation | 21,333 customers for development and 42,667 for evaluation |
| Comparison | Same menswear email and send volume, different selection rules |
| Outcome | Incremental margin over 14 days per 1,000 eligible customers |

## Key results

**The campaign appeared profitable. The case for buying the list depended on how the retailer already selected customers.** The estimates below include the &#36;20 fee and assume a 30% sales margin, zero delivery cost and no commission.

| Current practice | Estimated change in margin | 95% confidence interval |
| --- | ---: | ---: |
| Send no email | +&#36;137.80 | +&#36;51.08 to +&#36;224.52 |
| Select by purchase category | +&#36;9.61 | −&#36;41.47 to +&#36;60.70 |
| Select the most recent buyers | −&#36;5.84 | −&#36;32.81 to +&#36;21.14 |

[![For both existing mailing lists the 95% confidence interval for switching to the paid service includes zero.](assets/preview-en.svg)](https://salvatore-megna.github.io/Salvatore-Megna/Marketing/en/index.html)

The service replaces about 223 recipients on the category list but only 37 on the recency list. To cover the same fee, each replacement would need to earn about 9 cents in the first case and 55 cents in the second.

## Methodology

I used the random assignment to estimate what customers would have spent without an email. I then compared the targeting rules on the same customers using augmented inverse probability weighting (AIPW).

I developed the combined rule after inspecting the initial results. The comparisons are exploratory, and each interval covers a single comparison. Before buying the service, I would run a trial among customers selected by just one of the two competing lists.

## Reproduce the results

With Python 3.10 or later, run the following command from the repository root. It uses the standard library to recalculate the estimates from the [published CSV](assets/Marketing_cambio_lista.csv) and check the figures.

```sh
python -B -m analysis
```

## Repository contents

- [Calculation guide](guide/README.en.md) and [Python and SQL replication from customer records](research/README.en.md)
- [One-page overview in LaTeX](docs/project-page.tex)
- [Data sources and acknowledgements](THIRD_PARTY.md)

For offline use, extract the repository and open `docs/en/index.html` or `docs/it/index.html`.

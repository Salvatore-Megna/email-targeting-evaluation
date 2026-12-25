# Reproducing the mailing list comparison

[Italiano](README.md) · [Project](../README.md)

To isolate the value of targeting, keep the email and the number of sends fixed. Customers selected by both lists contribute nothing to the difference. Comparing the lists customer by customer also gives a standard error for the gain from switching.

This code covers the dashboard estimates, the five-fold check and the sensitivity analysis across 30 splits. The [English report](../reports/email-targeting-evaluation-report-en.pdf) also examines other methods, model selection and sample size planning for a new experiment. Those analyses are outside the scope of this replication.

## Run checks without customer records

From the repository root, create a separate environment using Python 3.12 with SQLite 3.25 or later. These examples use a POSIX shell.

```sh
python3.12 -m venv ../email-venv
. ../email-venv/bin/activate
python -m pip install -r research/requirements.txt
python -B -m unittest discover -s research -v
```

After installation, all checks run offline. The [tests](test_policy.py) cover sample splitting, list selection, AIPW estimation and the default business case. Small synthetic examples test the algorithms. Regression tests use the archived [campaign estimates](../dashboard/shared/dati.json) and [five-fold results](../dashboard/shared/blocchi.json).

## Replicate from an authorized local copy

The source is Kevin Hillstrom’s *The MineThatData E-Mail Analytics and Data Mining Challenge*, March 20, 2008. Customer records are excluded. Obtain either of the following files separately under the applicable terms and keep it outside the repository. The [reader](hillstrom.py) checks both the file’s SHA-256 digest and a digest of the normalized fields in their original order. Both files describe the same customers. Only one is needed.

- [Hillstrom CSV](http://www.minethatdata.com/Kevin_Hillstrom_MineThatData_E-MailAnalytics_DataMiningChallenge_2008.03.20.csv) · `0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece`
- [Compressed scikit-uplift copy](https://github.com/maks-sh/scikit-uplift-data/releases/download/hillstrom-v1/hillstorm_no_indices.csv.gz) · `bab6578f60db5d792f1c2372c502f029152a5249cf5ea84390f3b7f885d7234f`

These references identify the study inputs. Availability may change. Leave the file as supplied, including compression, row order and line endings. If the digest differs, locate the matching version.

```sh
python -B research/replicate.py "$HILLSTROM_FILE"
```

Set `HILLSTROM_FILE` to the local path first. The [script](replicate.py) estimates the effects and compares the numerical results with the dashboard aggregates to an absolute tolerance of 0.0000001. It prints a JSON summary once the checks pass. No customer records, scores or lists are exported. This edition was checked against archived aggregates and synthetic test cases. Rerunning the analysis on the actual customers requires the external file.

## From random assignment to incremental margin

**Sample.** Each of the 64,000 customers had a one-third chance of assignment to each experimental arm. Spending was measured for 14 days after assignment. A separate analytical split ranks records by the SHA-256 digest of `C61-HILLSTROM-v1|i`, where `i` is the original one-based row position. The first 21,333 records form the development sample and the other 42,667 form the evaluation sample.

**Lists.** Category ranks customers who bought both menswear and womenswear first, followed by menswear-only buyers and then womenswear-only buyers. Recency ranks the most recent buyers first. The proposed rule prioritizes customers who bought both categories over those who bought just one and ranks customers within each group by recency. Higher past spending breaks ties within the same month. Customers tied at a cutoff have the same probability of filling the remaining slots. [Python](policy.py) and [SQLite](selection.sql) independently compute expected sends by group and month.

**Spending.** Separate ridge regressions predict spending for each experimental arm. The loss is mean squared error plus the squared coefficient norm, with an unpenalized intercept. The means and scales of the nine features come from the training sample alone. For each action, the estimator adds three times the prediction error for customers assigned to that action. This AIPW correction uses the known assignment probability. The contrast is assignment to a menswear email versus no email. Customers assigned to a womenswear email still contribute through their predictions.

**Contrast.** At a 30% margin with no commission, multiply each customer’s estimated spending difference between the menswear email and no email by 0.30 and by the difference in selection probabilities between the lists. Multiply the average by 1,000 to obtain the estimated gain before the service fee. Subtract the fixed &#36;20 fee once from the estimate and both interval endpoints. Sending costs cancel at equal volumes. When applicable, commission is charged on all sales to recipients. Sales estimates stay fixed as costs change.

**Uncertainty.** The 95% normal intervals use the standard error of paired contributions. They apply to each contrast separately and do not account for strategy selection. The combined rule emerged after the initial results were available. Each of five folds contains 12,800 customers (seed 33002). The model is refit on the remaining 51,200. The analysis reports each fold’s interval and the average of the five estimates. Across 30 overlapping splits (seeds 33101–33130), the estimated gain over Category was positive 22 times before fees. None of the lower bounds exceeded zero. All these checks use the same campaign.

For emailing everyone, the script also reproduces standardization across the three purchase histories. At a 30% margin, standardization yields &#36;213.74 and AIPW yields &#36;214.05. The two estimates use different adjustments for the same customers.

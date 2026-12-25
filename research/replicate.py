"""Re-estimate the campaign from a local source and reconcile aggregate results."""
import argparse
import json
from pathlib import Path

import numpy as np

from hillstrom import fold_splits, load, repeated_splits, study_split
from policy import BASELINES, check_sql, compare_half, evaluate, score_sample, standardized


ARCHIVE = Path(__file__).resolve().parents[1] / "dashboard" / "shared"


def verify(actual, reference, label):
    """Require the same structure and a match before rounding to cents."""
    if isinstance(actual, dict):
        if actual.keys() != reference.keys():
            raise ValueError(f"{label} keys differ")
        for key, value in actual.items():
            verify(value, reference[key], f"{label}/{key}")
    else:
        np.testing.assert_allclose(actual, reference, atol=1e-7, rtol=0, err_msg=label)


def calculate(sample):
    train, test = study_split()
    check_sql(sample[0][test])
    results = evaluate(*score_sample(sample, (train, test)))
    results["base"] = standardized(sample, test)
    folds = [compare_half(sample, split) for split in fold_splits()]
    repeated = np.array([compare_half(sample, split)["category"] for split in repeated_splits()])
    return results, folds, repeated


def reconcile(results, folds, repeated):
    ref = json.loads((ARCHIVE / "dati.json").read_bytes())
    block = json.loads((ARCHIVE / "blocchi.json").read_bytes())
    verify(results, ref, "dashboard")
    for key in BASELINES:
        values = [row[key][0] for row in folds]
        verify(values, block[key]["values"], key)
        verify(np.mean(values), block[key]["mean"], f"{key} mean")
        verify([row[key][1:] for row in folds], block[key]["ci"], f"{key} intervals")
    for key in ("enter", "exit", "buyers"):
        expected = block[key] if key == "buyers" else block["category"][key]
        verify([row[key] for row in folds], expected, key)
    verify([(repeated[:, j] > 0).sum() for j in (0, 1)], [22, 0], "positive gaps and lower bounds")


def summary(results, folds, repeated, fee=20.0):
    """Shift the point and both limits once for the service, in USD per 1,000."""
    base = results["campaign"]["500-30-0"]["dual_recent"]
    levels = {"no_email": base, **{k: results["list"]["500"][k][:3] for k in BASELINES}}
    return {
        "selection_fee_usd": fee,
        "net_vs_baseline_usd_per_1000": {
            name: dict(zip(("estimate", "low_95", "high_95"), np.subtract(row, fee).tolist()))
            for name, row in levels.items()
        },
        "replacements_vs_category": results["list"]["500"]["category"][3],
        "five_fold_mean_net_vs_category": float(np.mean([r["category"][0] for r in folds]) - fee),
        "positive_splits_vs_category_before_fee": int((repeated[:, 0] > 0).sum()),
        "splits_total": len(repeated),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Local authorized CSV or .csv.gz")
    args = parser.parse_args()
    computed = calculate(load(args.source))
    reconcile(*computed)
    print(json.dumps(summary(*computed), indent=2, allow_nan=False))

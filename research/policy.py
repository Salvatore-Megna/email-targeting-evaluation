"""Evaluate lists with the same email, customers and randomized trial scores."""
from contextlib import closing
from pathlib import Path
import sqlite3
from statistics import NormalDist

import numpy as np


Z = NormalDist().inv_cdf(0.975)
VOLUMES = (100, 250, 500, 750, 1000)
BASELINES = ("category", "recent")


def ranks(x):
    """Higher rank means higher priority. All inputs predate assignment."""
    months, log_history, mens, womens = x[:, :4].T
    # Recency is measured in whole months. log_history / 100 only breaks ties.
    if not (np.all((months >= 1) & (months <= 12) & (months == np.floor(months)))
            and np.all((log_history >= 0) & (log_history < 100))):
        raise ValueError("Prior purchase attributes cannot be ordered as expected.")
    both = mens * womens
    recent = -months + log_history / 100
    return {"category": both + mens, "recent": recent, "dual_recent": 20 * both + recent}


def coverage(score, share):
    """Inclusion probability with uniform tie-breaking at the boundary."""
    if not 0 <= share <= 1 or not np.isfinite(score).all() or len(score) == 0:
        raise ValueError("Invalid scores or selection share.")
    if share in (0, 1):
        return np.full(len(score), float(share))
    slots = len(score) * share
    position = len(score) - int(np.ceil(slots))
    cutoff = np.partition(score, position)[position]
    ahead, tied = score > cutoff, score == cutoff
    probability = (slots - ahead.sum()) / tied.sum()
    return ahead.astype(float) + probability * tied


def check_sql(x):
    """Independent ranking in SQLite, using integer cents instead of logs."""
    sql = Path(__file__).with_name("selection.sql").read_text(encoding="utf-8")
    ordered = ranks(x)["dual_recent"]
    both = x[:, 2] * x[:, 3]
    records = ((int(m), int(w), int(t), round(100 * np.expm1(h)))
               for t, h, m, w in x[:, :4])
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA temp_store=MEMORY")
        db.execute("CREATE TABLE eligible(mens, womens, months, history_cents)")
        db.executemany("INSERT INTO eligible VALUES (?, ?, ?, ?)", records)
        for volume in (0, *VOLUMES):
            share = volume / 1000
            weights = coverage(ordered, share)
            rows = db.execute(sql, {"share": share}).fetchall()
            if sum(row[2] for row in rows) != len(x):
                raise ValueError("SQL counts do not cover the sample.")
            for flag, months, n, expected in rows:
                group = (both == flag) & (x[:, 0] == months)
                if n != group.sum() or abs(weights[group].sum() - expected) > 1e-7:
                    raise ValueError("SQL and Python selections disagree.")


def ridge_predictions(x, arm, spend, target):
    """One ridge per arm, unpenalized intercept, mean squared loss + ||b||²."""
    center, sd = x.mean(axis=0), x.std(axis=0)
    scale = np.where(sd > 0, sd, 1.0)
    train = (x - center) / scale
    test = (target - center) / scale
    predictions = np.empty((len(target), 3))
    for j in range(3):
        mask = arm == j
        if not mask.any():
            raise ValueError("Training sample missing an experimental arm.")
        a, y = train[mask], spend[mask]
        avg = a.mean(axis=0)
        a = a - avg
        beta = np.linalg.solve(a.T @ a + len(a) * np.eye(a.shape[1]), a.T @ (y - y.mean()))
        predictions[:, j] = y.mean() - avg @ beta + test @ beta
    return predictions


def aipw(predictions, arm, spend):
    """Each action has a known assignment probability of one third."""
    scores = predictions.copy()
    observed = np.arange(len(arm)), arm
    scores[observed] += 3 * (spend - predictions[observed])
    return scores


def interval(values):
    """Point estimate and marginal normal interval for a vector of contributions."""
    mean = values.mean()
    half = Z * values.std(ddof=1) / np.sqrt(len(values))
    return [float(mean), float(mean - half), float(mean + half)]


def score_sample(sample, split):
    """Return ranks and AIPW spending scores for the evaluation rows."""
    x, arm, spend = sample
    train, test = split
    mu = ridge_predictions(x[train], arm[train], spend[train], x[test])
    dr = aipw(mu, arm[test], spend[test])
    return ranks(x[test]), dr


def evaluate(ordered, dr):
    """Aggregate over everyone eligible before charging fixed service or send fees."""
    no_mail, menswear = 1000 * dr[:, 0], 1000 * dr[:, 1]
    result = {"campaign": {}, "list": {}}
    for volume in VOLUMES:
        q = volume / 1000
        prob = {name: coverage(rank, q) for name, rank in ordered.items()}
        prob.update(random=np.full(len(dr), q), all=np.ones(len(dr)))
        delta = {ref: prob["dual_recent"] - prob[ref] for ref in BASELINES}
        result["list"][str(volume)] = {
            ref: [*interval(gap * 0.30 * (menswear - no_mail)),
                  float(500 * np.abs(gap).mean())]
            for ref, gap in delta.items()
        }
        for margin in (20, 30, 40):
            for commission in (0, 10, 20):
                gain = margin / 100 * (menswear - no_mail) - commission / 100 * menswear
                estimates = {name: interval(p * gain) for name, p in prob.items()}
                estimates["diff"] = interval(delta["category"] * gain)
                result["campaign"][f"{volume}-{margin}-{commission}"] = estimates
    return result


def compare_half(sample, split):
    """Re-estimate the 500-email comparison with a new training set and cutoffs."""
    ordered, dr = score_sample(sample, split)
    prob = {name: coverage(rank, 0.5) for name, rank in ordered.items()}
    gain = 300 * (dr[:, 1] - dr[:, 0])
    diff = {k: prob["dual_recent"] - prob[k] for k in BASELINES}
    result = {k: interval(gap * gain) for k, gap in diff.items()}
    result["enter"] = float(np.mean(np.maximum(diff["category"], 0) * gain))
    result["exit"] = float(np.mean(np.maximum(-diff["category"], 0) * gain))
    result["buyers"] = int(np.count_nonzero(sample[2][split[1]]))
    return result


def standardized(sample, test):
    """N vs M with common category weights and Neyman standard errors."""
    x, arm, outcome = (v[test] for v in sample)
    category = 10 * x[:, 2] + x[:, 3]
    rows = []
    # Outcome, weight on no-email spending, weight on spending under M.
    for values, n_weight, m_weight in (
        ((outcome > 0).astype(float), 1, 1),
        (outcome, 1, 1),
        (outcome, 0.30, 0.30),
        (outcome, 0.30, 0.10),
    ):
        totals, variance = np.zeros(2), 0.0
        for group in (10, 1, 11):
            use = category == group
            weight = 1000 * use.mean()
            for j, rate in enumerate((n_weight, m_weight)):
                obs = values[use & (arm == j)]
                if len(obs) < 2:
                    raise ValueError("Insufficient observations within a category.")
                totals[j] += weight * rate * obs.mean()
                variance += (weight * rate) ** 2 * obs.var(ddof=1) / len(obs)
        gap = totals[1] - totals[0]
        half = Z * np.sqrt(variance)
        rows.append([*totals, gap, gap - half, gap + half])
    return rows

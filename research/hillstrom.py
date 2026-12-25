"""Read an independently obtained copy of the experiment, never write records."""
import csv
from decimal import Decimal
import gzip
from hashlib import sha256
import json
from pathlib import Path

import numpy as np


HEADER = ("recency,history_segment,history,mens,womens,zip_code,newbie,"
          "channel,segment,visit,conversion,spend")
ORIGINAL = "0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece"
COMPRESSED = "bab6578f60db5d792f1c2372c502f029152a5249cf5ea84390f3b7f885d7234f"
CANONICAL = "80528c825fc585bbc414b03df09a946176c44bd23c26bceded0ecc1ce42c3f37"
ASSIGNMENT = {"No E-Mail": 0, "Mens E-Mail": 1, "Womens E-Mail": 2}
N, DEV = 64_000, 21_333


def load(path: Path):
    """Match both the file and the ordered, normalized sample to the study."""
    raw = path.read_bytes()
    signature = sha256(raw).hexdigest()
    if signature == COMPRESSED:
        raw = gzip.decompress(raw)
    elif signature != ORIGINAL:
        raise ValueError("Unrecognized input. Check the SHA-256 digest and file format.")

    lines = raw.decode("ascii").splitlines()
    if len(lines) != N + 1 or lines[0] != HEADER:
        raise ValueError("Unexpected header or sample size.")
    digest = sha256()
    x = np.empty((N, 9))
    assignment = np.empty(N, dtype=int)
    spend = np.empty(N)
    for i, row in enumerate(csv.reader(lines[1:])):
        for j in (0, 2, 3, 4, 6, 9, 10, 11):
            row[j] = str(Decimal(row[j]).normalize())
        digest.update((json.dumps(row, separators=(",", ":")) + "\n").encode())
        months, _, history, men, women, area, new, channel, arm, _, _, value = row
        x[i] = (float(months), np.log1p(float(history)), float(men), float(women),
                float(new), channel == "Web", channel == "Phone",
                area == "Urban", area == "Rural")
        assignment[i] = ASSIGNMENT[arm]
        spend[i] = float(value)
    if digest.hexdigest() != CANONICAL:
        raise ValueError("Canonical data differ from the ordered study sample.")
    return x, assignment, spend


def study_split():
    """Sort the SHA-256 tokens of one-based positions, then restore row order."""
    def token(i):
        return sha256(f"C61-HILLSTROM-v1|{i + 1}".encode("ascii")).digest()

    order = sorted(range(N), key=token)
    return np.sort(order[:DEV]), np.sort(order[DEV:])


def fold_splits():
    """Same permutation and sorted indices as shuffled five-fold KFold."""
    order = np.random.RandomState(33002).permutation(N)
    for held_out in np.split(order, 5):
        training = np.ones(N, dtype=bool)
        training[held_out] = False
        yield np.flatnonzero(training), np.sort(held_out)


def repeated_splits():
    """Overlapping sensitivity splits of the original sizes."""
    for seed in range(33101, 33131):
        ids = np.random.default_rng(seed).permutation(N)
        yield np.sort(ids[:DEV]), np.sort(ids[DEV:])

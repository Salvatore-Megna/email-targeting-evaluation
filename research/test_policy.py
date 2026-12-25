"""Small analytic checks, generated examples and regression checks against aggregates."""
from hashlib import sha256
import json
from pathlib import Path
import tempfile
import unittest

import numpy as np

from hillstrom import N, fold_splits, load, study_split
from policy import (aipw, check_sql, coverage, evaluate, interval, ranks,
                    ridge_predictions, score_sample, standardized)
from replicate import ARCHIVE


class EstimatorTests(unittest.TestCase):
    def test_split_identity(self):
        for ids, expected in zip(study_split(), (
            "5971a42ce84d2ee9ee4611c335ab3c8247c13fccab71b4b7e008cf0d9e458b7a",
            "8e4326f27679c999d18efc4d0d31042af0150032e3b80797a8d757e90967bf5e",
        ), strict=True):
            material = "".join(f"{i+1}\n" for i in ids).encode("ascii")
            self.assertEqual(sha256(material).hexdigest(), expected)

    def test_each_customer_held_out_once(self):
        seen = np.zeros(N)
        for train, test in fold_splits():
            self.assertEqual(len(train), 51200)
            self.assertEqual(len(test), 12800)
            self.assertEqual(len(np.intersect1d(train, test)), 0)
            seen[test] += 1
        self.assertTrue(np.all(seen == 1))

    def test_unrecognized_file_rejected(self):
        with tempfile.TemporaryDirectory() as work:
            path = Path(work) / "arbitrary.csv"
            path.write_bytes(b"unknown")
            with self.assertRaisesRegex(ValueError, "Unrecognized"):
                load(path)

    def test_category_recency_and_ties(self):
        # Both, menswear only, womenswear only twice. Last two tied on all keys.
        x = np.array([[12, 50, 1, 1], [1, 10, 1, 0], [1, 70, 0, 1], [1, 70, 0, 1]], float)
        x[:, 1] = np.log1p(x[:, 1])
        order = ranks(x)
        np.testing.assert_equal(coverage(order["category"], 0.5), [1, 1, 0, 0])
        np.testing.assert_equal(coverage(order["recent"], 0.5), [0, 0, 1, 1])
        np.testing.assert_equal(coverage(order["dual_recent"], 0.5), [1, 0, 0.5, 0.5])
        check_sql(x)

    def test_fractional_slots(self):
        score = np.array([3, 1, 1, 1, 0])
        np.testing.assert_equal(coverage(score, 0.5), [1, 0.5, 0.5, 0.5, 0])
        np.testing.assert_equal(coverage(score, 1), np.ones(5))
        with self.assertRaises(ValueError):
            coverage(score, -1)

    def test_inverse_probability_correction(self):
        mu = np.array([[1., 2., 3.]] * 3)
        scores = aipw(mu, np.arange(3), np.array([2., 4., 1.]))
        np.testing.assert_equal(scores, [[4, 2, 3], [1, 8, 3], [1, 2, -3]])
        # The W row remains in the denominator and contributes predicted M minus N.
        self.assertEqual((scores[:, 1] - scores[:, 0]).mean(), 2)

    def test_ridge_mean_loss_and_intercept(self):
        x = np.tile([[-1.], [1.]], (3, 1))
        arm = np.repeat(np.arange(3), 2)
        y = np.array([0, 2, 1, 3, 2, 4], float)
        mu = ridge_predictions(x, arm, y, x[:2])
        np.testing.assert_allclose(mu, [[0.5, 1.5, 2.5], [1.5, 2.5, 3.5]])

    def test_generated_cohort(self):
        rng = np.random.default_rng(42)
        n = 900
        x = rng.normal(size=(n, 9))
        x[:, 0] = rng.integers(1, 13, n)
        x[:, 1] = np.log1p(rng.integers(1, 500, n))
        x[:, 2:4] = np.repeat([[1, 0], [0, 1], [1, 1]], n // 3, axis=0)
        arm = np.arange(n) % 3
        y = arm * 2.0
        test = np.arange(0, n, 2)
        sample = x, arm, y
        ordered, dr = score_sample(sample, (test + 1, test))
        est = evaluate(ordered, dr)
        self.assertEqual(len(est["campaign"]), 45)
        np.testing.assert_allclose(est["campaign"]["500-30-0"]["dual_recent"][0], 300)
        np.testing.assert_allclose(est["campaign"]["500-30-20"]["dual_recent"][0], 100)
        np.testing.assert_allclose(est["list"]["500"]["category"][0], 0, atol=1e-10)
        np.testing.assert_allclose(standardized(sample, test)[1], [0, 2000, 2000, 2000, 2000])
        check_sql(x)

    def test_identical_lists_have_zero_paired_variance(self):
        x = np.array([3.0, -1.0, 100.0])
        self.assertGreater(interval(x)[2], interval(x)[0])
        self.assertEqual(interval(x - x), [0, 0, 0])


class ArchivedResultsTests(unittest.TestCase):
    def test_fee_and_intervals(self):
        data = json.loads((ARCHIVE / "dati.json").read_bytes())
        initial = data["campaign"]["500-30-0"]
        direct = data["list"]["500"]
        for ref in ("recent", "category"):
            self.assertAlmostEqual(initial["dual_recent"][0] - initial[ref][0], direct[ref][0])
        # Only the paired estimate and its own limits are shifted by the fee.
        expected = {"category": [9.61, -41.47, 60.70], "recent": [-5.84, -32.81, 21.14]}
        for ref, row in expected.items():
            self.assertEqual([round(x - 20, 2) for x in direct[ref][:3]], row)
        self.assertEqual(round(initial["dual_recent"][0] - 20, 2), 137.80)
        self.assertEqual(round(direct["category"][3]), 223)
        self.assertAlmostEqual(round(initial["dual_recent"][0] - 20, 2)
                         - round(initial["recent"][0], 2), -5.83)

    def test_five_folds(self):
        block = json.loads((ARCHIVE / "blocchi.json").read_bytes())["category"]
        np.testing.assert_allclose(np.subtract(block["enter"], block["exit"]), block["values"])
        self.assertAlmostEqual(np.mean(block["values"]), block["mean"])
        self.assertEqual(round(block["mean"] - 20, 2), -9.30)
        self.assertIsNone(block["mean_ci"])


if __name__ == "__main__":
    unittest.main()

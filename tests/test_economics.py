"""Test the business interpretation against the approved estimates and CSV."""
import csv
from decimal import Decimal as D
from itertools import product
from unittest import TestCase
from xml.etree import ElementTree

from analysis.economics import DATA, FOLDS, POLICIES, ROOT, Scenario, cents, five_fold
from analysis.figure import figure
from dashboard.build import render

ASSETS = ROOT / "assets"
EXPORT = ASSETS / "Marketing_cambio_lista.csv"


class EconomicTests(TestCase):
    def test_decision(self):
        default = Scenario()
        self.assertEqual(default.campaign("dual_recent").display(),
                         (D("137.80"), D("51.08"), D("224.52")))
        for ref, values in [
                ("category", ("9.61", "-41.47", "60.70")),
                ("recent", ("-5.84", "-32.81", "21.14"))]:
            paired = default.switch(ref)
            self.assertEqual(paired.display(), tuple(map(D, values)))
            self.assertLess(paired.lower, 0)
            self.assertGreater(paired.upper, 0)

    def test_pairing_before_rounding(self):
        s = Scenario()
        rounded_gap = s.campaign("dual_recent").display()[0] - s.campaign("recent").display()[0]
        self.assertEqual(rounded_gap, D("-5.83"))
        self.assertNotEqual(rounded_gap, s.switch("recent").display()[0])
        for baseline, even in [("category", "29.61"), ("recent", "14.16")]:
            self.assertEqual(Scenario(fee=even).switch(baseline).display()[0], 0)

    def test_full_grid(self):
        self.assertEqual(len(DATA["campaign"]), 45)
        for n, m, c in product([100, 250, 500, 750, 1000], [20, 30, 40], [0, 10, 20]):
            free = Scenario(n, m, c, 0, 0)
            charged = Scenario(n, m, c, 15, 20)
            for policy in POLICIES:
                volume = 1000 if policy == "all" else n
                expected = D("0.15") * volume + (20 if policy == "dual_recent" else 0)
                self.assertEqual(free.campaign(policy).net(expected), charged.campaign(policy))
            if n < 1000:
                for ref in ["category", "recent"]:
                    if ref == "recent" and (m != 30 or c):
                        with self.assertRaises(ValueError):
                            charged.switch(ref)
                        continue
                    self.assertEqual(charged.switch(ref), free.switch(ref).net(D("20")))
                    gap = charged.campaign("dual_recent").estimate - charged.campaign(ref).estimate
                    self.assertLess(abs(gap - charged.switch(ref).estimate), D("1e-8"))

    def test_skip_campaign(self):
        expensive = Scenario(sends=1000, email_cents=50)
        self.assertTrue(all(expensive.campaign(k).estimate < 0 for k in POLICIES))
        self.assertEqual(expensive.campaign("dual_recent").display()[0], D("-305.95"))
        self.assertEqual(expensive.campaign("all").display()[0], D("-285.95"))
        with self.assertRaises(ValueError):
            expensive.switch("category")

    def test_internal_check(self):
        self.assertEqual(cents(five_fold("category", 0)), D("10.70"))
        self.assertEqual(cents(five_fold("category")), D("-9.30"))
        group = FOLDS["category"]
        for incoming, outgoing, change in zip(group["enter"], group["exit"], group["values"], strict=True):
            self.assertLess(abs(incoming - outgoing - change), D("1e-10"))
        self.assertIsNone(group["mean_ci"])
        self.assertEqual(sum(FOLDS["buyers"]), 578)

    def test_fee_input(self):
        for price in (-1, 5001, "1.021", "NaN"):
            with self.assertRaises(ValueError):
                Scenario(fee=price)
        self.assertEqual(Scenario(fee=5000).switch("category").display()[0], D("-4970.39"))

    def test_csv_and_figures(self):
        s = Scenario()
        with EXPORT.open(encoding="utf-8-sig", newline="") as stream:
            _, *rows = csv.reader(stream, delimiter=";")
        effects = [s.campaign(k) for k in ("category", "recent", "dual_recent")]
        effects.extend([s.switch("category"), s.switch("recent")])
        for row, effect in zip(rows, effects, strict=True):
            self.assertEqual(effect.display(), tuple(D(x.replace(",", ".")) for x in row[7:10]))
        for lang in ("en", "it"):
            svg = figure(EXPORT, lang)
            self.assertEqual(svg, (ASSETS / f"preview-{lang}.svg").read_bytes())
            self.assertEqual(len(ElementTree.fromstring(svg).findall(".//{*}circle")), 2)

    def test_offline_build(self):
        for lang in ("en", "it"):
            self.assertEqual(render(lang), (ROOT / "docs" / lang / "index.html").read_bytes())

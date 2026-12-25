"""Translate archived AIPW estimates into margin per 1,000 eligible customers.

All offsets are deterministic given the scenario. The uncertainty comes
from the historical estimates, not the commercial assumptions.
"""
from dataclasses import dataclass
from decimal import Decimal as D, ROUND_HALF_UP
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHARED = ROOT / "dashboard" / "shared"


def load(name):
    return json.loads((SHARED / name).read_bytes(), parse_float=D, parse_int=D)


DATA = load("dati.json")
FOLDS = load("blocchi.json")
POLICIES = ("random", "category", "recent", "dual_recent", "all")
CENT = D("0.01")


def cents(value):
    """Round once for display. Avoid printing a signed zero."""
    return value.quantize(CENT, rounding=ROUND_HALF_UP) or D("0.00")


@dataclass(frozen=True)
class Effect:
    estimate: D
    lower: D
    upper: D

    def net(self, charge):
        return Effect(*(x - charge for x in (self.estimate, self.lower, self.upper)))

    def display(self):
        return tuple(map(cents, (self.estimate, self.lower, self.upper)))


@dataclass(frozen=True)
class Scenario:
    sends: int = 500
    margin_pct: int = 30
    commission_pct: int = 0
    email_cents: D = D("0")
    fee: D = D("20")

    def __post_init__(self):
        if self.key not in DATA["campaign"]:
            raise ValueError(f"No campaign estimates for {self.key}")
        for field, cap in [("fee", 5000), ("email_cents", 500)]:
            v = D(str(getattr(self, field)))
            if not v.is_finite() or not 0 <= v <= cap or cents(v) != v:
                raise ValueError(f"Invalid {field}")
            object.__setattr__(self, field, v)

    @property
    def key(self):
        return f"{self.sends}-{self.margin_pct}-{self.commission_pct}"

    def campaign(self, strategy):
        """Compare a strategy with no email. Commission is already included."""
        if strategy not in POLICIES:
            raise ValueError("Unknown strategy")
        count = 1000 if strategy == "all" else self.sends
        charge = self.email_cents * count / 100
        if strategy == "dual_recent":
            charge += self.fee
        return Effect(*DATA["campaign"][self.key][strategy]).net(charge)

    def switch(self, baseline):
        """Equal-size lists. Use paired intervals, never subtract CI endpoints."""
        if baseline not in ("category", "recent"):
            raise ValueError("Choose category or recent")
        if self.sends == 1000:
            raise ValueError("Identical lists at full coverage. The service only adds its fee.")
        if baseline == "category":
            contrast = DATA["campaign"][self.key]["diff"]
        elif self.margin_pct == 30 and self.commission_pct == 0:
            contrast = DATA["list"][str(self.sends)]["recent"][:3]
        else:
            raise ValueError("No paired interval vs. recency for these assumptions")
        return Effect(*contrast).net(self.fee)


def five_fold(baseline, fee=D("20")):
    """Five equal evaluation groups within the same campaign. No pooled CI."""
    values = FOLDS[baseline]["values"]
    if len(values) != 5:
        raise ValueError("Expected five folds")
    return sum(values) / len(values) - Scenario(fee=fee).fee

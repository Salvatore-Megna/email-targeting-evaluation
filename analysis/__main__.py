"""Recompute the opening comparisons and verify or write both README charts."""
from argparse import ArgumentParser
from decimal import Decimal
from pathlib import Path

from .economics import ROOT, Scenario, five_fold, cents
from .figure import figure


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--fee", type=Decimal, default=Decimal("20"),
                        help="Scenario fee in USD per 1,000. The README charts always show $20.")
    parser.add_argument("--out", type=Path, help="Create a new folder for the two reference figures")
    args = parser.parse_args()
    scenario = Scenario(fee=args.fee)
    print(f"Fee USD {cents(scenario.fee)} per 1,000 eligible customers. 500 emails. 14 days.")
    print("Baseline       Net margin      95% CI (USD)")
    for ref, result in [("No email", scenario.campaign("dual_recent")),
                        ("Category", scenario.switch("category")),
                        ("Recency", scenario.switch("recent"))]:
        point, lower, upper = result.display()
        print(f"{ref:12}  {point:>+8}       [{lower:>+7}, {upper:>+7}]")
    print("Five-fold average vs. Category:", cents(five_fold("category", scenario.fee)))
    if args.out:
        args.out.mkdir(parents=True, exist_ok=False)
    assets = ROOT / "assets"
    for lang in ("it", "en"):
        raw = figure(assets / "Marketing_cambio_lista.csv", lang)
        name = f"preview-{lang}.svg"
        if args.out:
            (args.out / name).write_bytes(raw)
        elif (assets / name).read_bytes() != raw:
            raise SystemExit(f"Unexpected figure: {name}")
    print("Reference figures ($20):", args.out or "match")


if __name__ == "__main__":
    main()

"""Render the two README figures from the original Italian dashboard export."""
import csv
from html import escape
from pathlib import Path
from decimal import Decimal as D

from .economics import Scenario

GREEN = "#247658"
SLATE = "#374e5c"
INK = "#162e28"


def paired_rows(csv_file):
    with Path(csv_file).open(encoding="utf-8-sig", newline="") as stream:
        _, *rows = csv.reader(stream, delimiter=";")
    if len(rows) != 5:
        raise ValueError("Expected the five rows from the Audience selection tab")
    for row, name, key in zip(rows[-2:], ["Categoria", "Ultimo acquisto"],
                              ["category", "recent"], strict=True):
        expected = ["Categoria e data", name, "500", "30", "0", "comune", "20,00"]
        if row[:7] != expected or row[-2:] != ["14", "AIPW"]:
            raise ValueError(f"Unexpected comparison or scenario: {name}")
        values = tuple(D(item.replace(",", ".")) for item in row[7:10])
        if values != Scenario().switch(key).display():
            raise ValueError(f"Export disagrees with the paired estimates: {name}")
        yield values


def figure(csv_file, lang):
    en = lang == "en"
    title = "Change in margin with the $20 service" if en else "Variazione del margine con il servizio da 20 $"
    unit = ("Per 1,000 eligible customers · Paired 95% confidence intervals" if en
            else "Per 1.000 clienti idonei · Intervalli di confidenza appaiati al 95%")
    labels = (("vs. product category", "vs. most recent purchase") if en else
              ("Rispetto alla categoria", "Rispetto all’ultimo acquisto"))
    rows = list(paired_rows(csv_file))

    def money(amount):
        sign = "−" if amount < 0 else "+"
        digits = f"{abs(amount):.2f}"
        return sign + ("$" + digits if en else digits.replace(".", ",") + " $")

    desc = unit + ". " + " · ".join(
        f"{label} {money(value)} ({money(lo)}, {money(hi)})"
        for label, (value, lo, hi) in zip(labels, rows, strict=True))
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="394" '
        'viewBox="0 0 800 394" role="img" aria-labelledby="title description">',
        f'<title id="title">{escape(title)}</title><desc id="description">{escape(desc)}</desc>',
        '<rect width="800" height="394" fill="white"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def text(x, y, label, size, color=SLATE, anchor="start", bold=False):
        weight = 700 if bold else 400
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{color}" '
                   f'font-size="{size}" font-weight="{weight}">{escape(label)}</text>')

    def line(x1, y1, x2, y2, color, width=1.5):
        svg.append(f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{color}" stroke-width="{width}"/>')

    def scale(value):
        return round(72 + (float(value) + 50) * 5.35, 2)

    text(24, 39, title, 32, INK, bold=True)
    text(24, 73, unit, 24)
    line(24, 91, 776, 91, "#b9d1c7")
    for i, (point, lo, hi) in enumerate(rows):
        y = 172 + 138 * i
        text(24, y - 40, labels[i], 28, INK)
        text(776, y - 40, money(point), 32, GREEN, "end", True)
        line(24, y, 776, y, "#dbe6e1", 2)
        line(scale(0), y - 25, scale(0), y + 23, SLATE, 2.5)
        text(scale(0), y + 50, "$0" if en else "0 $", 22, SLATE, "middle")
        line(scale(lo), y, scale(hi), y, GREEN, 6)
        for end in (lo, hi):
            line(scale(end), y - 12, scale(end), y + 12, GREEN, 4)
            text(scale(end), y + 50, money(end), 24, SLATE, "middle")
        svg.append(f'<circle cx="{scale(point)}" cy="{y}" r="12" fill="{GREEN}" '
                   'stroke="white" stroke-width="3"/>')
    svg.append('</g></svg>')
    return ("\n".join(svg) + "\n").encode("utf-8")

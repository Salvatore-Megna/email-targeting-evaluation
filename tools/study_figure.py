"""Compare retained and replaced recipients with the fee per replacement."""
import argparse
import csv
from decimal import Decimal, ROUND_CEILING
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INK, MUTED, GREEN = "#172634", "#506374", "#146747"


def read_lists():
    source = ROOT / "assets" / "Marketing_cambio_lista.csv"
    with source.open(encoding="utf-8-sig", newline="") as stream:
        rows = [r for r in csv.DictReader(stream, delimiter=";") if r["Strategia"] == "Categoria e data"]
    results = []
    for reference in ("Categoria", "Ultimo acquisto"):
        row, = [r for r in rows if r["Riferimento"] == reference]
        size = int(row["Invii su 1000"])
        changed = int(row["Sostituzioni circa"])
        fee = Decimal(row["Selezione USD per 1000 clienti esaminati"].replace(",", "."))
        if size != 500 or fee != 20 or not 0 < changed < size:
            raise ValueError("Check scenario, fee and replacement count against the study")
        # Smallest whole-cent margin per switch that recovers the fee at the published counts.
        threshold = (100 * fee / changed).to_integral_value(rounding=ROUND_CEILING)
        results.append((reference, size - changed, changed, threshold))
    return results


def chart(lang, rows):
    it = lang == "it"
    title = ("Il servizio cambia poco la lista per data di acquisto" if it else
             "The service keeps most names on the recency list")
    subtitle = ("20 $ per selezionare 500 clienti su 1.000 per categoria e data dell’ultimo acquisto."
                if it else "$20 to screen 1,000 customers and select 500 by product category and purchase recency.")
    names = ({"Categoria": "Categoria", "Ultimo acquisto": "Ultimo acquisto"} if it else
             {"Categoria": "Product category", "Ultimo acquisto": "Last purchase"})
    desc = " ".join(
        (f"{names[name]}, circa {kept} confermati e {changed} sostituiti. Per coprire il costo "
         f"servono {cents} centesimi interi in più per sostituzione." if it else
         f"{names[name]}, about {kept} retained and {changed} replaced. Covering the fee takes "
         f"{cents} whole cents of extra margin per replacement.")
        for name, kept, changed, cents in rows
    )
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="960" height="370" viewBox="0 0 960 370" '
        f'xml:lang="{lang}" role="img" aria-labelledby="title desc">',
        f'<title id="title">{escape(title)}</title><desc id="desc">{escape(desc)}</desc>',
        '<rect width="960" height="370" fill="#ffffff"/>',
        '<g font-family="Arial, Helvetica, Liberation Sans, sans-serif">',
    ]

    def text(x, y, value, size=20, weight=400, color=INK, anchor="start"):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                   f'font-weight="{weight}" fill="{color}">{escape(value)}</text>')

    def bar(x, y, width, height, color):
        svg.append(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{color}"/>')

    text(24, 43, title, 30, 700)
    text(24, 78, subtitle, color=MUTED)
    text(24, 146, "Lista di partenza" if it else "Starting list", 20, 700)
    light = "#d1e6db"
    for x, label, color in [(226, "Confermati" if it else "Retained", light),
                            (422, "Sostituiti" if it else "Replaced", GREEN)]:
        bar(x, 130, 18, 18, color)
        text(x + 27, 146, label, 20, 700)
    text(936, 121, "Margine richiesto" if it else "Required margin", 20, 700, anchor="end")
    text(936, 146, "per sostituzione" if it else "per replacement", 20, 700, anchor="end")
    svg.append('<path d="M24 161H936" stroke="#cfdbd6"/>')
    # One SVG unit per recipient. The two segments always span the same list of 500.
    for i, (name, kept, changed, cents) in enumerate(rows):
        y = 204 + 75 * i
        text(24, y + 7, names[name], 20)
        bar(226, y - 22, kept, 44, light)
        bar(226 + kept, y - 22, changed, 44, GREEN)
        text(226 + kept / 2, y + 7, str(kept), 21, 700, INK, "middle")
        text(226 + kept + changed / 2, y + 7, str(changed), 21, 700, "#ffffff", "middle")
        text(936, y + 9, f"{cents} ¢" if it else f"{cents}¢", 26, 700, GREEN, "end")
    note = ("Conteggi stimati. Per coprire i 20 $ divido 2.000 centesimi per le sostituzioni e arrotondo per eccesso."
            if it else "Estimated counts. To cover $20, divide 2,000 cents by replacements and round up to whole cents.")
    text(24, 349, note, 18, color=MUTED)
    return ("\n".join(svg + ["</g>", "</svg>"]) + "\n").encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare both SVGs without writing files")
    args = parser.parse_args()
    rows = read_lists()
    for lang in ("en", "it"):
        path = ROOT / "assets" / f"study-{lang}.svg"
        content = chart(lang, rows)
        if args.check:
            if not path.is_file() or path.read_bytes() != content:
                raise SystemExit(f"Missing or outdated figure: {path.name}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)


if __name__ == "__main__":
    main()

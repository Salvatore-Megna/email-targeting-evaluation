"""Assemble the two offline pages from the reviewed inputs. Python 3.10+."""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SHARED = ROOT / "shared"
INPUTS = {
    "dati.json": "3e36471e79409b9a3005fbb466383ff90a7d386bd3bdb78ef8563c1ab5bc7e99",
    "blocchi.json": "04af992c8bba127e28bd4ef72d32e479a942301181d5c34e9d448c3acb563db4",
}
OUTPUTS = {
    "it": "c4e2344d238fe04fff85de78798df2bbced5e52b7fe97236a0503860e2858607",
    "en": "b5f8e7e436b15b7107e1f30ba40078e51f1a770be6d88730a5ea5aa22976c350",
}


def source(path):
    return path.read_text(encoding="utf-8")


def aggregate(name):
    raw = (SHARED / name).read_bytes()
    if sha256(raw).hexdigest() != INPUTS[name]:
        raise ValueError(f"Unrecognized data file: {name}")
    return json.dumps(json.loads(raw), separators=(",", ":"))


def font_rules():
    for family in ("DMSans", "Lora"):
        folder = SHARED / "caratteri" / family
        yield "/* " + source(folder / "OFL.txt").replace("*/", "* /") + " */"
        for font in sorted(folder.glob("*.ttf")):
            weight = 700 if "700" in font.name else 400
            style = "italic" if "Italic" in font.name else "normal"
            buf = base64.b64encode(font.read_bytes()).decode("ascii")
            yield (f"@font-face{{font-family:{family};font-weight:{weight};"
                   f"font-style:{style};font-display:swap;"
                   f"src:url(data:font/ttf;base64,{buf}) format(\"truetype\")}}")


def render(lang):
    local = ROOT / lang
    scripts = SHARED / "codice"
    styles = [SHARED / "stile.css", local / "prezzo.css",
              SHARED / "decisioni.css", local / "scelte.css"]
    licenses = source(scripts / "LICENZE.txt").replace("*/", "* /")
    snippets = {
        "CSS": "\n".join(map(source, styles)),
        "FONT": "\n".join(font_rules()),
        "JS": source(local / "analisi.js"),
        "DATI": aggregate("dati.json"),
        "ART": source(SHARED / "lettera.svg"),
        "GEOMETRIA": f"/*\n{licenses}\n*/\n" + source(scripts / "flussi.js"),
        "BLOCCHI": aggregate("blocchi.json"),
    }
    page = source(local / "template.html")
    for tag, content in snippets.items():
        marker = f"@@{tag}@@"
        if page.count(marker) != 1:
            raise ValueError(f"Invalid template marker {marker}")
        page = page.replace(marker, content)
    result = page.encode("utf-8")
    if b"@@" in result or sha256(result).hexdigest() != OUTPUTS[lang]:
        raise ValueError(f"{lang}: build differs from the reference edition")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Write both pages into a new directory")
    args = parser.parse_args()
    pages = {lang: render(lang) for lang in OUTPUTS}
    if args.out:
        args.out.mkdir(parents=True, exist_ok=False)
    for lang, page in pages.items():
        if args.out:
            (args.out / lang).mkdir()
            (args.out / lang / "index.html").write_bytes(page)
        elif (ROOT.parent / "docs" / lang / "index.html").read_bytes() != page:
            raise SystemExit(f"{lang}: unexpected content in docs/")
        print(lang, sha256(page).hexdigest())

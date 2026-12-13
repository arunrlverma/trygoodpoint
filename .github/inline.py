"""Run python3 .github/inline.py after edits to the CSS, player, tour, or logo."""
import base64
from pathlib import Path
import re

root = Path(__file__).resolve().parent.parent


def embed(match):
    tag, name = match.groups()
    data = (root / name).read_text(encoding="utf-8")
    if not data.strip() or f"</{tag}" in data.lower():
        raise ValueError(f"Invalid inline content in {name}")
    return f'<{tag} data-file="{name}">\n{data.rstrip()}\n</{tag}>'


logo = base64.b64encode((root / "mark.svg").read_bytes()).decode("ascii")
for page, files in [("index.html", ["style.css", "site.js"]),
                    ("tour.html", ["style.css", "tour.css", "tour.js"])]:
    path = root / page
    html = path.read_text(encoding="utf-8")
    pattern = r'<(style|script) data-file="([\w.-]+)">.*?</\1>'
    if [name for _, name in re.findall(pattern, html, re.S)] != files:
        raise ValueError(f"Check embedded assets in {page}")
    html = re.sub(pattern, embed, html, flags=re.S)
    html = re.sub(r'(<img data-file="mark.svg" width="41" src=")[^"]*"',
                  lambda m: m[1] + "data:image/svg+xml;base64," + logo + '"', html)
    path.write_text(html, encoding="utf-8")

"""Prepare a NEW local review build from the existing public root. Never deploy."""
import argparse
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import shutil
import tempfile
from xml.etree import ElementTree as ET

from .chinese_site_guard.html_audit import audit_site

BASE = "https://williamjiamin.github.io/simple-chinese-site/"
CORE = {
    "index.html": "Simple Chinese: Pinyin and Hanzi for iPhone and iPad.",
    "support.html": "Simple Chinese support: narration, offline lessons and managing local progress.",
    "privacy.html": "How Simple Chinese handles learning data, optional connections and deletion.",
    "terms.html": "Terms for using Simple Chinese and its educational content.",
}
OPTIONAL = {
    "mandarin-tones": "Try six Pinyin pairs",
    "hanzi-strokes": "Practise four Chinese numbers",
}


class Head(HTMLParser):
    """Find insertion offsets without serialising, rewriting or copying the footer."""

    def __init__(self, text):
        super().__init__()
        self.ends = {"head": []}
        self.nav_starts = []
        self.lines = [0] + [n + 1 for n, c in enumerate(text) if c == "\n"]
        self.descriptions = []
        self.canonical = []
        self.inside_head = False
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        values = {k: v or "" for k, v in attrs}
        if tag == "head":
            self.inside_head = True
        if tag == "nav":
            line, col = self.getpos()
            self.nav_starts.append(self.lines[line - 1] + col + len(self.get_starttag_text()))
        if tag == "script" and values.get("type", "").lower() == "application/ld+json":
            raise ValueError("Structured data already present; review instead of duplicating")
        if tag == "meta" and values.get("name", "").lower() == "description":
            if not self.inside_head:
                raise ValueError("Description outside head")
            self.descriptions.append(values.get("content", "").strip())
        if tag == "link" and "canonical" in values.get("rel", "").lower().split():
            self.canonical.append(values.get("href"))

    def handle_endtag(self, tag):
        if tag in self.ends:
            line, col = self.getpos()
            self.ends[tag].append(self.lines[line - 1] + col)
        if tag == "head":
            self.inside_head = False


def enrich(text, name, url, links):
    page = Head(text)
    if len(page.ends["head"]) != 1 or (page.canonical and page.canonical != [url]):
        raise ValueError(f"{name}: check head and canonical manually")
    if len(page.descriptions) > 1 or "" in page.descriptions:
        raise ValueError(f"{name}: check descriptions manually")
    meta = []
    if not page.canonical:
        meta.append(f'<link rel="canonical" href="{escape(url)}">')
    if not page.descriptions:
        if name not in CORE:
            raise ValueError(f"{name}: lesson needs description")
        meta.append(f'<meta name="description" content="{escape(CORE[name])}">')
    if name == "index.html":
        site = {"@context": "https://schema.org", "@type": "WebPage",
                "url": BASE, "name": "Simple Chinese", "inLanguage": "en"}
        meta.append('<script type="application/ld+json">' + json.dumps(site) + '</script>')
        if links:
            if len(page.nav_starts) != 1 or page.nav_starts[0] <= page.ends["head"][0]:
                raise ValueError("Expected one main navigation; review links manually")
            at = page.nav_starts[0]
            text = text[:at] + "\n".join(links) + "\n" + text[at:]
    at = page.ends["head"][0]
    return text[:at] + "".join(item + "\n" for item in meta) + text[at:]


def build(source: Path, output: Path):
    source = source.resolve(strict=True)
    output = output.absolute()
    if (output.exists() or any(p.is_symlink() for p in (output, *output.parents))
            or output.resolve().is_relative_to(source)):
        raise ValueError("Use a new output outside the source, without symlinks")

    pages = list(CORE)
    assets = ["style.css"]
    links = []
    for stem, caption in OPTIONAL.items():
        paths = [source / (stem + ext) for ext in (".html", ".css", ".js")]
        if any(p.is_symlink() or p.exists() for p in paths):
            pages.append(paths[0].name)
            assets.extend(p.name for p in paths[1:])
            links.append(f'<a data-practice href="{paths[0].name}">{escape(caption)}</a>')

    for name in pages + assets:
        path = source / name
        if path.is_symlink() or not path.is_file() or path.stat().st_size > 4 * 1024**2:
            raise ValueError(f"Need regular file up to 4 MiB: {name}")

    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        stage = Path(tmp)
        sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
        for name in pages:
            url = BASE + ("" if name == "index.html" else name)
            ET.SubElement(ET.SubElement(sitemap, "url"), "loc").text = url
            text = (source / name).read_bytes().decode("utf-8")
            cooked = enrich(text, name, url, links)
            (stage / name).write_bytes(cooked.encode("utf-8"))
        for name in assets:
            shutil.copyfile(source / name, stage / name)
        ET.ElementTree(sitemap).write(stage / "sitemap.xml", encoding="utf-8", xml_declaration=True)
        result = audit_site(stage, base_url=BASE)
        if not result["ok"] or result["issues"] or result["pages"] != len(pages):
            raise ValueError("Staging failed: " + json.dumps(
                [(issue["path"], issue["code"]) for issue in result["issues"]]))
        shutil.copytree(stage, output)
    return {"pages": len(pages), "assets": len(assets), "practice_links": len(links), "issues": []}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("output", type=Path)
    args = cli.parse_args()
    try:
        print(json.dumps(build(args.source, args.output), sort_keys=True))
    except (ValueError, OSError) as exc:
        cli.exit(2, f"{exc}\n")

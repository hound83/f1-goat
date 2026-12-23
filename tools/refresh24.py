"""Refresh only the derived Wikipedia labels. No article text is saved."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tools"
VERSION = hashlib.sha256(Path(__file__).read_bytes() + (TOOLS / "context24.mjs").read_bytes()).hexdigest()
CLASSIFY = """
import {readFileSync} from 'node:fs';
import {classify} from './context24.mjs';
console.log(JSON.stringify(classify(JSON.parse(readFileSync(0,'utf8')))));
"""


class Article(HTMLParser):
    """Keep ordered headings and paragraphs in the MediaWiki article only."""
    skip = {"table", "nav", "aside", "figure", "script", "style", "noscript", "sup", "footer"}
    skip_classes = {"mw-editsection", "navbox", "reference", "reflist", "metadata", "hatnote", "noprint"}
    void = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.lines = []
        self.buffer = None

    def handle_starttag(self, tag, attrs):
        if tag in self.void:
            if tag == "br":
                self.handle_data(" ")
            return
        attrs = dict(attrs)
        classes = set((attrs.get("class") or "").split())
        _, inside, blocked = self.stack[-1] if self.stack else ("", False, False)
        inside = inside or attrs.get("id") == "mw-content-text" or "mw-parser-output" in classes
        blocked = blocked or tag in self.skip or bool(self.skip_classes & classes)
        self.stack.append((tag, inside, blocked))
        if inside and not blocked and re.fullmatch("p|h[1-6]", tag):
            self.buffer = ["" if tag == "p" else "#" * int(tag[1]) + " "]

    def handle_data(self, data):
        if self.buffer is not None and self.stack and not self.stack[-1][2]:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if tag in self.void:
            return
        for index in range(len(self.stack) - 1, -1, -1):
            name, inside, blocked = self.stack[index]
            if name == tag:
                if inside and not blocked and self.buffer is not None and re.fullmatch("p|h[1-6]", tag):
                    line = " ".join("".join(self.buffer).split())
                    if line:
                        self.lines.append(line)
                    self.buffer = None
                del self.stack[index:]
                return


def classify(html):
    parser = Article()
    parser.feed(html)
    parser.close()
    if not any(not line.startswith("#") for line in parser.lines):
        raise ValueError("Geen artikeltekst gevonden. Controleer de HTML-structuur.")
    result = subprocess.run(["node", "--input-type=module", "-e", CLASSIFY], cwd=TOOLS,
                            input=json.dumps(parser.lines).encode(), stdout=subprocess.PIPE,
                            check=True, timeout=30)
    return json.loads(result.stdout)


def retry_after(value, fallback):
    if value:
        if value.strip().isdigit():
            return max(fallback, int(value))
        try:
            return max(fallback, parsedate_to_datetime(value).timestamp() - time.time())
        except (ValueError, TypeError, OverflowError):
            pass
    return fallback


def check_url(url):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or parsed.netloc != "en.wikipedia.org"
            or not parsed.path.startswith("/wiki/") or parsed.query or parsed.fragment):
        raise ValueError("Alleen Engelstalige Wikipedia-artikelen zijn toegestaan.")


class SlowRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_url(newurl)
        time.sleep(retry_after(headers.get("Retry-After"), self.interval))
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(opener, url, agent, cached, interval):
    check_url(url)
    headers = {"User-Agent": agent, "Accept": "text/html", "Accept-Encoding": "identity"}
    for key, name in (("etag", "If-None-Match"), ("modified", "If-Modified-Since")):
        if cached.get(key):
            headers[name] = cached[key]
    for attempt in range(4):
        delay = 15 * 2**attempt
        try:
            with opener.open(Request(url, headers=headers), timeout=45) as response:
                if response.status != 200 or response.headers.get_content_type() != "text/html":
                    raise ValueError("Geen volledige HTML-pagina ontvangen.")
                html = response.read(12_000_001)
                if len(html) > 12_000_000:
                    raise ValueError("Artikel groter dan 12 MB.")
                return {"labels": classify(html.decode("utf-8")), "etag": response.headers.get("ETag"),
                        "modified": response.headers.get("Last-Modified")}
        except HTTPError as err:
            with err:
                if err.code == 304 and cached:
                    return cached
                if err.code not in {429, 500, 502, 503, 504} or attempt == 3:
                    raise
                delay = retry_after(err.headers.get("Retry-After"), delay)
        except (URLError, TimeoutError):
            if attempt == 3:
                raise
        time.sleep(max(interval, delay))


def write_json(path, obj):
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def run(args):
    root = args.output.resolve()
    if root.is_relative_to(ROOT):
        raise ValueError("Kies een uitvoermap buiten de projectmap.")
    cache = root / "cache"
    cache.mkdir(parents=True, exist_ok=True)
    source = json.loads((ROOT / "research24" / "wiki.json").read_text(encoding="utf-8-sig"))
    rows = [r for r in source if args.year is None or r["year"] == args.year]
    if not rows:
        raise ValueError("Geen races geselecteerd.")
    handler = SlowRedirect()
    handler.interval = args.interval
    opener = build_opener(handler)
    agent = "F1GoatRefresh/2.4 (" + args.contact + ") Python-urllib"
    requested = 0
    for i, row in enumerate(rows, 1):
        url = row["url"]
        path = cache / f"{row['year']}-{row['round']:02d}.json"
        data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
        if data.get("url") != url or data.get("version") != VERSION:
            data = {}
        if not data or args.refresh or time.time() - data["checked"] >= 14 * 86400:
            if requested:
                time.sleep(args.interval)
            print(f"{i}/{len(rows)} {url}", flush=True)
            data = fetch(opener, url, agent, data, args.interval)
            data.update(url=url, version=VERSION, checked=time.time())
            write_json(path, data)
            requested += 1
        row.update(data["labels"])
    target = root / ("wiki.json" if args.year is None else f"wiki-{args.year}.json")
    write_json(target, rows)
    print(f"{len(rows)} races, {requested} online gecontroleerd. {target}")


def self_test():
    html = """<p>Outside.</p><div class="mw-parser-output">
    <h2>Qualifying<span class="mw-editsection">[edit]</span></h2>
    <p>A broken engine stopped one of the cars before the team could complete a flying lap.</p>
    <h2>Race</h2><table><tr><td><p>Heavy rain led to a serious collision during the race.</p></td></tr></table>
    <p>The leader passed two cars at the first corner and led the opening laps in dry conditions.
    A <b>safety car</b> was deployed when a wheel came off near the pit entrance.<sup>rain</sup>
    After the restart the second driver overtook the leader on the long straight and held the lead until the flag.</p>
    <h2>Classification</h2><p>A red flag stopped the race after a collision on the first corner.</p></div>"""
    result = classify(html)
    assert result == {"coverage": "verslag", "tags": ["safetycar"], "qual": ["techniek"]}, result
    assert retry_after("120", 15) == 120 and retry_after("invalid", 15) == 15
    assert retry_after("Thu, 01 Jan 1970 00:00:00 GMT", 15) == 15
    print("Offline HTML- en classificatietest geslaagd.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true", help="Alleen de offline test uitvoeren")
    parser.add_argument("--contact", help="Publiek contactadres voor de User-Agent, e-mail of HTTPS")
    parser.add_argument("--output", type=Path, help="Aparte uitvoermap buiten het project")
    parser.add_argument("--year", type=int, help="Beperk tot één seizoen")
    parser.add_argument("--interval", type=int, default=10, help="Wachttijd in seconden, minimaal 10")
    parser.add_argument("--refresh", action="store_true", help="Ook recente cache opnieuw valideren")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if not args.output or not re.fullmatch(r"(?:https://[\w.-]+\.[\w.-]+[^\s]*|[\w.+-]+@[\w.-]+\.[a-zA-Z]+)", args.contact or "", re.ASCII):
        parser.error("--output en --contact met e-mailadres of HTTPS-contactpagina zijn verplicht.")
    if args.interval < 10:
        parser.error("--interval moet ten minste 10 seconden zijn.")
    run(args)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        sys.exit(f"Gestopt. Hervat met dezelfde opdracht. {error}")

"""Build the UTF-8 archive used by GitHub Pages from SQLite or the site JSON.

    python tools/site_data.py --db data/f1.sqlite
    python tools/site_data.py --json docs/data.json
    python tools/site_data.py --db data/f1.sqlite --check
    node tests/site_data.mjs
"""
import argparse
import gzip
import io
import json
import sqlite3
import sys
from collections import defaultdict, deque
from contextlib import closing
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ("ref", "name", "seasons", "parts", "eligible")


def attach_status(db, races):
    """Match the report's order, preserving shared drives and qualifying-only rows."""
    seen = defaultdict(deque)
    for year, rnd, name, number, result in db.execute("""
        SELECT r.year,r.round,d.forename||' '||d.surname,e.number,s.status
        FROM results e JOIN races r USING(raceId) JOIN drivers d USING(driverId)
        LEFT JOIN status s USING(statusId)
        ORDER BY e.raceId,e.positionOrder NULLS LAST,e.resultId
    """):
        if not result:
            raise ValueError(f"Missing status for {year}/{rnd}/{name}")
        seen[year, rnd, name, number].append(result)
    for year, rnd, _, _, _, rows in races:
        for row in rows:
            key = year, rnd, row[0], row[2]
            if len(row) != 14:
                raise ValueError(f"Unexpected report format at {key}")
            if row[4] is None:  # no results row, only a qualifying record
                row.append(None)
            elif seen.get(key):
                row.append(seen[key].popleft())
            else:
                raise ValueError(f"No matching result for {key}")
    if any(seen.values()):
        raise ValueError("The report omitted result rows")


def from_sqlite(path):
    sys.path.insert(0, str(ROOT))
    from f1goat import index, report
    with closing(sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        db.execute("BEGIN")
        db.execute("PRAGMA query_only=ON")
        drivers = index.compute(db)["drivers"]
        races = report._data(db)
        attach_status(db, races)
    return {
        "drivers": [{key: d[key] for key in FIELDS} for d in drivers],
        "races": races,
    }


def normalize(x):
    """Avoid 1.0 versus 1 in snapshots round-tripped through the browser."""
    if isinstance(x, float) and x.is_integer():
        return int(x)
    if isinstance(x, list):
        return [normalize(v) for v in x]
    if isinstance(x, dict):
        return {k: normalize(v) for k, v in x.items()}
    return x


def encode(data):
    drivers, races = data["drivers"], data["races"]
    names = {d["name"] for d in drivers}
    if len(names) != len(drivers) or len({d["ref"] for d in drivers}) != len(drivers):
        raise ValueError("Ambiguous driver identity")
    results = entries = 0
    for *_, rows in races:
        for row in rows:
            if len(row) != 15 or row[0] not in names or (row[4] is None) != (row[14] is None):
                raise ValueError(f"Invalid race entry for {row[0]}")
            entries += 1
            results += row[14] is not None
    # Guard the pinned release against publishing incomplete data.
    actual = len(drivers), len(races), entries, results
    if actual != (867, 1172, 27745, 27744):
        raise ValueError(f"Unexpected release counts: {actual}")
    data = {"drivers": [{k: d[k] for k in FIELDS} for d in drivers], "races": races}
    return json.dumps(normalize(data), ensure_ascii=False, allow_nan=False,
                      separators=(",", ":")).encode("utf-8")


def compress(payload):
    # No filename or platform-dependent modification time in the gzip header.
    stream = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=stream, compresslevel=9, mtime=0) as f:
        f.write(payload)
    return stream.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--db", type=Path, help="SQLite archive from python -m f1goat build")
    source.add_argument("--json", type=Path, help="Uncompressed site JSON with result statuses")
    parser.add_argument("--out", type=Path, default=ROOT / "docs" / "archive.json.gz")
    parser.add_argument("--check", action="store_true", help="Compare uncompressed data without writing")
    args = parser.parse_args()
    if args.json:
        data = json.loads(args.json.read_text(encoding="utf-8-sig"))
    else:
        data = from_sqlite(args.db or ROOT / "data" / "f1.sqlite")
    raw = encode(data)
    if args.check:
        archived = args.out.read_bytes()
        if gzip.decompress(archived) != raw or archived[4:8] != bytes(4):
            parser.error("Archive content or timestamp differs")
    else:
        archived = compress(raw)
        if gzip.decompress(archived) != raw:
            raise ValueError("Failed gzip round-trip")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with NamedTemporaryFile(dir=args.out.parent, delete=False) as f:
            f.write(archived)
        Path(f.name).replace(args.out)
    print(f"{args.out.name}: {len(raw)} bytes UTF-8 -> {len(archived)} bytes gzip")


if __name__ == "__main__":
    main()


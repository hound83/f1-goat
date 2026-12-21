"""Import Jolpica's native PostgreSQL CSV dump, separate from curated GPs.

The public, delayed ZIP is for non-commercial use. Documentation:
https://github.com/jolpica/jolpica-f1/blob/main/docs/database_dumps.md
"""

import csv
import hashlib
import io
import json
import re
import sqlite3
import zipfile
from contextlib import nullcontext
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import Request, urlopen


OVERVIEW = "https://api.jolpi.ca/data/dumps/download/"
DELAYED = OVERVIEW + "delayed/?dump_type=csv"
_HEADERS = {"User-Agent": "f1-goat/0.1"}
_MAX_ZIP = 256 * 1024**2
_MAX_CSV = 1024**3
_CORE = {"season", "round", "driver", "team", "teamdriver", "roundentry",
         "session", "sessionentry", "lap", "pitstop"}


def download(destination: Path) -> dict:
    """Fetch the free dump only when its advertised SHA-256 changes."""
    with urlopen(Request(OVERVIEW, headers=_HEADERS), timeout=30) as response:
        overview = json.load(response)
    try:
        info = overview["delayed_dumps"]["csv"]
        size = int(info["file_size"])
        digest = info["file_hash"].lower()
    except (AttributeError, TypeError, KeyError) as exc:
        raise ValueError("Geen openbare Jolpica CSV-dump gevonden.") from exc
    if not 0 < size <= _MAX_ZIP or not re.fullmatch("[0-9a-f]{64}", digest):
        raise ValueError("Ongeldige grootte of SHA-256 in het overzicht van Jolpica.")
    if destination.is_file() and destination.stat().st_size == size:
        with destination.open("rb") as cached:
            if hashlib.file_digest(cached, "sha256").hexdigest() == digest:
                return info

    destination.parent.mkdir(parents=True, exist_ok=True)
    tmp = NamedTemporaryFile(dir=destination.parent, delete=False)
    path = Path(tmp.name)
    try:
        checksum = hashlib.sha256()
        with tmp, urlopen(Request(DELAYED, headers=_HEADERS), timeout=120) as response:
            while block := response.read(1024**2):
                if tmp.tell() + len(block) > size:
                    raise ValueError("Jolpica-download groter dan aangekondigd.")
                checksum.update(block)
                tmp.write(block)
        if path.stat().st_size != size or checksum.hexdigest() != digest:
            raise ValueError("Grootte of SHA-256 van de Jolpica-download wijkt af.")
        if not zipfile.is_zipfile(path):
            raise ValueError("De Jolpica-download is geen ZIP-bestand.")
        path.replace(destination)
    finally:
        path.unlink(missing_ok=True)
    return info


def _members(source):
    """List regular CSV members without extracting any archive paths."""
    if isinstance(source, zipfile.ZipFile):
        for item in source.infolist():
            if not item.is_dir():
                yield item.filename, item.file_size, item
    else:
        for path in source.iterdir():
            if not path.is_symlink() and path.is_file():
                yield path.name, path.stat().st_size, path


def _catalog(source):
    tables = {}
    size = 0
    for name, length, member in _members(source):
        match = re.fullmatch(r"formula_one_([a-z][a-z0-9_]*)\.csv", name)
        if not match:
            if name.startswith("formula_one_") and name.endswith(".csv"):
                raise ValueError(f"Ongeldige bestandsnaam: {name}")
            continue
        key = match[1]
        if key in tables:
            raise ValueError(f"Dubbele tabel in Jolpica-dump: {key}")
        size += length
        if size > _MAX_CSV:
            raise ValueError("Meer dan 1 GiB aan CSV-gegevens in de Jolpica-dump.")
        tables[key] = member
    missing = _CORE - tables.keys()
    if missing:
        raise ValueError("Ontbrekende Jolpica-tabellen: " + ", ".join(sorted(missing)))
    return tables


def _import_csv(db, table, stream):
    reader = csv.reader(stream, strict=True)
    header = next(reader, [])
    if (not header or len(set(c.lower() for c in header)) != len(header)
            or any(not re.fullmatch("[a-zA-Z_][a-zA-Z0-9_]*", c) for c in header)):
        raise ValueError(f"Ongeldige kolomnamen in {table}")
    columns = ", ".join(f'"{c}" TEXT' for c in header)
    db.execute(f'CREATE TABLE "{table}" ({columns})')

    def rows():
        for row in reader:
            if len(row) != len(header):
                raise ValueError(f"Afwijkend aantal velden in {table}, regel {reader.line_num}")
            # Keep source precision, leading zeros and status codes. Empty cells
            # become NULL, including quoted empty strings on Python 3.11.
            yield [value or None for value in row]

    values = ", ".join("?" for _ in header)
    count = db.executemany(f'INSERT INTO "{table}" VALUES ({values})', rows()).rowcount
    for column in header:
        if column == "id" or (column.endswith("_id") and column != "api_id"):
            unique = "UNIQUE" if column == "id" else ""
            db.execute(f'CREATE {unique} INDEX "idx_{table}_{column}" ON "{table}" ("{column}")')
    db.execute("INSERT INTO jolpica_inventory VALUES (?, ?, ?)", (table, count, json.dumps(header)))
    return count


def _replace(db, source):
    tables = _catalog(source)
    db.execute("""CREATE TABLE IF NOT EXISTS jolpica_inventory (
        table_name TEXT PRIMARY KEY, row_count INTEGER NOT NULL, columns_json TEXT NOT NULL
    )""")
    # Only replace tables created by this importer. A name collision with a
    # different table aborts the transaction instead of overwriting user data.
    for (name,) in db.execute("SELECT table_name FROM jolpica_inventory").fetchall():
        if not re.fullmatch("ergast_[a-z][a-z0-9_]*", name):
            raise ValueError(f"Ongeldige tabelnaam in jolpica_inventory: {name}")
        db.execute(f'DROP TABLE IF EXISTS "{name}"')
    db.execute("DELETE FROM jolpica_inventory")
    counts = {}
    for key, member in sorted(tables.items()):
        table = "ergast_" + key
        binary = member.open("rb") if isinstance(member, Path) else source.open(member)
        with io.TextIOWrapper(binary, encoding="utf-8-sig", newline="") as stream:
            counts[table] = _import_csv(db, table, stream)
        if key in _CORE and not counts[table]:
            raise ValueError(f"Lege Jolpica-tabel: {table}")
    return counts


def populate(db: sqlite3.Connection, archive: Path) -> dict[str, int]:
    """Atomically refresh all native tables from the official ZIP or flat folder.

    Returns row counts by table. Table formula_one_lap.csv becomes ergast_lap,
    with all source column names preserved. A surrounding transaction stays open.
    """
    db.execute("SAVEPOINT jolpica_bulk")
    try:
        try:
            with (nullcontext(archive) if archive.is_dir() else zipfile.ZipFile(archive)) as source:
                counts = _replace(db, source)
        except (csv.Error, zipfile.BadZipFile) as exc:
            raise ValueError(f"Ongeldige Jolpica-dump: {exc}") from exc
        db.execute("RELEASE jolpica_bulk")
        return counts
    except BaseException:
        db.execute("ROLLBACK TO jolpica_bulk")
        db.execute("RELEASE jolpica_bulk")
        raise

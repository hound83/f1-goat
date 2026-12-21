"""Reproducible, checksummed history import. Preserve all original result rows."""

import csv
import hashlib
import re
import sqlite3
from pathlib import Path
from urllib.request import Request, urlopen

REVISION = "e3dc87c4862e1cfeb2fbfec758233484defd3bc3"
BASE = f"https://raw.githubusercontent.com/TracingInsights/RaceData/{REVISION}/data/"
FILES = {
    'circuits': 'a43c986bf3f4b3856682e0f8d14bb2c07fab578ce670421c6b96507c151c9590',
    'constructor_results': '4d5e6fdfdf5d7be6796410ccff18f570bd87390ee14ed780f9a738e8c3a764d3',
    'constructor_standings': '50ab05016a3e5afce23dbadc4277477f253b338191398d804e258a6e5a7e87a9',
    'constructors': 'a80601ac9f6961221527682452aa99c3075e8bddf5bb12e1eca95052aee52600',
    'driver_standings': '1d6c463c9a60b5497cfbede0d14aa646e064a7c79986141d298ad2d1cc2a7f78',
    'drivers': '79c137c33101b1b03dd42496fbe4473a01d6fe2c68813e26b0efad0c63ddb278',
    'lap_times': '7c65a6ae376468fc16f563662bb2fa8b898aefcd98cfbda12e1dffbfa83fdb92',
    'pit_stops': '1e9f15c7508c20d27a892d9573d5d901fa03e6371ec2ffdb9e6d518181a264b7',
    'qualifying': '220fc094a18c242e30b59021f387f34d22fee38454bc9f0ac9e2f89bbd29db62',
    'races': 'cfe8bb2f79b62abe3af108473c963a4600fd71e3861ee1f9489d489a45d5064d',
    'red_flags': 'd5714d3cd8b0b50cd34b38b11c2873de57adf895cdcbdca389c4edf6e59084a2',
    'results': '251e358540942eeac8d11846fdf5cbd7569e98227fa378e7f3cdfc746f206280',
    'safety_cars': '3539943d4d66633e97ef651fb3b93c6e7c08b5eb96bdf888776e2dca4501767f',
    'seasons': '4dbb8bdffe6d8361334993586e55e4380e1f49eda18d0ff4ca71c8e867b0f1a6',
    'sprint_results': '5e5e848f6b3638f8096e10e69c73b873599a72fdd8890125c7ce2d973ce6c2f5',
    'status': '6651b8a26b6efd60fde9f7d6a2dd8523c80910918c5e9fe97a9c3136ef5fba2d',
    'virtual_safety_cars': '12167c2af45b68f8d5de70663016b2717594fa5eb222a79a4f9c092e3fab7715',
}

def ensure_files(directory: Path, *, offline=False):
    """Do not overwrite a changed source or silently use a different release."""
    directory.mkdir(parents=True, exist_ok=True)
    for name, digest in FILES.items():
        path = directory / (name + ".csv")
        if not path.exists():
            if offline:
                raise FileNotFoundError(path)
            req = Request(BASE + path.name, headers={"User-Agent": "f1-goat/0.1"})
            with urlopen(req, timeout=90) as response:
                data = response.read()
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError(f"Afwijkend bronbestand: {path.name}")
            path.write_bytes(data)
        elif hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Bronbestand verschilt van de vastgelegde versie: {path}")


def _column_type(name):
    if name.endswith("Id") or name in {
        "lap", "laps", "position", "positionOrder", "grid", "number", "milliseconds",
        "year", "round", "rank", "wins", "fastestLap", "stop", "Deployed", "Retreated",
        "FullLaps", "Lap",
    }:
        return "INTEGER"
    if name in {"lat", "lng", "alt", "points", "fastestLapSpeed"}:
        return "REAL"
    return "TEXT"


def _read_table(db, path):
    with path.open(encoding="utf-8-sig", newline="") as src:
        reader = csv.reader(src)
        cols = next(reader)
        if not all(re.fullmatch(r"[a-zA-Z_]\w*", c) for c in [path.stem, *cols]):
            raise ValueError(f"Ongeldige kolomnaam in {path}")
        spec = ", ".join(f'"{c}" {_column_type(c)}' for c in cols)
        db.execute(f'CREATE TABLE "{path.stem}" ({spec})')
        values = (tuple(None if x in ("", r"\N") else x for x in row) for row in reader)
        params = ",".join("?" * len(cols))
        return db.executemany(f'INSERT INTO "{path.stem}" VALUES ({params})', values).rowcount


def populate(db: sqlite3.Connection, directory: Path, *, offline=False):
    ensure_files(directory, offline=offline)
    with db:
        db.execute("CREATE TABLE sources (dataset TEXT PRIMARY KEY, url TEXT, sha256 TEXT, rows INTEGER)")
        for name, sha in FILES.items():
            n = _read_table(db, directory / (name + ".csv"))
            db.execute("INSERT INTO sources VALUES (?,?,?,?)", (name, BASE + name + ".csv", sha, n))
        db.executescript(Path(__file__).with_name("schema.sql").read_text(encoding="utf-8"))
        # No missing season and no event without result rows in this pinned snapshot.
        count, seasons, first, last = db.execute(
            "SELECT count(*), count(DISTINCT year), min(year), max(year) FROM races"
        ).fetchone()
        missing = db.execute("SELECT raceId FROM races EXCEPT SELECT raceId FROM results").fetchall()
        if (count, seasons, first, last) != (1172, 77, 1950, 2026) or missing:
            raise ValueError("Onvolledige kalender of ontbrekende uitslagen.")
        if db.execute("PRAGMA quick_check").fetchone()[0] != "ok":
            raise ValueError("SQLite-controle mislukt.")

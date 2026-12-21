"""Reproduce the 2023–25 OpenF1 tyre join using a pinned public CSV snapshot.

Upstream: https://openf1.org/docs/#stints and https://openf1.org/docs/#sessions
Mirror: https://github.com/woullufy/f1-weather-bi/tree/4fc9bbbbd87dbc6da9f9ba5405bee6ed5e824a43/data/raw/openf1
Only the two original files are cached. Raw data stays out of the repository.
"""

import csv
import hashlib
import io
import sqlite3
from collections import defaultdict
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import Request, urlopen

from .tyres import match_session, tyre_rows


REVISION = "4fc9bbbbd87dbc6da9f9ba5405bee6ed5e824a43"
BASE_URL = f"https://raw.githubusercontent.com/woullufy/f1-weather-bi/{REVISION}/data/raw/openf1"
SHA256 = {
    "sessions_2023_2025.csv": "86e4dc77ea8f8bfa3cc759e01399d4c185db8ebb5434384176a9405b2f307fd3",
    "stints_2023_2025.csv": "be3f98cbf4a215f4cf930380fd00b5524febc6f590ed0d4eaf6ffffdb4828e89",
}


def _read(cache_dir, name, offline):
    path = cache_dir / name
    cached = path.is_file()
    if cached:
        raw = path.read_bytes()
    elif offline:
        raise FileNotFoundError(f"OpenF1-bron ontbreekt in de lokale cache: {path}")
    else:
        request = Request(f"{BASE_URL}/{name}", headers={"User-Agent": "f1-goat/0.1"})
        with urlopen(request, timeout=30) as response:
            raw = response.read()
    if hashlib.sha256(raw.replace(b"\r\n", b"\n")).hexdigest() != SHA256[name]:
        raise ValueError(f"OpenF1-controle mislukt: {path} wijkt af van bronversie {REVISION}.")
    if not cached:
        cache_dir.mkdir(exist_ok=True, parents=True)
        tmp = NamedTemporaryFile(dir=cache_dir, delete=False)
        try:
            with tmp:
                tmp.write(raw)
            Path(tmp.name).replace(path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)
    return csv.DictReader(io.StringIO(raw.decode("utf-8-sig"), newline=""))


def _snapshot(cache_dir, offline):
    calendars = defaultdict(list)
    stints = defaultdict(list)
    for session in _read(cache_dir, "sessions_2023_2025.csv", offline):
        for field in ("year", "meeting_key", "session_key"):
            session[field] = int(session[field])
        session["is_cancelled"] = session["is_cancelled"].lower() != "false"
        calendars[session["year"]].append(session)
    for stint in _read(cache_dir, "stints_2023_2025.csv", offline):
        for field in ("meeting_key", "session_key", "driver_number", "stint_number",
                      "lap_start", "lap_end", "tyre_age_at_start"):
            value = stint[field]
            stint[field] = int(value.removesuffix(".0")) if value else None
        stints[stint["session_key"]].append(stint)
    return calendars, stints


def import_stints(db: sqlite3.Connection, cache_dir: Path, load_race, *, offline=False) -> dict[str, int]:
    """Replace the 2023–25 GP tyre rows atomically. load_race(db, year, round_no) returns lap data."""
    events = db.execute(
        'SELECT year, round FROM races WHERE year BETWEEN 2023 AND 2025 ORDER BY year, round'
    ).fetchall()
    counts = dict(races=0, tyre_laps=0, compounds=0, ages=0, ambiguous_laps=0)
    calendars, by_key = _snapshot(cache_dir, offline) if events else ({}, {})
    db.execute("SAVEPOINT tyre_snapshot")
    try:
        db.execute("""CREATE TABLE IF NOT EXISTS tyres (
            race_id TEXT NOT NULL, car_number INTEGER NOT NULL, lap INTEGER NOT NULL,
            session_key INTEGER NOT NULL, stint INTEGER NOT NULL, compound TEXT,
            age_at_lap_start INTEGER, PRIMARY KEY(race_id, car_number, lap))""")
        if events:
            db.execute("""CREATE TABLE IF NOT EXISTS sources (
                dataset TEXT PRIMARY KEY, url TEXT, sha256 TEXT, rows INTEGER)""")
            for name, items in (("sessions", calendars), ("stints", by_key)):
                filename = f"{name}_2023_2025.csv"
                db.execute(
                    """INSERT INTO sources (dataset, url, sha256, rows) VALUES (?, ?, ?, ?)
                       ON CONFLICT(dataset) DO UPDATE SET url=excluded.url,
                           sha256=excluded.sha256, rows=excluded.rows""",
                    (f"openf1_{name}", f"{BASE_URL}/{filename}", SHA256[filename],
                     sum(map(len, items.values()))),
                )
        for year, number in events:
            race_id = f"{year}-R{number:02d}"
            race = load_race(db, year, number)
            if race["id"] != race_id:
                raise ValueError(f"Onjuiste race voor {race_id}.")
            session = match_session(race, calendars[year])
            key = session["session_key"]
            stints = by_key.get(key)
            if not stints or any(s["meeting_key"] != session["meeting_key"] for s in stints):
                raise ValueError(f"Ontbrekende of onjuiste stints voor {race_id}.")
            ambiguous = set()
            rows = tyre_rows(dict(race, openf1_session_key=key), stints, ambiguous=ambiguous)
            db.execute("DELETE FROM tyres WHERE race_id = ?", (race_id,))
            db.executemany(
                """INSERT INTO tyres (race_id,car_number,lap,session_key,stint,compound,age_at_lap_start)
                   VALUES (?,?,?,?,?,?,?)""",
                ((race_id, car, lap, key, stint, tyre, age) for car, lap, stint, tyre, age in rows),
            )
            counts["races"] += 1
            counts["tyre_laps"] += len(rows)
            counts["compounds"] += sum(row[3] is not None for row in rows)
            counts["ages"] += sum(row[4] is not None for row in rows)
            counts["ambiguous_laps"] += len(ambiguous)
        db.execute("RELEASE tyre_snapshot")
        return counts
    except BaseException:
        db.execute("ROLLBACK TO tyre_snapshot")
        db.execute("RELEASE tyre_snapshot")
        raise

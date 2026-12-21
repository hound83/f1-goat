"""F1DB qualifying supplement for the race archive.

Attribution: F1DB contributors, https://github.com/f1db/f1db, CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/). The six source CSVs come from
the snapshot below. The combined table uses archive identifiers and M:SS.sss
times; the original tables retain their own identifiers and columns.
"""

import csv
import hashlib
import re
import sqlite3
import unicodedata
from collections import defaultdict
from pathlib import Path
from urllib.request import Request, urlopen

REVISION = "0142f7c76a5fb1936cd46695912819cc4428bf74"
BASE = f"https://raw.githubusercontent.com/maramkssm/F1-Race-Position-Prediction/{REVISION}/data/raw/"
FILES = {
    "f1db-constructors": "8d27a043e3cda2fa918e30fd15b68ae1922bce705c169e572a4d6e9e7c022ead",
    "f1db-drivers": "d72b9e429a2302225ec17e309e6c92100ebd86c8a2587fb654399538ca556d04",
    "f1db-races": "fac7b987b245d91e534e4660eaca141d980e37cc2daafd12c3d90cded9ee5080",
    "f1db-races-qualifying-results": "877173d4e21cd47a74db4a44a87af3e889abd6b1a037f9d3b60da4761fd38415",
    "f1db-races-race-results": "5fc2e0646b6650f08f913d1f511ab77818d32d1fd47d2fea176085435f353f96",
    "f1db-races-starting-grid-positions": "4f2918badb5431324ecbd1730170c1cf7afd18362d8a9bcc0642c3790ec5b139",
}


def download(directory: Path, *, offline=False) -> Path:
    directory.mkdir(parents=True, exist_ok=True)
    for name, digest in FILES.items():
        path = directory / (name + ".csv")
        if path.is_file() or offline:
            data = path.read_bytes()
        else:
            req = Request(BASE + path.name, headers={"User-Agent": "f1-goat/0.1"})
            with urlopen(req, timeout=90) as response:
                data = response.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Afwijkend F1DB-bronbestand: {path.name}")
        if not path.exists():
            path.write_bytes(data)
    return directory


def _load(db, path):
    table = path.stem.replace("-", "_")
    with path.open(encoding="utf-8-sig", newline="") as src:
        reader = csv.reader(src)
        columns = next(reader)
        if not all(re.fullmatch(r"[a-zA-Z_]\w*", c) for c in [table, *columns]):
            raise ValueError(f"Ongeldige kolomnaam in {path}")
        integer = {"raceId", "year", "round", "laps", "driverNumber", "positionDisplayOrder"}
        if table == "f1db_races":
            integer.add("id")
        fields = []
        for col in columns:
            kind = "INTEGER" if col in integer or col.endswith(("Millis", "PositionNumber", "positionNumber")) else "TEXT"
            fields.append(f'"{col}" {kind}')
        db.execute(f'CREATE TABLE "{table}" ({", ".join(fields)})')
        params = ",".join("?" * len(columns))
        rows = (tuple(value or None for value in row) for row in reader)
        n = db.executemany(f'INSERT INTO "{table}" VALUES ({params})', rows).rowcount
    db.execute("INSERT INTO sources VALUES (?,?,?,?)", (table, BASE + path.name, FILES[path.stem], n))


def _normalize(value):
    clean = unicodedata.normalize("NFKD", value.casefold())
    return "".join(c for c in clean if c.isalnum()).removesuffix("jr")


def _identities(rows):
    index = defaultdict(set)
    for key, dob, first, last in rows:
        if dob and last:
            index[dob, "surname", _normalize(last)].add(key)
            if first:
                index[dob, "full", _normalize(first + last)].add(key)
    return index


def _links(db):
    """Only unambiguous exact matches after normalizing names, with same DOB."""
    old = _identities(db.execute("SELECT driverId,dob,forename,surname FROM drivers"))
    new = _identities(db.execute("SELECT id,dateOfBirth,firstName,lastName FROM f1db_drivers"))
    forward, reverse = defaultdict(set), defaultdict(set)
    for identity in old.keys() & new.keys():
        if len(old[identity]) == len(new[identity]) == 1:
            driver, = old[identity]
            fid, = new[identity]
            forward[fid].add(driver)
            reverse[driver].add(fid)
    for fid, options in sorted(forward.items()):
        if len(options) == 1:
            driver, = options
            if len(reverse[driver]) == 1:
                yield fid, driver


def _clock(ms):
    if ms is None or ms <= 0:
        return None
    return f"{ms // 60000}:{ms // 1000 % 60:02}.{ms % 1000:03}"


def _combine(db):
    db.execute("CREATE TABLE f1db_driver_links (id TEXT PRIMARY KEY, driverId INTEGER UNIQUE)")
    db.executemany("INSERT INTO f1db_driver_links VALUES (?,?)", _links(db))
    db.execute("""CREATE TABLE qualifying_combined AS
        SELECT raceId,driverId,constructorId,number,position,q1,q2,q3,'archive' AS source
        FROM qualifying""")
    db.execute("CREATE UNIQUE INDEX qualifying_key ON qualifying_combined (raceId,driverId)")
    # The driver may have raced multiple cars. Require exactly one result for
    # this number and driver. Carry its archive constructor, never an inferred ID.
    rows = db.execute("""
        WITH candidates AS (
            SELECT r.raceId AS race, x.driverId AS driver, x.constructorId AS team,
                   x.number, q.positionNumber, COALESCE(q.q1Millis,q.timeMillis) AS first_ms,
                   q.q2Millis, q.q3Millis,
                   COUNT(*) OVER (PARTITION BY r.raceId, x.driverId) AS matches
            FROM f1db_races_qualifying_results q
            JOIN f1db_races f ON f.id=q.raceId AND f.year=q.year AND f.round=q.round
            JOIN races r ON r.year=f.year AND r.round=f.round AND r.date=f.date
            JOIN f1db_driver_links l ON l.id=q.driverId
            JOIN results x ON x.raceId=r.raceId AND x.driverId=l.driverId
                          AND x.number=q.driverNumber
            LEFT JOIN qualifying a ON a.raceId=r.raceId AND a.driverId=l.driverId
            WHERE x.constructorId IS NOT NULL AND (
                a.driverId IS NULL OR (
                    a.number=x.number AND a.constructorId=x.constructorId
                    AND a.position=q.positionNumber AND COALESCE(a.q1,a.q2,a.q3) IS NULL
                    AND COALESCE(q.q1Millis,q.timeMillis,q.q2Millis,q.q3Millis)>0
                )
            )
        )
        SELECT race,driver,team,number,positionNumber,first_ms,q2Millis,q3Millis
        FROM candidates WHERE matches=1
    """)
    values = ((*row[:5], *map(_clock, row[5:]), "F1DB") for row in rows)
    # Keep every existing time. Fill an entirely blank session only if its
    # position, number and team also agree with the matched result.
    written = db.executemany("""
        INSERT INTO qualifying_combined VALUES (?,?,?,?,?,?,?,?,?)
        ON CONFLICT(raceId,driverId) DO UPDATE SET
            q1=excluded.q1,q2=excluded.q2,q3=excluded.q3,source='F1DB'
    """, values).rowcount
    races, entries, timed = db.execute("""
        SELECT count(DISTINCT raceId), count(*),
               count(DISTINCT CASE WHEN coalesce(q1,q2,q3) IS NOT NULL THEN raceId END)
        FROM qualifying_combined
    """).fetchone()
    added = entries - db.execute("SELECT count(*) FROM qualifying").fetchone()[0]
    return dict(added=added, filled=written-added, races=races, entries=entries, races_with_times=timed)


def populate(db: sqlite3.Connection, directory: Path, *, offline=False) -> dict:
    """Add six versioned F1DB tables to a fresh archive and report coverage."""
    download(directory, offline=offline)
    db.execute("SAVEPOINT f1db_import")
    try:
        for name in FILES:
            _load(db, directory / (name + ".csv"))
        coverage = _combine(db)
    except Exception:
        db.execute("ROLLBACK TO f1db_import")
        raise
    finally:
        db.execute("RELEASE f1db_import")
    return coverage

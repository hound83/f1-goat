"""Build the database on a temporary path and only then promote it."""

import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from . import archive, network, results, stints, supplement
from .race import coverage, load_race
from .windows import scan


def _store(db, name, rows):
    """Store computed columns using SQLite native types. Lists are JSON."""
    if not rows:
        raise ValueError(f"Geen gegevens voor {name}.")
    keys = list(rows[0])
    types = {str: "TEXT", list: "TEXT", int: "INTEGER", float: "REAL"}
    spec = []
    for key in keys:
        example = next((r[key] for r in rows if r[key] is not None), "")
        spec.append(f'"{key}" {types[type(example)]}')
    db.execute(f'CREATE TABLE "{name}" ({", ".join(spec)})')
    values = (tuple(json.dumps(r[k]) if isinstance(r[k], list) else r[k] for k in keys)
              for r in rows)
    db.executemany(f'INSERT INTO "{name}" VALUES ({",".join("?" * len(keys))})', values)
    db.execute(f"CREATE INDEX {name}_driver ON {name}(driver_ref,year)")


def _models(db):
    result = results.estimate(db)
    quali = network.fit(db)
    _store(db, "finish_model", result.pop("rows"))
    _store(db, "qualifying_model", quali.pop("seasons"))
    peaks = []
    for year, number in db.execute("""
        SELECT year,round FROM races WHERE raceId IN (SELECT DISTINCT raceId FROM lap_times)
        ORDER BY year,round"""):
        peaks.extend(scan(load_race(db, year, number)))
    _store(db, "pace_windows", peaks)
    return dict(finish=result, qualifying=quali, windows=len(peaks))


def build(path: Path, cache: Path, *, offline=False, replace=False):
    if path.exists() and not replace:
        raise FileExistsError(f"{path} bestaat al. Kies een ander bestand of gebruik --replace.")
    path.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=path.parent) as tmp:
        target = Path(tmp) / "f1.sqlite"
        with closing(sqlite3.connect(target)) as db:
            archive.populate(db, cache / "archive", offline=offline)
            q = supplement.populate(db, cache / "f1db", offline=offline)
            tyres = stints.import_stints(db, cache / "openf1", load_race, offline=offline)
            with db:
                report = dict(coverage=coverage(db)[0], supplement=q, tyres=tyres, **_models(db))
                db.execute("CREATE TABLE model_info (name TEXT PRIMARY KEY, detail_json TEXT)")
                db.executemany("INSERT INTO model_info VALUES (?,?)",
                               ((key, json.dumps(value, ensure_ascii=False)) for key,value in report.items()))
                if db.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                    raise ValueError("Fout na het berekenen van de modellen.")
        os.replace(target, path)
    return report

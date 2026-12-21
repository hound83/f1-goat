"""Run with python -m f1goat --help."""

import argparse
import json
import sqlite3
from contextlib import closing
from pathlib import Path

from .build import build
from .pace import compare
from .race import coverage, load_race
from .teammates import teammates


def arguments():
    parser = argparse.ArgumentParser(description="F1 GOAT | historisch onderzoeksmodel")
    parser.add_argument("--db", type=Path, default=Path("data/f1.sqlite"))
    sub = parser.add_subparsers(dest="action", required=True)
    b = sub.add_parser("build", help="Download, controleer en bereken de volledige database")
    b.add_argument("--cache", type=Path, default=Path("data"))
    b.add_argument("--offline", action="store_true", help="Gebruik uitsluitend lokale bronbestanden")
    b.add_argument("--replace", action="store_true", help="Vervang pas na een geslaagde build")
    s = sub.add_parser("summary", help="Bekijk dekking, controles en modelinstellingen")
    s.add_argument("--annual", action="store_true", help="Toon de dekking per seizoen")
    for action in ("compare", "teammates"):
        cmd = sub.add_parser(action, help="Vergelijk racetempo" if action=="compare" else "Bekijk teamduels")
        cmd.add_argument("year", type=int)
        cmd.add_argument("round", type=int)
        cmd.add_argument("car", type=int, help="Startnummer")
        if action == "compare":
            cmd.add_argument("start", type=int)
            cmd.add_argument("end", type=int)
            cmd.add_argument("--rival", type=int, help="Startnummer van de vaste referentie")
            cmd.add_argument("--include-pits", action="store_true")
            cmd.add_argument("--include-flags", action="store_true")
            cmd.add_argument("--max-age-gap", type=int, help="Zelfde compound en maximaal dit verschil in ronden")
            cmd.add_argument("--details", action="store_true")
    p = sub.add_parser("driver", help="Kwalificatie, auto en opvallende reeksen in één seizoen")
    p.add_argument("driver_ref", help="De unieke driverRef uit drivers, zoals senna")
    p.add_argument("year", type=int)
    p = sub.add_parser("report", help="Maak een zelfstandig HTML-rapport")
    p.add_argument("path", type=Path)
    p = sub.add_parser("index", help="Bereken de GOAT-index en optioneel het interactieve rapport")
    p.add_argument("--html", type=Path)
    p.add_argument("--csv", type=Path)
    p.add_argument("--top", type=int, default=20)
    return parser


def _driver(db, ref, year):
    def rows(sql):
        cur = db.execute(sql, (ref, year))
        return [dict(zip([c[0] for c in cur.description], row)) for row in cur]
    starts = rows("""SELECT r.round,r.name,e.number,e.grid,e.positionText,s.status,e.laps
                     FROM results e JOIN drivers d USING(driverId) JOIN races r USING(raceId)
                     LEFT JOIN status s USING(statusId) WHERE d.driverRef=? AND year=?
                     ORDER BY r.round""")
    if not starts:
        raise ValueError(f"Geen deelname voor {ref} in {year}")
    return dict(driver_ref=ref, year=year, entries=starts,
                qualifying=rows("SELECT * FROM qualifying_model WHERE driver_ref=? AND year=?"),
                finish=rows("SELECT * FROM finish_model WHERE driver_ref=? AND year=? ORDER BY round"),
                pace=rows("""SELECT * FROM pace_windows WHERE driver_ref=? AND year=?
                             ORDER BY round, length, kind"""))


def execute(args):
    if args.action == "build":
        return build(args.db, args.cache, offline=args.offline, replace=args.replace)
    if not args.db.is_file():
        raise FileNotFoundError(f"{args.db} ontbreekt. Gebruik eerst python -m f1goat build.")
    with closing(sqlite3.connect(args.db.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        if args.action == "index":
            from . import index, index_report
            for path, ext in [(args.html,".html"),(args.csv,".csv")]:
                if path and (path.suffix.lower()!=ext or path.exists()):
                    raise ValueError(f"Kies een nieuw {ext}-bestand.")
            if args.top < 1:
                raise ValueError("Kies ten minste één plek.")
            data = index.compute(db)
            if args.html:
                index_report.export(db, data, args.html)
            if args.csv:
                args.csv.parent.mkdir(parents=True, exist_ok=True)
                index_report.csv_export(data, args.csv)
            ranking = index.rank(data["drivers"], index.WEIGHTS["basis"])
            names = {r["ref"]:r["name"] for r in data["drivers"]}
            return dict(version=data["version"], ranked=len(ranking),
                        top=[(i,names[ref],round(value,2)) for i,(ref,value)
                             in enumerate(ranking[:args.top],1)])
        if args.action == "summary":
            if args.annual:
                return coverage(db, annual=True)
            return {k: json.loads(v) for k,v in db.execute("SELECT * FROM model_info")}
        if args.action == "report":
            from .report import export
            if args.path.suffix.lower() != ".html" or args.path.exists():
                raise ValueError("Kies een nieuw .html-bestand.")
            export(db, args.path)
            return {"report": str(args.path)}
        if args.action == "driver":
            return _driver(db, args.driver_ref, args.year)
        race = load_race(db, args.year, args.round)
        if args.action == "teammates":
            return teammates(race, args.car)
        result = compare(race, args.car, args.start, args.end, args.rival,
                         exclude_pits=not args.include_pits, exclude_flags=not args.include_flags,
                         max_age_gap=args.max_age_gap)
        if not args.details:
            del result["laps"]
        return result


def main():
    parser = arguments()
    try:
        print(json.dumps(execute(parser.parse_args()), ensure_ascii=False, indent=2))
    except (ValueError, OSError, sqlite3.Error) as exc:
        parser.exit(1, f"Fout: {exc}\n")


if __name__ == "__main__":
    main()

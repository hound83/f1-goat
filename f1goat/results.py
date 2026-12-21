"""Exploratory GP finish comparisons, conditional on surviving to the finish."""

import sqlite3
from collections import Counter, defaultdict
from itertools import combinations, groupby
from statistics import fmean

from .network import _components, _solve


# Classic Ergast status.csv: "Finished" and "+N Lap(s)". Some retirements
# receive a numeric classified position, some even a numeric positionText.
_FINISHED = {1, *range(11, 20), 45, 50, 53, 55, 58, 88, *range(111, 121),
             *range(122, 126), 127, 128, 133, 134}
_FOLDS = 5
_DRIVER_PENALTY = 5.0
_FORM_PENALTY = 12.0
_CAR_PENALTY = 3.0


def _eligible(db):
    cursor = db.execute("""
        SELECT e.raceId AS race_id, r.year, r.round, r.name AS race,
               e.driverId AS driver_id, d.driverRef AS driver_ref,
               d.forename || ' ' || d.surname AS driver,
               e.constructorId AS constructor_id, c.name AS constructor,
               e.number, e.grid, e.position, e.positionText, e.statusId
        FROM results e LEFT JOIN races r USING (raceId)
        LEFT JOIN drivers d USING (driverId) LEFT JOIN constructors c USING (constructorId)
        ORDER BY r.year, r.round, e.raceId, e.position, e.resultId
    """)
    columns = [c[0] for c in cursor.description]
    all_rows = (dict(zip(columns, values)) for values in cursor)
    rows, skipped = [], Counter()
    races = 0
    for race_id, group in groupby(all_rows, key=lambda x: x["race_id"]):
        races += 1
        entries = list(group)
        # Check for shared drives before dropping non-finishers.
        cars = Counter(x["number"] for x in entries)
        drivers = Counter(x["driver_id"] for x in entries)
        positions = Counter(x["position"] for x in entries)
        finishers = []
        for row in entries:
            pos = row["position"]
            if race_id is None or any(row[k] is None for k in (
                "number", "driver_id", "driver_ref", "constructor_id", "constructor", "year", "round"
            )):
                skipped["missing_identity"] += 1
            elif cars[row["number"]] > 1 or drivers[row["driver_id"]] > 1:
                skipped["shared_or_duplicate"] += 1
            elif (not isinstance(pos, int) or pos < 1 or str(pos) != str(row["positionText"])
                  or row["statusId"] not in _FINISHED):
                skipped["no_confirmed_finish"] += 1
            elif positions[pos] > 1:
                skipped["duplicate_position"] += 1
            else:
                finishers.append(row)
        n = len(finishers)
        if n < 2:
            skipped["insufficient_field"] += n
            continue
        for index, row in enumerate(finishers):
            # Use the rank within retained finishers, preserving original position.
            row.update(field_size=n, finish_pct=100 * (n - 1 - index) / (n - 1),
                       fold=(row["round"] - 1) % _FOLDS)
            rows.append(row)
    return rows, races, dict(skipped)


def _driver_key(row):
    return row["year"], row["driver_ref"]


def _car_key(row):
    return row["year"], row["constructor_id"]


def _comparisons(rows):
    groups = defaultdict(list)
    for row in rows:
        groups[row["race_id"], row["constructor_id"]].append(row)
    pairs = []
    for teammates in groups.values():
        peers = len(teammates) - 1
        total = sum(row["finish_pct"] for row in teammates)
        for row in teammates:
            row["teammate_count"] = peers
            row["teammate_gap_pp"] = (
                row["finish_pct"] - (total - row["finish_pct"]) / peers if peers else None
            )
        # Each driver contributes a total weight of one per GP even in large
        # constructor groups. A solo finisher still informs the car estimate.
        for a, b in combinations(teammates, 2):
            gap = a["finish_pct"] - b["finish_pct"]
            pairs.append((a["fold"], (_driver_key(a), _driver_key(b), gap, 1 / peers)))
    return pairs


def _fit_fold(rows, pairs, fold):
    train = [pair for held, pair in pairs if held != fold]
    effects = _solve(train, _DRIVER_PENALTY, _FORM_PENALTY)
    neighbours = defaultdict(set)
    for (_, a), (_, b), _, _ in train:
        neighbours[a].add(b)
        neighbours[b].add(a)
    components = _components(neighbours)

    def effect(row):
        return effects.get(row["driver_ref"], 0.0) + effects.get(_driver_key(row), 0.0)

    driver_n, form_n, car_n, car_total = Counter(), Counter(), Counter(), Counter()
    for row in rows:
        if row["fold"] == fold:
            continue
        if row["teammate_count"]:
            driver_n[row["driver_ref"]] += 1
            form_n[_driver_key(row)] += 1
        key = _car_key(row)
        car_n[key] += 1
        car_total[key] += row["finish_pct"] - effect(row) - 50

    for row in rows:
        if row["fold"] != fold:
            continue
        ref, key = row["driver_ref"], _car_key(row)
        n, m = car_n[key], driver_n[ref]
        car = 50 + car_total[key] / (n + _CAR_PENALTY) if n else None
        driver = effect(row) if m else None
        expected = car + driver if n and m else None
        component, size = components.get(ref, (None, 0))
        row.update(car_n=n, driver_n=m, form_n=form_n[_driver_key(row)],
                   component=component, component_size=size, network_teammates=len(neighbours[ref]),
                   car_pct=car, driver_effect_pp=driver, expected_pct=expected,
                   vs_car_pp=row["finish_pct"] - car if n else None,
                   surprise_pp=row["finish_pct"] - expected if n and m else None)
    # Include constructors with no finisher in the evaluation fold. Their
    # training evidence still determines which cars belong to the top three.
    return {key: 50 + car_total[key] / (n + _CAR_PENALTY) for key,n in car_n.items()}


def estimate(db: sqlite3.Connection) -> dict:
    """Cross-fit complete races. Estimates use other seasons, including later ones.

    The car baseline is a regularized constructor-season mean after subtracting
    teammate-network driver effects. Driver effects compare finishes, not pace.
    """
    rows, races, skipped = _eligible(db)
    pairs = _comparisons(rows)
    for fold in sorted({row["fold"] for row in rows}):
        _fit_fold(rows, pairs, fold)
    checked = [x for x in rows if x["surprise_pp"] is not None]

    def mae(key):
        return fmean(abs(x["finish_pct"] - (x[key] if key else 50)) for x in checked) if checked else None

    return dict(
        rows=rows,
        coverage=dict(entries=len(rows) + sum(skipped.values()), eligible=len(rows),
                      races=races, races_used=len({x["race_id"] for x in rows}),
                      drivers_used=len({x["driver_ref"] for x in rows}),
                      years_used=len({x["year"] for x in rows}),
                      first_year=rows[0]["year"] if rows else None,
                      last_year=rows[-1]["year"] if rows else None, skipped=skipped,
                      pairs=len(pairs), with_car=sum(x["car_n"] > 0 for x in rows),
                      with_driver_and_car=len(checked)),
        diagnostics=dict(folds=_FOLDS, driver_penalty=_DRIVER_PENALTY, form_penalty=_FORM_PENALTY,
                         car_penalty=_CAR_PENALTY, evaluated=len(checked),
                         neutral_mae_pp=mae(None), car_mae_pp=mae("car_pct"),
                         expected_mae_pp=mae("expected_pct")),
        caveats=[
            "Alleen bevestigde finishers. Uitval en de daardoor ontstane selectie blijven buiten beeld.",
            "Dezelfde constructeur betekent niet altijd dezelfde auto. Teamgenoten, strategie, "
            "startplaats, incidenten en omstandigheden beïnvloeden de uitslag.",
            "Vijf groepen op basis van het GP-nummer. De schatting gebruikt ook latere jaren. "
            "Effecten zijn beperkt vergelijkbaar tussen losse netwerken en tijdperken.",
            "Het model is lineair. Schattingen kunnen buiten 0–100 vallen. De gewichten zijn "
            "verkennend. De drie gemiddelde absolute fouten gebruiken dezelfde finishers.",
        ],
    )

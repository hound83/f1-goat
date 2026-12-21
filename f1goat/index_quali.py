"""Seasonal qualifying signal for the all-time index, in local teammate-gap units."""

import sqlite3
from collections import defaultdict
from itertools import combinations, groupby
from statistics import median

from .network import _ms, _solve


def _pairs(db):
    has_engines = db.execute("""
        SELECT count(*) FROM sqlite_schema WHERE type IN ('table','view')
        AND name IN ('f1db_driver_links','f1db_races_qualifying_results')
    """).fetchone()[0] == 2
    engine, joins = "NULL", ""
    if has_engines:
        engine = "e.engineManufacturerId"
        joins = """
            LEFT JOIN f1db_driver_links l ON l.driverId=q.driverId
            LEFT JOIN f1db_races_qualifying_results e
              ON e.driverId=l.id AND e.year=r.year AND e.round=r.round
              AND e.driverNumber=q.number
        """
    rows = db.execute(f"""
        SELECT r.year, r.raceId, q.constructorId, {engine}, d.driverRef, q.q1, q.q2, q.q3
        FROM qualifying_combined q JOIN races r USING(raceId) JOIN drivers d USING(driverId)
        {joins}
        WHERE r.name <> 'Indianapolis 500' AND q.constructorId IS NOT NULL
        ORDER BY r.year, r.raceId, q.constructorId, d.driverRef
    """)
    for (year, race), group in groupby(rows, key=lambda row: row[:2]):
        entries = [(team, engine, ref, tuple(map(_ms, times)))
                   for _, _, team, engine, ref, *times in group]
        engines = defaultdict(set)
        for team, engine, _, _ in entries:
            if engine:
                engines[team].add(engine)
        # A few clocks record many minutes on a short circuit. Check against
        # the same GP and session, allowing long laps on historic circuits.
        centers = []
        for i in range(3):
            valid = [t[i] for _, _, _, t in entries if t[i]]
            centers.append(median(valid) if valid else 0)
        teams = defaultdict(list)
        for team, engine, ref, times in entries:
            clean = [t if t and center / 1.5 <= t <= center * 1.5 else None
                     for t, center in zip(times, centers)]
            if any(clean):
                # Split only on documented engine differences. In a homogeneous
                # team, a missing car-number link need not discard the whole GP.
                key = (team, engine if len(engines[team]) > 1 else None)
                teams[key].append(((year, ref), clean))
        for peers in teams.values():
            # Each fully paired driver contributes one unit of evidence per GP,
            # even for historical constructors with several private entrants.
            for (a, times_a), (b, times_b) in combinations(peers, 2):
                if a == b:
                    continue
                for x, y in reversed(list(zip(times_a, times_b))):
                    if x and y:
                        yield race, a, b, 200 * (y - x) / (x + y), 1 / (len(peers) - 1)
                        break


def _scale(weighted_gaps):
    """Weighted median absolute gap with a 0.1 percentage-point floor for ties."""
    data = sorted(weighted_gaps)
    remaining = sum(weight for _, weight in data) * 0.5
    for value, weight in data:
        remaining -= weight
        if remaining <= 1e-10:
            return max(value, 0.1)
    raise ValueError("Geen kwalificatieduels.")


def qualify(db: sqlite3.Connection) -> dict:
    """Estimate driver plus season effects. Era centering happens in the index.

    The value is dimensionless. The reported gap is a weighted mean of the
    signed symmetric percentages before scaling and clipping. Positive is faster.
    """
    pairs = list(_pairs(db))
    yearly = defaultdict(list)
    for _, (year, _), _, gap, weight in pairs:
        yearly[year].append((abs(gap), weight))
    scales = {y: _scale(item for i in range(y-3, y+4) for item in yearly.get(i, ()))
              for y in yearly}
    evidence = defaultdict(list)
    training = []
    for race, a, b, gap, weight in pairs:
        scaled = max(-3.5, min(3.5, gap / scales[a[0]]))
        training.append((a, b, scaled, weight))
        evidence[a].append((race, b[1], gap, weight))
        evidence[b].append((race, a[1], -gap, weight))
    effects = _solve(training, base_penalty=1.0, season_penalty=8.0)
    return {
        key: dict(
            value=effects[key[1]] + effects[key],
            n=len({race for race, *_ in rows}),
            opponents=sorted({peer for _, peer, _, _ in rows}),
            gap=sum(g * w for _, _, g, w in rows) / sum(w for _, _, _, w in rows),
        )
        for key, rows in evidence.items()
    }

"""Exploratory qualifying model. A positive gap means the first driver is faster."""

import re
import sqlite3
from collections import Counter, defaultdict
from statistics import mean


def _ms(value):
    match = re.fullmatch(r"(\d+):([0-5]\d)\.(\d{3})", value or "")
    if match:
        minutes, seconds, millis = map(int, match.groups())
        return (minutes * 60 + seconds) * 1000 + millis or None


def _solve(pairs, base_penalty, season_penalty):
    """Minimise sum(weight * (base_i + season_iy - base_j - season_jy - gap)^2)
    plus separate ridge penalties on driver and driver-year effects.
    """
    matrix, rhs = defaultdict(Counter), Counter()
    for a, b, gap, weight in pairs:
        # A driver is keyed by reference, a season by (year, reference).
        row = {a[1]: 1, a: 1, b[1]: -1, b: -1}
        for i, sign in row.items():
            rhs[i] += weight * sign * gap
            for j, other in row.items():
                matrix[i][j] += weight * sign * other
    for i, row in matrix.items():
        row[i] += base_penalty if isinstance(i, str) else season_penalty
    # Conjugate gradients with a diagonal preconditioner on the normal equations.
    x = dict.fromkeys(matrix, 0.0)
    residual = rhs.copy()
    direction = x.copy()
    previous = 1.0
    for _ in range(1000):
        z = {i: residual[i] / row[i] for i, row in matrix.items()}
        norm = sum(residual[i] * z[i] for i in matrix)
        if norm < 1e-20:
            return x
        beta = norm / previous
        direction = {i: z[i] + beta * direction[i] for i in matrix}
        product = {i: sum(v * direction[j] for j, v in row.items())
                   for i, row in matrix.items()}
        step = norm / sum(direction[i] * product[i] for i in matrix)
        for i in matrix:
            x[i] += step * direction[i]
            residual[i] -= step * product[i]
        previous = norm
    raise ArithmeticError("Het kwalificatiemodel convergeert niet.")


def _components(neighbours):
    components = {}
    for root in sorted(neighbours):
        if root in components:
            continue
        todo, seen = {root}, set()
        while todo:
            driver = todo.pop()
            seen.add(driver)
            todo.update(neighbours[driver] - seen)
        components.update(dict.fromkeys(seen, (root, len(seen))))
    return components


def fit(db: sqlite3.Connection) -> dict:
    """Fit the entire archive before selecting any driver, season or team.

    Compare exactly two teammates per constructor and race. Use the last
    common timed stage. Discard outliers without reverting to an earlier stage.
    """
    base_penalty, season_penalty, limit = 1.0, 8.0, 3.0
    groups, names, entries = defaultdict(list), {}, Counter()
    combined = db.execute("SELECT 1 FROM sqlite_schema WHERE name='qualifying_combined' "
                          "AND type IN ('table','view')").fetchone()
    source = "qualifying_combined" if combined else "qualifying"
    for year, race, team, ref, first, last, *times in db.execute(f"""
        SELECT r.year, q.raceId, q.constructorId, d.driverRef, d.forename, d.surname,
               q.q1, q.q2, q.q3 FROM {source} q JOIN races r USING (raceId)
        JOIN drivers d USING (driverId) ORDER BY r.year, r.round, q.raceId, q.constructorId, d.driverRef
    """):
        names[ref] = f"{first} {last}"
        entries[year, ref] += 1
        groups[race, team].append(((year, ref), list(map(_ms, times))))

    pairs, evidence, neighbours = [], defaultdict(list), defaultdict(set)
    used_races = set()
    unmatched = missing = anomalies = 0
    for (race, team), group in groups.items():
        if (team is None or len(group) != 2 or group[0][0] == group[1][0]):
            unmatched += len(group)
            continue
        (a, times_a), (b, times_b) = group
        shared = [(x, y) for x, y in zip(times_a, times_b) if x and y]
        if not shared:
            missing += 1
            continue
        x, y = shared[-1]
        gap = 200 * (y - x) / (x + y)
        if abs(gap) > limit:
            anomalies += 1
            continue
        pairs.append((a, b, gap, 1.0))
        used_races.add(race)
        for key, peer, value in [(a, b, gap), (b, a, -gap)]:
            evidence[key].append((peer, value))
            neighbours[key[1]].add(peer[1])

    components = _components(neighbours)
    effects = _solve(pairs, base_penalty, season_penalty)
    stronger = _solve(pairs, 2 * base_penalty, 2 * season_penalty)
    seasons = []
    for key in sorted(entries):
        year, ref = key
        rows = evidence[key]
        component, size = components.get(ref, (None, 0))
        score = effects[ref] + effects[key] if rows else None
        seasons.append(dict(
            year=year, driver_ref=ref, name=names[ref], entries=entries[key],
            comparisons=len(rows), teammates=sorted({peer[1] for peer, _ in rows}),
            component=component, component_size=size,
            observed_pct=mean(v for _, v in rows) if rows else None,
            opponent_pct=mean(effects[p[1]] + effects[p] for p, _ in rows) if rows else None,
            baseline_pct=effects.get(ref) if rows else None, season_delta_pct=effects.get(key),
            score_pct=score,
            sensitivity_pct=abs(stronger[ref] + stronger[key] - score) if rows else None,
        ))
    years = {year for year, _ in entries}
    return dict(
        settings=dict(base_penalty=base_penalty, season_penalty=season_penalty,
                      max_abs_gap_pct=limit),
        coverage=dict(source=source, first_year=min(years, default=None), last_year=max(years, default=None),
                      races=len({race for race, _ in groups}), entries=sum(entries.values()),
                      drivers=len(names), races_used=len(used_races), drivers_used=len(neighbours),
                      comparisons=len(pairs), unmatched_entries=unmatched, no_shared_time=missing,
                      anomalies=anomalies, components=len(set(components.values()))),
        seasons=seasons,
        caveats=[
            "Alleen kwalificatie. Vergelijk binnen hetzelfde seizoen en hetzelfde netwerk. "
            "De nul is een modelkeuze per netwerk.",
            "Een klein aantal duels, weinig teamwissels en ontbrekende sessies maken "
            "het onderscheid tussen coureurs onzeker. Weer, banden en brandstof zijn onbekend.",
            "Bij historische inzendingen garandeert dezelfde constructeur geen gelijke auto. "
            "Kwalificatieformats en de betekenis van een sessietijd veranderen door de jaren.",
            "De schatting gebruikt ook latere seizoenen. Gevoeligheid toont het verschil bij "
            "dubbele regularisatie en is geen betrouwbaarheidsinterval.",
        ],
    )

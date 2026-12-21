"""Read the same race structure for a manual check and for a full-archive run."""

from collections import Counter, defaultdict

from .network import _ms


def load_race(db, year, round_no):
    record = db.execute("""
        SELECT raceId, c.name, r.date, r.name FROM races r JOIN circuits c USING(circuitId)
        WHERE year=? AND round=?""", (year, round_no)).fetchone()
    if not record:
        raise ValueError(f"Geen race in {year} met nummer {round_no}.")
    key, track, date, gp = record
    race_id = f"{year}-R{round_no:02d}"
    combined = db.execute("SELECT 1 FROM sqlite_schema WHERE name='qualifying_combined'").fetchone()
    q = "qualifying_combined" if combined else "qualifying"
    rows = db.execute(f"""
        SELECT r.driverId,r.number,d.driverRef,d.forename,d.surname,c.name,r.grid,
               r.position,r.positionText,q.position,q.q1,q.q2,q.q3
        FROM results r JOIN drivers d USING(driverId) JOIN constructors c USING(constructorId)
        LEFT JOIN {q} q ON q.raceId=r.raceId AND q.driverId=r.driverId
           AND q.constructorId=r.constructorId
        WHERE r.raceId=? ORDER BY r.resultId""", (key,)).fetchall()
    numbers = Counter(row[1] for row in rows)
    drivers = Counter(row[0] for row in rows)
    stops, laps, flags = defaultdict(set), defaultdict(list), defaultdict(list)
    for driver, lap in db.execute("SELECT driverId,lap FROM pit_stops WHERE raceId=?", (key,)):
        stops[driver].add(lap)
    for driver, lap, ms, pos in db.execute(
        "SELECT driverId,lap,time_ms,position FROM timing WHERE raceId=? ORDER BY lap", (key,)
    ):
        pits = stops.get(driver, ())
        laps[driver].append([lap, ms, pos, int(lap in pits) if stops else None,
                            int(lap-1 in pits) if stops else None])
    last = max((x[-1][0] for x in laps.values()), default=0)
    for kind, a, b in db.execute(
        "SELECT kind,start_lap,end_lap FROM events WHERE raceId=?", (key,)
    ):
        if a is not None:
            for lap in range(int(a), min(last, int(b) if b is not None else last) + 1):
                flags[lap].append(kind)
    tyres = {(car, lap): (compound, age) for car, lap, compound, age in db.execute(
        "SELECT car_number,lap,compound,age_at_lap_start FROM tyres WHERE race_id=?", (race_id,))}
    entries = []
    for driver, number, ref, first, last_name, team, grid, finish, status, pos, *times in rows:
        # Keep shared drives in the raw tables. A car number would not identify one driver.
        if number is None or numbers[number] != 1 or drivers[driver] != 1:
            continue
        entries.append(dict(
            car_number=number, name=f"{first} {last_name}", driver_id=ref, team=team,
            grid_order=grid or None, finish_position=finish if str(status).isdigit() else None,
            qualifying_position=pos, qualifying_ms=[_ms(x) for x in (times if year >= 2006 else times[:1])],
            laps=laps[driver],
        ))
    return dict(id=race_id, season=year, round=round_no, date=date, track=track, name=gp,
                drivers=entries, flags=flags, tyres=tyres, omitted=len(rows)-len(entries))


def coverage(db, annual=False):
    key = "year," if annual else ""
    grouping = "GROUP BY year ORDER BY year" if annual else ""
    cur = db.execute(f"""
        SELECT {key} min(year) AS first_year,max(year) AS last_year,count(*) AS races,
               sum(entries) AS entries, sum(qualifying_times>0) AS races_with_qualifying,
               sum(timed_laps>0) AS races_with_laps, sum(timed_laps) AS timed_laps,
               sum(stops>0) AS races_with_stops,sum(tyre_laps>0) AS races_with_tyres,
               sum(tyre_laps) AS laps_with_compound
        FROM coverage {grouping}""")
    return [dict(zip([c[0] for c in cur.description], row)) for row in cur]

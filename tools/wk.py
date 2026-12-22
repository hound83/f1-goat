"""Build the championship panel. Uses Python 3.11+ and the pinned public snapshot."""
import argparse
import csv
import hashlib
import io
import json
from collections import Counter, defaultdict
from pathlib import Path
from urllib.request import urlopen

REVISION = "e3dc87c4862e1cfeb2fbfec758233484defd3bc3"
SOURCE = f"https://raw.githubusercontent.com/TracingInsights/RaceData/{REVISION}/data/"
FILES = {
    "driver_standings": "732df83e5929f331cb3e4bc9a2e876e0d4044db36ad5e9af6d5d33adfee5f6b7",
    "drivers": "1f1c8709eda564b27fd7ab916b47aec121df1c3ffc191ad8721257e492c0c673",
    "races": "d1f845dc6ba0989968f556255913ece31f8a01651c8eaad0c47a3f5de6f1b900",
    "results": "f9ec3265041577b61a948cc4e8c065ade9d95bfb4c94096b4ed784cccd211f14",
    "sprint_results": "c40c55e83fcd41550120be7df56495dea024a4d279f2b126d599f78bb9fec451",
}


def read_csv(name, folder):
    if folder:
        raw = (folder / f"{name}.csv").read_bytes()
    else:
        with urlopen(SOURCE + f"{name}.csv", timeout=90) as stream:
            raw = stream.read()
    raw = raw.replace(b"\r\n", b"\n").strip()
    if hashlib.sha256(raw).hexdigest() != FILES[name]:
        raise ValueError(f"{name}.csv does not match the pinned snapshot")
    return csv.DictReader(io.StringIO(raw.decode("utf-8")))


def counted(y, pts):
    # Until 1991 only some results counted. Sometimes there were two blocks.
    best = lambda values, n: sum(sorted(values, reverse=True)[:n])
    if y <= 1966:
        return best(pts, [4,4,4,4,5,5,5,5,6,5,6,5,5,6,6,6,5][y-1950])
    if y <= 1980:
        k, a, b = [(6,5,4), (6,5,5), (6,5,4), (7,6,5), (6,5,4), (6,5,5), (8,7,6),
                   (8,7,6), (7,6,6), (8,7,7), (9,8,7), (8,7,7), (7,4,4), (7,5,5)][y-1967]
        return best(pts[:k], a) + best(pts[k:], b)
    if y <= 1990:
        return best(pts, 10 if y == 1981 else 11)
    return sum(pts)


def points(y, rid, sprint):
    if sprint:
        return (3, 2, 1) if y == 2021 else (8, 7, 6, 5, 4, 3, 2, 1)
    if y < 1960:
        return (8, 6, 4, 3, 2)
    if y < 2003:
        scale = (8 if y == 1960 else 9 if y < 1991 else 10, 6, 4, 3, 2, 1)
    elif y < 2010:
        scale = (10, 8, 6, 5, 4, 3, 2, 1)
    else:
        scale = (25, 18, 15, 12, 10, 8, 6, 4, 2, 1)
    factor = .5 if rid in (579, 587, 441, 320, 2, 1063) else 2 if rid == 918 else 1
    return tuple(p * factor for p in scale)


def number(n):
    n = round(n, 3)
    return int(n) if int(n) == n else n


def classify(y, ids, results, table):
    """Simulate removing one named driver over the whole WC, without replacing them."""
    standings = {int(r["driverId"]): r for r in table}
    real = {d: float(row["points"]) for d, row in standings.items()}
    ranked = [d for d, row in standings.items() if row["positionText"] != "D"]
    totals = defaultdict(lambda: [0.] * len(ids))
    teams, together = defaultdict(Counter), defaultdict(Counter)
    changes, inherited = defaultdict(lambda: defaultdict(Counter)), Counter()
    potential = []
    for i, rid in enumerate(ids):
        possible = 0
        for sprint in (False, True):
            rows = results[rid, sprint]
            if not rows:
                continue
            scale = points(y, rid, sprint)
            fast_bonus = not sprint and 2019 <= y <= 2024 and rid != 1063
            possible += scale[0] + int(fast_bonus or (y < 1960 and not sprint))
            drivers_by_team = defaultdict(set)
            order, fast = {}, {}
            duplicate = False
            for row in rows:
                d = int(row["driverId"])
                # Monaco 1956. Fangio got a share of the runner-up's points
                # and the fastest lap. He could not also score for fourth.
                if not (rid == 785 and d == 579 and row["position"] == "4"):
                    totals[d][i] += float(row["points"])
                if not sprint:
                    t = int(row["constructorId"])
                    teams[d][t] += 1
                    drivers_by_team[t].add(d)
                if fast_bonus and row["rank"] in ("1", "2"):
                    fast[int(row["rank"])] = d
                if row["position"].isdigit():
                    pos = int(row["position"])
                    if d in order or pos in order.values():
                        duplicate = True
                    order[d] = pos
            for t, group in drivers_by_team.items():
                for d in group:
                    together[d, t].update(group - {d})
            # Never remove a shared car on behalf of only one of its drivers.
            if duplicate:
                continue
            for removed, old in order.items():
                if old > len(scale):
                    continue
                for d, pos in order.items():
                    if pos <= old or pos > len(scale)+1:
                        continue
                    delta = scale[pos-2] - (scale[pos-1] if pos <= len(scale) else 0)
                    changes[removed][d][i] += delta
                    if pos == 2 and not sprint:
                        inherited[removed, d] += 1
                if fast_bonus and fast:
                    fastest = fast.get(2) if removed == fast.get(1) else fast.get(1)
                    if fastest in order and order[fastest] - (order[fastest] > old) <= 10:
                        if removed == fast.get(1) or order[fastest] == 11:
                            changes[removed][fastest][i] += 1
        potential.append(possible)
    primary = {d: c.most_common(1)[0][0] for d, c in teams.items()}
    gains = {}
    for d in standings:
        initial = counted(y, totals[d])
        if abs(initial-real[d]) > 0.015:
            raise ValueError(f"{y} driver {d} expected {real[d]}, got {initial}")
        for out in changes:
            if d in changes[out]:
                adj = [a + changes[out][d][i] for i, a in enumerate(totals[d])]
                gains[out, d] = number(counted(y, adj) - initial)
    def trial(d, out, rival):
        gain = gains.get((out,d), 0)
        extra = gains.get((out,rival), 0)
        scores = [real[a] + gains.get((out,a), 0) for a in ranked if a not in (d,out)]
        standing = None
        if d in ranked:
            tie = any(abs(pts - real[d] - gain) < .001 for pts in scores)
            standing = (1 + sum(pts > real[d] + gain + .001 for pts in scores)) * (-1 if tie else 1)
        return [gain, extra, inherited[out,d], standing]
    lines = []
    for d in sorted(standings):
        row = standings[d]
        team = primary.get(d)
        line = [d, number(real[d]), int(row["position"]) if d in ranked else 0, int(row["wins"])]
        rival = min((n for n in ranked if n != d and primary.get(n) != team),
                    key=lambda n: int(standings[n]["position"]), default=None)
        mates = together[d, team]
        possible = [m for m in mates if m in standings and m != rival]
        if possible and rival and team:
            mate = min(possible, key=lambda a: (-mates[a], -real[a], a))
            line.extend([mate, mates[mate], rival, *trial(d, mate, rival), *trial(mate, d, rival)])
        lines.append(line)
    return [number(counted(y, potential)), lines]


def build(folder):
    refs = {int(r["driverId"]): r["driverRef"] for r in read_csv("drivers", folder)}
    years = defaultdict(list)
    for race in read_csv("races", folder):
        years[int(race["year"])].append((int(race["round"]), int(race["raceId"])))
    results = defaultdict(list)
    for sprint in (False, True):
        for row in read_csv("sprint_results" if sprint else "results", folder):
            results[int(row["raceId"]), sprint].append(row)
    standings = defaultdict(list)
    for row in read_csv("driver_standings", folder):
        standings[int(row["raceId"])].append(row)
    output = {}
    for year in sorted(years):
        ids = [rid for _,rid in sorted(years[year])]
        output[year] = classify(year, ids, results, standings[ids[-1]])
    return [refs.get(i) for i in range(max(refs)+1)], output


def verify(refs, data):
    assert set(data) == set(range(1950, 2027))
    for maximum, entries in data.values():
        assert sum(r[2] == 1 for r in entries) == 1
        assert all(refs[r[0]] and r[1] <= maximum for r in entries)
    def pair(y, ref):
        entries = {r[0]:r for r in data[y][1]}
        r = entries[refs.index(ref)]
        return [(r[1]+r[7], entries[r[6]][1]+r[8]), (entries[r[4]][1]+r[11], entries[r[6]][1]+r[12])]
    assert pair(2023, "max_verstappen") == [(591,263), (353,298)]
    assert pair(2023, "perez") == [(353,298), (591,263)]
    assert pair(2019, "hamilton") == [(443,313), (390,327)]
    assert pair(2016, "hamilton") == [(417,306), (433,303)]


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--csv", type=Path, help="Local copy of the five CSVs in the pinned folder")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1]/"docs"/"wk-data.mjs")
    args = ap.parse_args()
    refs, data = build(args.csv)
    verify(refs, data)
    payload = json.dumps([refs, data], ensure_ascii=False, separators=(",",":"))
    args.out.write_text("// Zie wk-uitleg.md · CC BY-NC-SA 4.0\nexport default " + payload + ";\n",
                        encoding="utf-8", newline="\n")


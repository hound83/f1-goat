"""GOAT 0.4. Relative season performance on a fixed 0–10,000 point scale."""

from collections import Counter, defaultdict
from math import isfinite
from statistics import mean, median, pstdev

from .index_quali import qualify
from . import results

MAX_POINTS = 10000
KEYS = ("race", "quali", "peak", "weak")
WEIGHTS = {
    "basis": [40, 25, 20, 15],
    "historie": [60, 40, 0, 0],
    "racetempo": [30, 15, 45, 10],
    "kwalificatie": [30, 50, 10, 10],
    "mindere_auto": [30, 20, 10, 40],
}
MINIMUM = dict(race=15, quali=10, peak=10, weak=6)


def _mean(values):
    total = sum(w for _, w in values)
    return sum(x*w for x,w in values)/total if total else None


def _top(values, fraction):
    """Weighted upper tail, including a fractional observation at the boundary."""
    remaining = sum(w for _, w in values)*fraction
    used = []
    for value, w in sorted(values, reverse=True):
        if remaining <= 1e-10:
            break
        used.append((value, min(remaining, w)))
        remaining -= w
    return _mean(used)


def _constructor_ranks(finish, corrected):
    """Keep the race being evaluated out of both parts of the strength estimate."""
    raw = defaultdict(list)
    for year, rnd, team, _, actual, car, _ in finish:
        holdout = (rnd-1) % 5
        for fold in range(5):
            if fold != holdout:
                raw[year, fold, team].append(actual)
    by_group = defaultdict(dict)
    for (year, fold, team), values in raw.items():
        if len(values) < 3:
            continue
        adjusted = corrected.get((year, fold, team))
        if adjusted is None:
            continue
        actual = (sum(values) + 3*50) / (len(values)+3)
        by_group[year, fold][team] = (actual + adjusted) / 2
    return {(year, fold, team): 1+sum(v > value for v in group.values())
            for (year, fold), group in by_group.items() for team,value in group.items()}


def _pace(db):
    """Era- and race-relative extremes. No use of final classification or wins."""
    fields = defaultdict(list)
    for year,rnd,race,ref,length,a,b,pct,ms,faster,unknown,n in db.execute("""
        SELECT year,round,race,driver_ref,length,start,end,gain_pct,gain_ms,
               faster_laps,pit_unknown,windows FROM pace_windows WHERE kind='best' AND length IN (5,10)
        ORDER BY year,round,length,driver_ref"""):
        fields[year, rnd, length].append((ref, pct, race, a,b,ms,faster,unknown,n))
    pairs = defaultdict(list)
    for (year,rnd,length), group in fields.items():
        if len(group) < 6:
            continue
        values = [g[1] for g in group]
        center = median(values)
        spread = max(0.35, median(abs(x-center) for x in values)*1.4826)
        for ref,pct,race,a,b,ms,faster,unknown,n in group:
            z = max(-4., min(4., (pct-center)/spread))
            pairs[year,ref,rnd].append((z, [year,rnd,race,a,b,round(pct,4),ms,faster,unknown,n]))
    by_season = defaultdict(list)
    for (year,ref,rnd), rows in pairs.items():
        if len(rows) == 2:
            by_season[year,ref].append((mean(x for x,_ in rows), rows))
    return by_season


def _points(z):
    """Fixed anchors, independent of the highest observed driver score."""
    return (3 + max(-3., min(3., z))) * MAX_POINTS / 6


def _standardize(years, observations):
    """One vote per reference driver-season. No career totals."""
    cohorts = defaultdict(list)
    for (year, _), (value, n) in observations.items():
        if n >= 3:
            for y in range(year-3,year+4):
                cohorts[y].append(value)
    stats = {y:(mean(xs),pstdev(xs)) for y,xs in cohorts.items() if len(xs)>=10}
    out = {}
    for (year,ref),(value,n) in observations.items():
        center,sd = stats.get(year,(0,0))
        if sd <= 0:
            continue
        score = _points((value-center)/sd)
        weight = min(1., n/max(3,years[year]*0.5))
        out[year,ref] = (score,weight,n)
    return out


def _career(observations, minimum):
    if not observations or sum(row[2] for row in observations)<minimum:
        return None
    data = [(x,w) for x,w,n in observations]
    average = _mean(data)
    # Stabilise a one-off season before deciding which years represent top form.
    stable = [(average+(x-average)*w,w) for x,w in data]
    return [round(average,5),round(_top(stable,1/3),5)]


def score(driver, weights, form=0.4):
    """Missing channels receive no weight. None means insufficient evidence."""
    if len(weights)!=4 or not 0 <= form <= 1 or any(not isfinite(w) or w<0 for w in weights):
        raise ValueError("Gebruik vier niet-negatieve gewichten en een vormfactor tussen 0 en 1.")
    values = []
    for k,w in zip(KEYS,weights):
        pair = driver["parts"][k]
        if pair is not None and w > 0:
            values.append(((1-form)*pair[0]+form*pair[1], w))
    return _mean(values)


def rank(drivers, weights, form=0.4):
    items = [(d["ref"],score(d,weights,form)) for d in drivers if d["eligible"]]
    return sorted(((ref,s) for ref,s in items if s is not None),key=lambda p:(-p[1],p[0]))


def compute(db):
    years = dict(db.execute("SELECT year,count(*) FROM races WHERE name!='Indianapolis 500' GROUP BY year"))
    entries = defaultdict(Counter)
    names = {}
    for year, race, ref, name in db.execute("""
        SELECT r.year,r.name,d.driverRef,d.forename || ' ' || d.surname
        FROM results e JOIN drivers d USING(driverId) JOIN races r USING(raceId)
        ORDER BY year,r.round"""):
        names[ref] = name
        if race != "Indianapolis 500":
            entries[ref][year] += 1
    raw = [r for r in results._eligible(db)[0] if r["race"] != "Indianapolis 500"]
    pairs = results._comparisons(raw)
    corrected = {}
    for fold in range(results._FOLDS):
        strength = results._fit_fold(raw, pairs, fold)
        corrected.update({(year,fold,team): value for (year,team),value in strength.items()})
    finish = [tuple(r[k] for k in ("year","round","constructor_id","driver_ref",
                                   "finish_pct","car_pct","vs_car_pp")) for r in raw]
    ranks = _constructor_ranks(finish, corrected)
    race = defaultdict(list)
    weak = defaultdict(list)
    examples = defaultdict(list)
    race_names = dict(((y,r),n) for y,r,n in db.execute("SELECT year,round,name FROM races"))
    teams = dict(db.execute("SELECT constructorId,name FROM constructors"))
    for year,rnd,team,ref,actual,car,gap in finish:
        if gap is None:
            continue
        race[year,ref].append(gap)
        place = ranks.get((year,(rnd-1)%5,team))
        if place and place>3:
            weak[year,ref].append(gap)
        examples[ref].append([year,rnd,race_names[year,rnd],teams[team],place,
                              round(actual,2),round(car,2),round(gap,2)])
    q = qualify(db)
    p = _pace(db)
    inputs = {
        "race": {k:(mean(v),len(v)) for k,v in race.items()},
        "quali": {k:(v["value"],v["n"]) for k,v in q.items()},
        "peak": {k:(_top([(x,1) for x,_ in v],.2),len(v)) for k,v in p.items()},
        "weak": {k:(mean(v),len(v)) for k,v in weak.items()},
    }
    standard = {k:_standardize(years,values) for k,values in inputs.items()}
    timing_counts = dict(db.execute("""
        SELECT d.driverRef,count(DISTINCT t.raceId)
        FROM timing t JOIN drivers d USING(driverId) JOIN races r USING(raceId)
        WHERE r.name!='Indianapolis 500' GROUP BY d.driverRef"""))
    drivers = []
    for ref, name in sorted(names.items()):
        seasons = sorted(entries[ref])
        parts,counts = {},{}
        for key in KEYS:
            rows = [standard[key][y,ref] for y in seasons if (y,ref) in standard[key]]
            counts[key] = sum(x[2] for x in rows)
            parts[key] = _career(rows,MINIMUM[key])
        detail = []
        for y in seasons:
            rec = [y,entries[ref][y]]
            for key in KEYS:
                row = standard[key].get((y,ref))
                rec.extend([round(row[0],2),row[2]] if row else [None,0])
            qual = q.get((y,ref))
            rec.extend([round(mean(race[y,ref]),2) if race[y,ref] else None,
                        round(qual["gap"],3) if qual else None,
                        qual["opponents"] if qual else []])
            detail.append(rec)
        best = sorted([x for year in seasons for x in p.get((year,ref),[])],key=lambda x:-x[0])
        highlights = [[pair[0][1],pair[1][1]] for _,pair in best[:5]]
        evidence = sorted(examples[ref],key=lambda r:-r[-1])
        seasons_with_results = sum(bool(race[y,ref]) for y in seasons)
        eligible = seasons_with_results >= 3 and parts["race"] is not None and parts["quali"] is not None
        drivers.append(dict(ref=ref,name=name,eligible=eligible,parts=parts,n=counts,
                            seasons=detail,valid_years=seasons_with_results,highlights=highlights,
                            timed_gps=timing_counts.get(ref,0),
                            strongest=evidence[:3],weakest=evidence[-3:][::-1],
                            underdog=[v for v in evidence if (v[4] or 0)>3][:3]))
    return dict(drivers=drivers,keys=KEYS,weights=WEIGHTS,minimum=MINIMUM,version="0.4",
                max_points=MAX_POINTS,
                races=sum(years.values()),years=[min(years),max(years)])

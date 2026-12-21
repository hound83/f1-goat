"""Find sustained pace on any circuit, with equal window sizes for all cars."""

from collections import defaultdict, deque
from statistics import median


def _slowdowns(by_lap):
    """A sudden field-wide change can make same-numbered laps incomparable.

    Apply this only to the automatic search. Manual comparisons retain these
    laps, including possible genuine rain performances.
    """
    field = {lap: median(t[0] for t in values) for lap, values in by_lap.items()
             if len(values) >= 6}
    for lap, elapsed in field.items():
        nearby = [field[i] for i in range(lap-4, lap+5) if i in field and i != lap]
        if len(nearby) >= 3 and elapsed > 1.20 * median(nearby):
            yield lap


def scan(race, lengths=(5, 10), minimum_rivals=5):
    """Report each entry's best and worst uninterrupted window versus the field."""
    if not lengths or min(lengths) < 1 or minimum_rivals < 1:
        raise ValueError("Ongeldige vensterlengte of te weinig tegenstanders.")
    by_lap = defaultdict(list)
    refs = {}
    for driver in race["drivers"]:
        car = driver["car_number"]
        refs[car] = driver["driver_id"]
        for lap, time, _, pit_in, pit_out in driver["laps"]:
            if lap == 1 or lap in race.get("flags", {}) or pit_in or pit_out:
                continue
            if time is not None and time > 0:
                by_lap[lap].append((time, car, None in (pit_in, pit_out)))

    rows = {}
    slow = set(_slowdowns(by_lap))
    for length in lengths:
        rolling = defaultdict(lambda: deque(maxlen=length))
        for lap, times in sorted(by_lap.items()):
            if len(times) <= minimum_rivals or lap in slow:
                continue
            times.sort()
            for index, (ms, car, unknown) in enumerate(times):
                other = times[0 if index else 1]
                window = rolling[car]
                if window and window[-1][0] != lap - 1:
                    window.clear()
                window.append((lap, other[0] - ms, other[0], unknown or other[2]))
                if len(window) < length:
                    continue
                total = sum(v[1] for v in window)
                pct = 100 * total / sum(v[2] for v in window)
                for label in ("best", "worst"):
                    key = (car, length, label)
                    previous = rows.get(key)
                    count = 1 if not previous else previous["windows"] + 1
                    if previous:
                        previous["windows"] = count
                        if (pct <= previous["gain_pct"] if label == "best" else pct >= previous["gain_pct"]):
                            continue
                    rows[key] = dict(year=race["season"], round=race["round"], race=race["name"],
                                     driver_ref=refs[car], car=car, length=length, kind=label,
                                     start=window[0][0], end=lap, gain_ms=total, gain_pct=pct,
                                     faster_laps=sum(v[1] > 0 for v in window),
                                     pit_unknown=int(any(v[3] for v in window)), windows=count)
    return list(rows.values())

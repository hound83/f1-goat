"""Descriptive comparisons for an inclusive range of lap numbers."""


def _index(race):
    cars = {}
    for driver in race["drivers"]:
        number = driver["car_number"]
        if number in cars:
            raise ValueError(f"Dubbel startnummer {number}")
        laps = cars[number] = {}
        for lap, ms, _, pit_in, pit_out in driver["laps"]:
            if lap in laps:
                raise ValueError(f"Dubbele ronde {lap} voor startnummer {number}")
            laps[lap] = (ms, pit_in, pit_out)
    return cars


def _reading(laps, lap, exclude_pits):
    if lap not in laps:
        return None, [], "missing"
    ms, pit_in, pit_out = laps[lap]
    flags = []
    if pit_in:
        flags.append("pit_in")
    if pit_out:
        flags.append("pit_out")
    if pit_in is None or pit_out is None:
        flags.append("pit_unknown")
    if type(ms) is not int or ms <= 0:
        return None, flags, "invalid_time"
    if exclude_pits and (pit_in or pit_out):
        return ms, flags, "pit"
    return ms, flags, None


def compare(race: dict, car: int, start: int, end: int, rival: int | None = None,
            *, exclude_pits: bool = True, exclude_flags: bool = True,
            max_age_gap: int | None = None) -> dict:
    """Positive gains mean the selected driver was quicker.

    With no rival, use the fastest eligible other car on each lap. Break equal
    reference times by car number. Sum paired lap times before dividing.
    """
    if not 1 <= start <= end:
        raise ValueError("Kies een geldig bereik vanaf ronde 1.")
    if car == rival:
        raise ValueError("Kies twee verschillende auto's.")
    if max_age_gap is not None and max_age_gap < 0:
        raise ValueError("Leeftijdsverschil moet minimaal nul zijn.")
    cars = _index(race)
    tyres = race.get("tyres", {})

    def tyre_match(lap, other):
        if max_age_gap is None:
            return True
        x, a = tyres.get((car, lap), (None, None))
        y, b = tyres.get((other, lap), (None, None))
        return x == y and None not in (x, y, a, b) and abs(a - b) <= max_age_gap
    for number in (car, rival):
        if number is not None and number not in cars:
            raise ValueError(f"Onbekend startnummer {number}")
    if end > max((max(laps, default=0) for laps in cars.values()), default=0):
        raise ValueError("Het bereik loopt voorbij de laatste geregistreerde ronde.")

    details = []
    for lap in range(start, end + 1):
        ms, flags, error = _reading(cars[car], lap, exclude_pits)
        if lap == 1:
            flags.append("start")
        if rival is not None:
            ref_car = rival
            ref_ms, ref_flags, ref_error = _reading(cars[rival], lap, exclude_pits)
        else:
            choices = []
            for number, laps in cars.items():
                if number == car:
                    continue
                time, tags, reason = _reading(laps, lap, exclude_pits)
                if not reason and tyre_match(lap, number):
                    choices.append((time, number, tags))
            ref_ms, ref_car, ref_flags = min(choices, default=(None, None, []))
            ref_error = None if choices else "no_eligible_car"
        flags.extend("reference_" + flag for flag in ref_flags)
        reason = "driver_" + error if error else None
        if not reason and ref_error:
            reason = "reference_" + ref_error
        if not reason and not tyre_match(lap, ref_car):
            reason = "tyre_mismatch_or_missing"
        alerts = race.get("flags", {}).get(lap, [])
        flags.extend(alerts)
        if exclude_flags and alerts:
            reason = "race_control"
        details.append(dict(lap=lap, driver_ms=ms, reference_car=ref_car,
                            driver_tyre=tyres.get((car, lap)), reference_tyre=tyres.get((ref_car, lap)),
                            reference_ms=ref_ms, flags=flags, excluded_reason=reason,
                            gain_ms=None if reason else ref_ms - ms))

    paired = [row for row in details if row["gain_ms"] is not None]
    driver = sum(row["driver_ms"] for row in paired)
    reference = sum(row["reference_ms"] for row in paired)
    caveats = [
        "Weer, verkeer, schade en brandstof zijn onbekend. Vlaggen en banden zijn "
        "onvolledig geregistreerd. Gelijke rondenummers kunnen op andere "
        "tijdstippen zijn gereden.",
    ]
    if rival is None:
        caveats.append("De referentie kan per ronde van coureur wisselen.")
    if any("pit_unknown" in tag for row in details for tag in row["flags"]):
        caveats.append("Ronden met onbekende pitstatus kunnen meetellen.")
    return dict(
        race_id=race["id"], car=car, start=start, end=end, rival=rival,
        exclude_pits=exclude_pits, exclude_flags=exclude_flags, max_age_gap=max_age_gap,
        valid_laps=len(paired),
        dropped_laps=len(details) - len(paired),
        faster_laps=sum(row["gain_ms"] > 0 for row in paired),
        driver_ms=driver if paired else None, reference_ms=reference if paired else None,
        gain_ms=reference - driver if paired else None,
        gain_pct=100 * (reference - driver) / reference if paired else None,
        laps=details, caveats=caveats,
    )

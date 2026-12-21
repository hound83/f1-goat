"""Compare teammates in qualifying and on the same numbered race laps."""

from .pace import compare


def _positions(driver):
    fields = ("car_number", "name", "qualifying_position", "grid_order", "finish_position")
    return {key: driver.get(key) for key in fields}


def _times(driver):
    times = driver.get("qualifying_ms") or []
    return {("Q" if len(times) == 1 else f"Q{i}"): t if type(t) is int and t > 0 else None
            for i, t in enumerate(times, 1)}


def _qualifying(driver, peer):
    own, other = _times(driver), _times(peer)
    rows = []
    for session in sorted(own.keys() | other.keys()):
        a, b = own.get(session), other.get(session)
        gain = b - a if a and b else None
        rows.append(dict(session=session, driver_ms=a, reference_ms=b, gain_ms=gain,
                         gain_pct=100 * gain / b if gain is not None else None))
    return rows


def teammates(race: dict, car: int, start: int | None = None,
              end: int | None = None) -> list[dict]:
    """Positive gains favour car. The optional range applies only to race laps."""
    drivers = race["drivers"]
    driver = next((d for d in drivers if d["car_number"] == car), None)
    if driver is None:
        raise ValueError(f"Onbekend startnummer {car}")
    team = driver.get("team")
    last = max((lap[0] for d in drivers for lap in d["laps"]), default=0)
    start = 1 if start is None else start
    end = last if end is None else end
    results = []
    for peer in drivers:
        if not team or peer.get("team") != team or peer["car_number"] == car:
            continue
        pace = None
        if last:
            pace = compare(race, car, start, end, rival=peer["car_number"])
            del pace["laps"]
        results.append(dict(race_id=race["id"], team=team, driver=_positions(driver),
                            teammate=_positions(peer), qualifying=_qualifying(driver, peer),
                            pace=pace))
    return results

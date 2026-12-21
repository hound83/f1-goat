"""Import one completed Grand Prix from the Jolpica Ergast-compatible API."""

import json
import time
from collections import deque
from decimal import Decimal, InvalidOperation
from email.utils import parsedate_to_datetime
from http.client import IncompleteRead
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


_BASE = "https://api.jolpi.ca/ergast/f1"
_REQUESTS: deque[float] = deque(maxlen=480)
_LOCK = Lock()


def _throttle():
    # Allow short downloads, but stay below both public quotas per process.
    with _LOCK:
        if _REQUESTS:
            next_time = _REQUESTS[-1] + 0.5
            if len(_REQUESTS) == _REQUESTS.maxlen:
                next_time = max(next_time, _REQUESTS[0] + 3601)
            time.sleep(max(0, next_time - time.monotonic()))
        _REQUESTS.append(time.monotonic())


def _get(url):
    request = Request(url, headers={"User-Agent": "f1-goat/0.1", "Accept": "application/json"})
    for attempt in range(3):
        _throttle()
        delay = 2 ** (attempt + 1)
        try:
            with urlopen(request, timeout=30) as response:
                return json.load(response)["MRData"]
        except HTTPError as exc:
            exc.close()
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            retry = exc.headers.get("Retry-After")
            if retry:
                seconds = (int(retry) if retry.isdigit()
                           else parsedate_to_datetime(retry).timestamp() - time.time())
                delay = max(delay, seconds)
            elif exc.code == 429:
                delay = 30
            if delay > 120:
                raise OSError(f"Jolpica: probeer het over {delay:.0f} seconden opnieuw.") from exc
        except (URLError, TimeoutError, ConnectionError, IncompleteRead) as exc:
            if attempt == 2:
                raise OSError(f"Jolpica onbereikbaar: {url}") from exc
        time.sleep(delay)


def _pages(url, key, year, round_no):
    """Offsets count individual timings. One lap can span two pages."""
    items = []
    total = None
    track = None
    while total is None or len(items) < total:
        offset = len(items)
        data = _get(f"{url}?limit=100&offset={offset}")
        if total is None:
            total = int(data["total"])
        if int(data["offset"]) != offset or int(data["total"]) != total:
            raise ValueError(f"Wisselende paginering bij {url}")
        races = data["RaceTable"]["Races"]
        if total == 0 and not races:
            break
        if len(races) != 1:
            raise ValueError(f"Onverwacht aantal races bij {url}")
        race = races[0]
        if int(race["season"]) != year or int(race["round"]) != round_no:
            raise ValueError(f"Verkeerde Grand Prix bij {url}")
        track = race["Circuit"]["circuitName"]
        if key == "Laps":
            items.extend((int(lap["number"]), timing)
                         for lap in race[key] for timing in lap["Timings"])
        else:
            items.extend(race[key])
        if len(items) > total or (offset == len(items) and offset < total):
            raise ValueError(f"Onvolledige pagina bij {url}, offset {offset}")
    return track, items


def _ms(value):
    if not value:
        return None
    minutes, _, seconds = value.rpartition(":")
    return int(minutes or 0) * 60000 + int(Decimal(seconds) * 1000)


def _number(value):
    return int(value) if value not in (None, "") else None


def _driver(row, year):
    person = row["Driver"]
    return {
        "driver_id": person["driverId"],
        "code": person.get("code") or person["driverId"],
        "car_number": _number(row.get("number")),
        "name": f'{person["givenName"]} {person["familyName"]}',
        "team": (row.get("Constructor") or {}).get("name"),
        "qualifying_position": None,
        "qualifying_ms": [None] * (3 if year >= 2006 else 1),
        "grid_order": None,
        "result_position_or_status": None,
        "official_laps": None,
        "official_time_gap_or_status": None,
        "known_postrace_penalty_ms": None,
        "points": None,
        "stops": [],
        "laps": [],
    }


def _download(year, round_no, race_id):
    sources = {}

    def endpoint(label, path, key):
        sources[label] = f"{_BASE}/{year}/{round_no}/{path}/"
        return _pages(sources[label], key, year, round_no)

    track, results = endpoint("result", "results", "Results")
    if not results:
        raise ValueError(f"Geen uitslag voor {race_id}")
    drivers = {}
    for row in results:
        driver = _driver(row, year)
        key = driver["driver_id"]
        if key in drivers:
            raise ValueError(f"Meerdere uitslagen voor {key} in {race_id}")
        drivers[key] = driver
        driver.update(
            grid_order=_number(row.get("grid")) or None,
            result_position_or_status=row["positionText"],
            official_laps=_number(row.get("laps")),
            official_time_gap_or_status=(row.get("Time") or {}).get("time") or row.get("status"),
            points=float(row["points"]),
        )

    _, qualifying = endpoint("qualifying", "qualifying", "QualifyingResults")
    for row in qualifying:
        driver = drivers.setdefault(row["Driver"]["driverId"], _driver(row, year))
        driver["qualifying_position"] = _number(row.get("position"))
        count = 3 if year >= 2006 or "Q2" in row or "Q3" in row else 1
        driver["qualifying_ms"] = [_ms(row.get(f"Q{i}")) for i in range(1, count + 1)]

    numbers = {driver["car_number"] for driver in drivers.values()}
    if None in numbers or len(numbers) != len(drivers):
        raise ValueError(f"Gedeeld of ontbrekend startnummer in {race_id}")

    stops = []
    if year >= 2011:
        _, stops = endpoint("pit_stop_summary", "pitstops", "PitStops")
    for stop in stops:
        drivers[stop["driverId"]]["stops"].append({
            "lap": _number(stop.get("lap")), "duration_ms": _ms(stop.get("duration"))
        })
    if year >= 1996:
        _, timings = endpoint("timing", "laps", "Laps")
        for lap, timing in timings:
            driver = drivers[timing["driverId"]]
            laps = driver["laps"]
            if laps and lap <= laps[-1][0]:
                raise ValueError(f"Dubbele of ongeordende ronde {lap} voor {driver['name']}")
            pit_laps = {stop["lap"] for stop in driver["stops"]}
            known = bool(stops) and None not in pit_laps
            elapsed = _ms(timing["time"])
            if not elapsed or elapsed < 0:
                raise ValueError(f"Ongeldige rondetijd in {race_id}, ronde {lap}")
            laps.append([lap, elapsed, _number(timing.get("position")),
                         int(lap in pit_laps) if known else None,
                         int(lap - 1 in pit_laps) if known else None])
    return {"id": race_id, "round": round_no, "track": track,
            "sources": sources, "drivers": list(drivers.values())}


def fetch_race(year: int, round_no: int, cache_dir: Path) -> dict:
    """Fetch a race once. Remove its cache file to pick up later corrections."""
    if type(year) is not int or type(round_no) is not int or year < 1950 or round_no < 1:
        raise ValueError("Gebruik een seizoen vanaf 1950 en een positief GP-nummer.")
    race_id = f"{year}-R{round_no:02d}"
    path = cache_dir / f"{race_id}.json"
    if path.exists():
        cached = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(cached, dict) or cached.get("id") != race_id or not cached.get("drivers"):
            raise ValueError(f"Ongeldige cache voor {race_id}: {path}")
        return cached
    try:
        race = _download(year, round_no, race_id)
    except (KeyError, TypeError, AttributeError, InvalidOperation) as exc:
        raise ValueError(f"Onverwachte Jolpica-gegevens voor {race_id}: {exc}") from exc
    cache_dir.mkdir(parents=True, exist_ok=True)
    tmp = NamedTemporaryFile(mode="w", encoding="utf-8", dir=cache_dir, delete=False)
    temp_path = Path(tmp.name)
    try:
        with tmp:
            json.dump(race, tmp, ensure_ascii=False, allow_nan=False)
        temp_path.replace(path)
    finally:
        temp_path.unlink(missing_ok=True)
    return race

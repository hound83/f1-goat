"""Optional tyre history from https://openf1.org/docs/#stints."""

import json
import time
from collections import deque
from datetime import datetime, timedelta
from http.client import IncompleteRead
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock
from unicodedata import normalize
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


_REQUESTS = deque(maxlen=30)
_LOCK = Lock()


def _throttle():
    # OpenF1 public access: at most 3 requests/second and 30/minute.
    with _LOCK:
        if _REQUESTS:
            next_time = _REQUESTS[-1] + 0.35
            if len(_REQUESTS) == _REQUESTS.maxlen:
                next_time = max(next_time, _REQUESTS[0] + 60.1)
            time.sleep(max(0, next_time - time.monotonic()))
        _REQUESTS.append(time.monotonic())


def _get(endpoint):
    request = Request(
        f"https://api.openf1.org/v1/{endpoint}",
        headers={"User-Agent": "f1-goat/0.1", "Accept": "application/json"},
    )
    for attempt in range(3):
        _throttle()
        delay = 2 ** (attempt + 1)
        try:
            with urlopen(request, timeout=30) as response:
                return response.read()
        except HTTPError as exc:
            exc.close()
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            retry = exc.headers.get("Retry-After", "")
            if retry.isdigit():
                delay = int(retry)
            elif exc.code == 429:
                delay = 61
            if delay > 120:
                raise OSError(f"OpenF1: probeer het over {delay} seconden opnieuw.") from exc
        except (URLError, TimeoutError, ConnectionError, IncompleteRead):
            if attempt == 2:
                raise
        time.sleep(delay)


def _cached(endpoint, path, validate):
    hit = path.exists()
    raw = path.read_bytes() if hit else _get(endpoint)
    data = json.loads(raw)
    validate(data)
    if not hit and data:
        path.parent.mkdir(exist_ok=True, parents=True)
        tmp = NamedTemporaryFile(dir=path.parent, delete=False)
        try:
            with tmp:
                tmp.write(raw)
            Path(tmp.name).replace(path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)
    return data


def _number(value, minimum=1):
    if type(value) is not int or value < minimum:
        raise ValueError(f"Ongeldig getal in de OpenF1-bandengegevens: {value!r}")
    return value


def _validate(stints, expected_key):
    if not isinstance(stints, list):
        raise ValueError("OpenF1 verwacht een lijst met stints.")
    if expected_key is not None:
        _number(expected_key)
    for stint in stints:
        if not isinstance(stint, dict):
            raise ValueError("Ongeldige OpenF1-stint.")
        key = _number(stint.get("session_key"))
        if expected_key is None:
            expected_key = key
        if key != expected_key:
            raise ValueError(f"OpenF1-sessie {key} hoort niet bij sessie {expected_key}.")
        for field in ("driver_number", "stint_number", "lap_start"):
            if stint.get(field) is not None:
                _number(stint[field])
        # A tyre change before the first completed lap can give lap_end=0.
        if stint.get("lap_end") is not None:
            _number(stint["lap_end"], minimum=0)
        if stint.get("tyre_age_at_start") is not None:
            _number(stint["tyre_age_at_start"], minimum=0)
        if stint.get("compound") is not None and not isinstance(stint["compound"], str):
            raise ValueError("Ongeldige OpenF1-bandencompound.")


def fetch_stints(session_key: int, cache_dir: Path) -> list[dict]:
    """Fetch one verified session. Empty responses are never cached."""
    _number(session_key)
    path = cache_dir / f"openf1-stints-{session_key}.json"
    return _cached(f"stints?session_key={session_key}", path, lambda rows: _validate(rows, session_key))


def _name(value):
    return "".join(c for c in normalize("NFKD", value).casefold() if c.isalnum())


# Exact aliases for Ergast/Jolpica circuit names without the OpenF1 short name.
_ALIASES = {
    _name(full): _name(short) for full, short in {
        "Bahrain International Circuit": "Sakhir",
        "Albert Park Grand Prix Circuit": "Melbourne",
        "Sepang International Circuit": "Kuala Lumpur",
        "Circuit de Monaco": "Monte Carlo",
        "Circuit Gilles Villeneuve": "Montreal",
        "Red Bull Ring": "Spielberg",
        "Marina Bay Street Circuit": "Singapore",
        "Losail International Circuit": "Lusail",
        "Circuit of the Americas": "Austin",
        "Autódromo Hermanos Rodríguez": "Mexico City",
        "Autódromo José Carlos Pace": "Interlagos",
        "Autodromo Enzo e Dino Ferrari": "Imola",
    }.items()
}


def _race_dates(session):
    # Las Vegas can be Saturday locally but Sunday in the UTC schedule.
    start = datetime.fromisoformat(session["date_start"])
    offset = session.get("gmt_offset") or "00:00:00"
    hours, minutes = map(int, offset.lstrip("+-").split(":")[:2])
    delta = timedelta(hours=hours, minutes=minutes)
    local = start - delta if offset.startswith("-") else start + delta
    return {start.date().isoformat(), local.date().isoformat()}


def _validate_sessions(sessions, year):
    if not isinstance(sessions, list):
        raise ValueError("Ongeldige lijst met OpenF1-sessies.")
    for session in sessions:
        if (not isinstance(session, dict) or session.get("year") != year
                or session.get("session_name") != "Race" or session.get("session_type") != "Race"
                or not session.get("circuit_short_name") or not session.get("date_start")):
            raise ValueError(f"Ongeldige OpenF1-racesessie voor {year}.")
        _number(session.get("session_key"))
        _race_dates(session)


def _season(race):
    year = int(race["id"].partition("-")[0])
    if year < 2023 or int(race.get("season") or year) != year:
        raise ValueError(f"Ongeldig OpenF1-seizoen voor {race['id']}. Beschikbaar vanaf 2023.")
    return year


def match_session(race: dict, sessions: list[dict]) -> dict:
    """Resolve a GP from one season of Race sessions. Sprint also has session_type Race."""
    _validate_sessions(sessions, _season(race))
    code = race["id"].partition("-")[2]
    number = race.get("round")
    if code.startswith("R") and code[1:].isdigit():
        if number is not None and int(number) != int(code[1:]):
            raise ValueError(f"Afwijkend GP-nummer voor {race['id']}.")
        number = int(code[1:])
        code = ""
    date = race.get("date")
    track = _name(race["track"])
    calendar = sorted((s for s in sessions if not s.get("is_cancelled")), key=lambda s: s["date_start"])
    matches = []
    for index, session in enumerate(calendar, start=1):
        if code and code != session.get("country_code"):
            continue
        if date and str(date) not in _race_dates(session):
            continue
        # A partial or corrected calendar may shift the index. Prefer the race date.
        if not date and number is not None and int(number) != index:
            continue
        short = _name(session["circuit_short_name"])
        if short and (short in track or _ALIASES.get(track) == short):
            matches.append(session)
    if len(matches) != 1:
        raise ValueError(f"Geen eenduidige OpenF1-race voor {race['id']} op {race['track']}.")
    session = matches[0]
    key = session["session_key"]
    if race.get("openf1_session_key") not in (None, key):
        raise ValueError(f"Afwijkende OpenF1-sessie voor {race['id']}.")
    return session


def verified_stints(race: dict, cache_dir: Path) -> tuple[int, list[dict]]:
    """Fetch the calendar once per year, then only the identified race's stints."""
    year = _season(race)
    sessions = _cached(
        f"sessions?session_name=Race&year={year}", cache_dir / f"openf1-races-{year}.json",
        lambda rows: _validate_sessions(rows, year),
    )
    session = match_session(race, sessions)
    key = session["session_key"]
    stints = fetch_stints(key, cache_dir)
    if any(s.get("meeting_key") != session.get("meeting_key") for s in stints):
        raise ValueError(f"Afwijkend OpenF1-weekend voor {race['id']}.")
    return key, stints


def tyre_rows(race: dict, stints: list[dict], *, ambiguous: set[tuple[int, int]] | None = None
              ) -> list[tuple[int, int, int, str | None, int | None]]:
    """Join inclusive ranges. Pass an empty set to collect and omit overlaps instead of failing."""
    _validate(stints, race.get("openf1_session_key"))
    laps = {d["car_number"]: {lap[0] for lap in d["laps"]} for d in race["drivers"]}
    rows = {}
    for s in stints:
        car, number = s.get("driver_number"), s.get("stint_number")
        start, end = s.get("lap_start"), s.get("lap_end")
        if None in (car, number, start, end) or end < start:
            continue
        compound = (s.get("compound") or "").strip().upper()
        if compound in {"", "UNKNOWN", "TEST_UNKNOWN"}:
            compound = None
        age = s.get("tyre_age_at_start")
        for lap in laps.get(car, ()):
            if start <= lap <= end:
                age_start = None if age is None else age + lap - start
                row = (car, lap, number, compound, age_start)
                if rows.setdefault((car, lap), row) != row:
                    if ambiguous is None:
                        raise ValueError(f"Tegenstrijdige stints voor auto {car} in ronde {lap}.")
                    ambiguous.add((car, lap))
    return sorted(row for key, row in rows.items() if not ambiguous or key not in ambiguous)

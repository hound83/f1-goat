import json
import unittest
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from urllib.error import HTTPError

from f1goat import jolpica


def page(field, rows, year=2024, offset=0, total=None):
    races = [{"season": str(year), "round": "1",
              "Circuit": {"circuitName": "Test"}, field: rows}] if rows else []
    data = {"offset": str(offset), "total": str(len(rows) if total is None else total),
            "RaceTable": {"Races": races}}
    return BytesIO(json.dumps({"MRData": data}).encode())


def entry(key="alpha", number=4):
    return {"Driver": {"driverId": key, "givenName": "A", "familyName": key},
            "number": str(number), "positionText": "1", "position": "1",
            "points": "9.5", "grid": "0", "Constructor": {"name": "Test Team"},
            "Time": {"time": "2:50.123"}, "laps": "2", "status": "Finished"}


def lap(number, key="alpha"):
    return {"number": str(number), "Timings": [
        {"driverId": key, "position": "2", "time": "1:23.456"}]}


class JolpicaTest(unittest.TestCase):
    def setUp(self):
        self.cache = Path(self.enterContext(TemporaryDirectory()))
        self.http = self.enterContext(patch.object(jolpica, "urlopen"))
        self.sleep = self.enterContext(patch.object(jolpica.time, "sleep"))
        self.enterContext(patch.object(jolpica, "_REQUESTS", jolpica.deque(maxlen=480)))

    def test_import_paginates_by_timings_and_reuses_cache(self):
        first = lap(1)
        first["Timings"].extend(lap(1, "beta")["Timings"])
        self.http.side_effect = [
            page("Results", [entry(), entry("beta", 8), entry("gamma", 9)]),
            page("QualifyingResults", [dict(entry(), Q1="1:21.234", Q2="1:21.2"),
                                       entry("dns", 7)]),
            page("PitStops", [{"driverId": "alpha", "lap": "1", "duration": "1:02.321"}]),
            page("Laps", [first], total=4),
            page("Laps", [lap(1, "gamma"), lap(2)], offset=2, total=4),
        ]
        race = jolpica.fetch_race(2024, 1, self.cache)
        request = self.http.call_args.args[0]
        self.assertEqual(request.full_url,
                         "https://api.jolpi.ca/ergast/f1/2024/1/laps/?limit=100&offset=2")
        self.assertIn("f1-goat/", request.get_header("User-agent"))
        self.assertEqual(race["id"], "2024-R01")
        self.assertEqual(race["round"], 1)
        a, b, c, dns = race["drivers"]
        self.assertEqual(a["laps"], [[1, 83456, 2, 1, 0], [2, 83456, 2, 0, 1]])
        self.assertEqual(b["laps"], [[1, 83456, 2, 0, 0]])
        self.assertEqual(c["laps"], b["laps"])
        self.assertEqual(a["stops"], [{"lap": 1, "duration_ms": 62321}])
        self.assertEqual(a["qualifying_ms"], [81234, 81200, None])
        self.assertEqual(a["points"], 9.5)
        self.assertIsNone(a["grid_order"])
        self.assertIsNone(a["known_postrace_penalty_ms"])
        self.assertIsNone(dns["result_position_or_status"])
        self.assertEqual(race, jolpica.fetch_race(2024, 1, self.cache))
        self.assertEqual(self.http.call_count, 5)

    def test_coverage_boundaries(self):
        for year in (1995, 1996, 2011):
            with self.subTest(year=year):
                pages = [page("Results", [entry()], year), page("QualifyingResults", [], year)]
                if year == 2011:
                    pages.append(page("PitStops", [], year))
                if year >= 1996:
                    pages.append(page("Laps", [lap(1)], year))
                self.http.side_effect = pages
                race = jolpica.fetch_race(year, 1, self.cache)
                self.assertEqual("timing" in race["sources"], year >= 1996)
                self.assertEqual("pit_stop_summary" in race["sources"], year == 2011)
                driver = race["drivers"][0]
                self.assertIsNone(driver["qualifying_position"])
                self.assertEqual(driver["laps"], [[1, 83456, 2, None, None]] if year >= 1996 else [])

    def test_retry_after_then_missing_results(self):
        self.http.side_effect = [HTTPError("test", 429, "", {"Retry-After": "9"}, None),
                                 page("Results", [])]
        with self.assertRaisesRegex(ValueError, "Geen uitslag"):
            jolpica.fetch_race(2024, 1, self.cache)
        self.sleep.assert_any_call(9)
        self.assertFalse(list(self.cache.iterdir()))

    def test_no_cache_on_incomplete_page_or_duplicate_number(self):
        for responses in ([page("Results", [entry()], total=2),
                           page("Results", [], offset=1, total=2)],
                          [page("Results", [entry(), entry("second")]),
                           page("QualifyingResults", [])]):
            self.http.side_effect = responses
            with self.assertRaises(ValueError):
                jolpica.fetch_race(2024, 1, self.cache)
            self.assertFalse(list(self.cache.iterdir()))

    def test_invalid_selection(self):
        for year, number in ((1949, 1), (2000, 0), (2000, "last")):
            with self.assertRaises(ValueError):
                jolpica.fetch_race(year, number, self.cache)
        self.http.assert_not_called()

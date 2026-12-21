from pathlib import Path
import sqlite3
import unittest

from f1goat.build import build
from f1goat.pace import compare
from f1goat.race import load_race
from f1goat.windows import scan


def sample():
    return {"id": "test", "season": 2000, "round": 1, "name": "GP", "flags": {3: ["SC"]},
            "drivers": [
                {"car_number": car, "driver_id": str(car),
                 "laps": [[n, 90000 + (0 if car == 1 else car * 100), car, 0, 0]
                          for n in range(1, 8)]} for car in range(1, 7)],
            "tyres": {(1, 2): ("SOFT", 3), (2, 2): ("HARD", 3),
                      (3, 2): ("SOFT", 6), (4, 2): ("SOFT", 4)}}


class Controls(unittest.TestCase):
    def test_flag_and_tyres(self):
        r = sample()
        a = compare(r, 1, 2, 3, max_age_gap=1)
        self.assertEqual((a["valid_laps"], a["gain_ms"]), (1, 400))
        self.assertEqual(a["laps"][1]["excluded_reason"], "race_control")
        self.assertIsNone(compare(r, 1, 2, 2, 2, max_age_gap=5)["gain_pct"])
        self.assertIsNone(compare(r, 1, 2, 2, 6, max_age_gap=20)["gain_pct"])

    def test_windows_never_bridge_neutralisations_or_pits(self):
        r = sample()
        self.assertEqual(scan(r, (5,)), [])
        row = next(x for x in scan(r, (4,)) if x["car"] == 1 and x["kind"] == "best")
        self.assertEqual((row["start"], row["end"], row["gain_ms"]), (4, 7, 800))
        r["drivers"][1]["laps"][5][3] = 1
        self.assertEqual(scan(r, (4,)), [])

    def test_cannot_overwrite_by_default(self):
        with self.assertRaises(FileExistsError):
            build(Path(__file__), Path("."), offline=True)

    def test_sudden_field_slowdown_only_affects_automatic_scans(self):
        r = sample()
        r["flags"] = {}
        for driver in r["drivers"][1:]:
            driver["laps"][4][1] *= 2
        self.assertEqual(scan(r, (4,)), [])
        self.assertEqual(compare(r, 1, 5, 5)["valid_laps"], 1)


PATH = Path("data/f1.sqlite")


@unittest.skipUnless(PATH.is_file(), "Build eerst de vastgelegde dataset.")
class ArchiveIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db = sqlite3.connect(PATH.resolve().as_uri() + "?mode=ro", uri=True)

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_history(self):
        self.assertEqual(self.db.execute("""
            SELECT count(*),sum(entries),sum(qualifying_times>0),sum(timed_laps>0),sum(tyre_laps>0)
            FROM coverage""").fetchone(), (1172, 27744, 1172, 815, 70))
        self.assertEqual(self.db.execute("SELECT count(*) FROM sources").fetchone()[0], 25)
        self.assertEqual(self.db.execute("SELECT count(*) FROM events WHERE raceId IS NULL").fetchone()[0], 0)

    def test_all_seasons_and_all_races(self):
        counts = self.db.execute("""SELECT count(DISTINCT year), count(DISTINCT race_id)
                                     FROM finish_model""").fetchone()
        self.assertEqual(counts, (77, 1172))
        self.assertEqual(self.db.execute("SELECT min(year), max(year) FROM qualifying_model").fetchone(),
                         (1950, 2026))

    def test_reference_windows(self):
        cases = [
            (1996, 7, 1, 12, 24, None, 30566),
            (2008, 9, 22, 40, 44, 3, 20868),
            (2022, 14, 1, 17, 26, None, 9182),
            (2023, 12, 1, 32, 44, 11, 12943),
            (2024, 21, 1, 44, 69, None, 11605),
        ]
        for y, r, car, a, b, rival, gain in cases:
            with self.subTest(year=y):
                race = load_race(self.db, y, r)
                self.assertEqual(compare(race, car, a, b, rival)["gain_ms"], gain)

    def test_reclassification(self):
        self.assertEqual(self.db.execute("""
            SELECT year,sum(won),sum(inherited_win) FROM second_car
            WHERE driver='perez' AND year IN (2023,2024) GROUP BY year ORDER BY year
        """).fetchall(), [(2023, 2, 4), (2024, 0, 3)])

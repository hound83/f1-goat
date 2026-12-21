import sqlite3
import unittest
from contextlib import closing

from f1goat.results import estimate


class ResultsTest(unittest.TestCase):
    def setUp(self):
        self.db = self.enterContext(closing(sqlite3.connect(":memory:")))
        self.db.executescript("""
            CREATE TABLE races (raceId INTEGER, year INTEGER, round INTEGER, name TEXT);
            CREATE TABLE drivers (driverId INTEGER, driverRef TEXT, forename TEXT, surname TEXT);
            CREATE TABLE constructors (constructorId INTEGER, name TEXT);
            CREATE TABLE results (
                resultId INTEGER PRIMARY KEY, raceId INTEGER, driverId INTEGER, constructorId INTEGER,
                number INTEGER, grid INTEGER, position INTEGER, positionText TEXT, statusId INTEGER
            );
            INSERT INTO constructors VALUES (10,'Team 1'),(20,'Team 2'),(30,'Team 3');
        """)
        self.db.executemany("INSERT INTO drivers VALUES (?,?,?,?)",
                            [(i, f"d{i}", "Driver", str(i)) for i in range(10)])

    def add_gp(self, number, order=(0, 1, 2, 3), teams=(10, 10, 20, 20)):
        self.db.execute("INSERT INTO races VALUES (?, 2000, ?, 'Test GP')", (number, number))
        for pos, driver in enumerate(order, 1):
            self.db.execute("INSERT INTO results VALUES (NULL,?,?,?,?,?,?,?,1)",
                            (number, driver, teams[driver], driver, pos, pos, str(pos)))

    def test_entire_gp_held_out_before_car_and_driver_fit(self):
        for gp in range(1, 11):
            self.add_gp(gp)
        first = estimate(self.db)
        self.db.execute("""
            UPDATE results SET position = 5-position, positionText = CAST(5-position AS TEXT)
            WHERE raceId = 1
        """)
        second = estimate(self.db)
        for i in range(4):
            a, b = first["rows"][i], second["rows"][3-i]
            self.assertEqual(a["driver_id"], b["driver_id"])
            self.assertNotEqual(a["finish_pct"], b["finish_pct"])
            for key in ("driver_effect_pp", "car_pct", "expected_pct"):
                self.assertAlmostEqual(a[key], b[key])
            self.assertEqual(a["driver_n"], 8)
            self.assertEqual(a["car_n"], 16)
        self.assertAlmostEqual(first["rows"][1]["finish_pct"], 200 / 3)
        self.assertGreater(first["rows"][0]["car_pct"], 50)
        self.assertLess(first["rows"][2]["car_pct"], 50)
        self.assertGreater(first["rows"][0]["driver_effect_pp"], 0)
        self.assertLess(second["rows"][3]["surprise_pp"], 0)
        self.assertLess(first["diagnostics"]["expected_mae_pp"], first["diagnostics"]["car_mae_pp"])

    def test_shared_duplicate_unknown_and_numeric_retirement(self):
        self.add_gp(1)
        self.db.execute("UPDATE results SET statusId=11 WHERE driverId=1")
        self.db.execute("UPDATE results SET positionText='R' WHERE driverId=2")
        self.db.execute("UPDATE results SET statusId=5 WHERE driverId=3")
        for driver, number, pos in [(4, 9, 5), (5, 9, 6), (6, 8, 7), (6, 7, 8), (7, None, 9)]:
            self.db.execute("INSERT INTO results VALUES (NULL,1,?,10,?,1,?,?,1)",
                            (driver, number, pos, str(pos)))
        report = estimate(self.db)
        self.assertEqual([x["number"] for x in report["rows"]], [0, 1])
        self.assertEqual([x["finish_pct"] for x in report["rows"]], [100, 0])
        self.assertIsNone(report["rows"][0]["car_pct"])
        self.assertIsNone(report["rows"][0]["surprise_pp"])
        self.assertEqual(report["coverage"]["skipped"],
                         {"shared_or_duplicate": 4, "missing_identity": 1, "no_confirmed_finish": 2})

    def test_indirect_teammates_and_solo_finisher(self):
        self.add_gp(1)
        self.add_gp(2, teams=(10, 20, 10, 20))
        self.add_gp(3)
        self.db.execute("UPDATE results SET statusId=3 WHERE raceId=3 AND driverId=1")
        row = next(r for r in estimate(self.db)["rows"] if r["round"] == 3 and r["driver_id"] == 0)
        self.assertEqual(row["network_teammates"], 2)
        self.assertEqual(row["component_size"], 4)
        self.assertEqual(row["teammate_count"], 0)
        self.assertIsNone(row["teammate_gap_pp"])
        self.assertIsNotNone(row["vs_car_pp"])
        self.assertIsNotNone(row["surprise_pp"])

    def test_more_than_two_teammates_count_once_per_driver_per_race(self):
        for gp in range(1, 4):
            self.add_gp(gp, teams=(10, 10, 10, 20))
        report = estimate(self.db)
        self.assertEqual(report["coverage"]["pairs"], 9)
        first = report["rows"][0]
        self.assertEqual(first["driver_n"], 2)
        self.assertEqual(first["teammate_count"], 2)
        self.assertAlmostEqual(first["teammate_gap_pp"], 50)
        solo = report["rows"][3]
        self.assertIsNotNone(solo["car_pct"])
        self.assertIsNone(solo["expected_pct"])

    def test_single_finisher_does_not_get_a_percentile(self):
        self.add_gp(1, order=(0,))
        report = estimate(self.db)
        self.assertEqual(report["rows"], [])
        self.assertEqual(report["coverage"]["skipped"]["insufficient_field"], 1)
        self.assertIsNone(report["diagnostics"]["neutral_mae_pp"])

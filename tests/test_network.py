import sqlite3
import unittest

from f1goat.network import _solve, fit


class NetworkTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE races(raceId, year, round);
            CREATE TABLE drivers(driverId, driverRef, forename, surname);
            CREATE TABLE qualifying(raceId, driverId, constructorId, q1, q2, q3);
            INSERT INTO races VALUES (1, 2007, 1), (2, 2008, 1), (3, 2008, 2);
        """)
        self.db.executemany("INSERT INTO drivers VALUES (?, ?, 'Driver', ?)",
                            [(i, s, s) for i, s in enumerate("abcdef", start=1)])

    def add(self, race, driver, q1, q2=None, q3=None, team=1):
        self.db.execute("INSERT INTO qualifying VALUES (?,?,?,?,?,?)",
                        (race, driver, team, q1, q2, q3))

    def test_last_common_stage_and_exact_single_duel_shrinkage(self):
        self.add(1, 1, "1:21.000", "1:19.600", "1:18.000")
        self.add(1, 2, "1:20.000", "1:20.400")
        a, b = fit(self.db)["seasons"]
        self.assertAlmostEqual(a["observed_pct"], 1)
        self.assertAlmostEqual(b["observed_pct"], -1)
        # With one duel, the 1 and 8 penalties give b + s = (1 + 1/8)/(1 + 2 + 2/8).
        self.assertAlmostEqual(a["score_pct"], 9 / 26)
        self.assertAlmostEqual(a["score_pct"], -b["score_pct"])
        self.assertAlmostEqual(a["opponent_pct"], b["score_pct"])
        self.assertGreater(a["sensitivity_pct"], 0)

    def test_teammate_switch_connects_seasons_and_separate_pair_stays_separate(self):
        self.add(1, 1, "1:19.000")
        self.add(1, 2, "1:20.000")
        self.add(2, 1, "1:20.000")
        self.add(2, 3, "1:20.000")
        self.add(2, 4, "1:20.000", team=2)
        self.add(2, 5, "1:20.000", team=2)
        out = fit(self.db)
        a1, b, a2, c, d, e = out["seasons"]
        self.assertEqual(out["coverage"]["components"], 2)
        self.assertEqual(c["component_size"], 3)
        self.assertEqual(c["component"], b["component"])
        self.assertNotEqual(c["component"], d["component"])
        self.assertEqual(a1["baseline_pct"], a2["baseline_pct"])
        self.assertGreater(a1["season_delta_pct"], a2["season_delta_pct"])
        self.assertEqual(c["observed_pct"], 0)
        self.assertGreater(c["score_pct"], 0)
        self.assertAlmostEqual(e["score_pct"], 0)

    def test_no_fallback_after_outlier_or_missing_and_no_multi_car_group(self):
        self.add(1, 1, "1:20.000", "1:27.000")
        self.add(1, 2, "1:20.000", "1:20.000")
        self.add(2, 1, None, "1:20.000")
        self.add(2, 2, "1:20.000", "0:00.000")
        for driver in (1, 2, 3):
            self.add(3, driver, "1:20.000")
        out = fit(self.db)
        coverage = out["coverage"]
        self.assertEqual(coverage["anomalies"], 1)
        self.assertEqual(coverage["no_shared_time"], 1)
        self.assertEqual(coverage["unmatched_entries"], 3)
        self.assertEqual(coverage["drivers_used"], 0)
        self.assertTrue(all(row["score_pct"] is None for row in out["seasons"]))

    def test_combined_view_takes_precedence(self):
        self.add(1, 1, "1:20.000")
        self.db.execute("""CREATE VIEW qualifying_combined AS SELECT * FROM qualifying
                           UNION ALL SELECT 1, 2, 1, '1:20.000', NULL, NULL""")
        coverage = fit(self.db)["coverage"]
        self.assertEqual(coverage["source"], "qualifying_combined")
        self.assertEqual(coverage["comparisons"], 1)
        self.assertEqual(coverage["entries"], 2)

    def test_fractional_weights(self):
        a, b = (2007, "a"), (2007, "b")
        x = _solve([(a, b, 0, 0.75), (a, b, 4, 0.25)], 1, 8)
        self.assertAlmostEqual(x[a] + x["a"], 9 / 26)

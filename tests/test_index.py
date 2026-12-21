"""Synthetic invariants for the all-time index, independent of the archive."""

import sqlite3
import unittest
from contextlib import closing

from f1goat import index


def driver(ref, race=None, quali=None, peak=None, weak=None, *, eligible=True):
    return dict(ref=ref, eligible=eligible,
                parts=dict(race=race, quali=quali, peak=peak, weak=weak))


class IndexScores(unittest.TestCase):
    def test_fixed_scale_endpoints_and_reference(self):
        self.assertEqual([index._points(z) for z in (-4,-3,0,3,4)], [0,0,5000,10000,10000])
        for former in (-280,-100,-10,0,15,155,292):
            self.assertAlmostEqual(index._points(former/100), (former+300)*10000/600)

    def test_perfect_driver_gets_10000_for_every_preset(self):
        perfect = driver("ideal", *([(10000,10000)]*4))
        for weights in index.WEIGHTS.values():
            for form in (0,.4,1):
                self.assertEqual(index.score(perfect, weights, form),10000)
        limited = driver("limited", (5000,5000), (5000,5000))
        self.assertEqual(index.score(limited, index.WEIGHTS["basis"]),5000)

    def test_missing_is_excluded_but_a_measured_zero_counts(self):
        early = driver("early", (75, 75), (0, 0))
        self.assertAlmostEqual(index.score(early, [40, 25, 20, 15]), 75 * 40 / 65)
        self.assertAlmostEqual(index.score(early, [8, 5, 0, 0]), 75 * 40 / 65)
        self.assertIsNone(index.score(early, [0, 0, 1, 0]))
        self.assertEqual(index.rank([early], [0, 0, 0, 0]), [])

    def test_relative_weights_and_top_form_can_change_order(self):
        a = driver("a", (100, 100), (-10, -10))
        b = driver("b", (20, 180), (60, 60))
        out = driver("excluded", (300, 300), (300, 300), eligible=False)
        people = [out, b, a]
        self.assertEqual(index.rank(people, [1, 0, 0, 0], form=0), [("a", 100), ("b", 20)])
        self.assertEqual(index.rank(people, [1, 0, 0, 0], form=1), [("b", 180), ("a", 100)])
        self.assertEqual(index.rank(people, [0, 1, 0, 0]), [("b", 60), ("a", -10)])
        self.assertAlmostEqual(index.score(b, [1, 0, 0, 0]), 84)

    def test_repeating_the_same_career_profile_adds_no_points(self):
        seasons = [(-50, 1., 10), (40, .5, 4), (120, 1., 10), (80, 1., 9)]
        original = index._career(seasons, 15)
        self.assertIsNotNone(original)
        self.assertEqual(index._career(seasons * 5, 15), original)
        self.assertIsNone(index._career(seasons, 34))
        self.assertEqual(index._career(seasons, 33), original)

    def test_one_third_of_four_seasons_includes_a_fraction_of_second_best(self):
        seasons = [(value, 1., 8) for value in (0, 0, 60, 100)]
        self.assertEqual(index._career(seasons, 15), [40, 90])

    def test_cross_era_rescaling_and_partial_season_weight(self):
        values = {}
        for i in range(10):
            values[1960, i] = (100 + 4*i, 4)
            values[2020, i] = (-30 + 2*i, 12)
        # A part-season score can be computed without moving the reference distribution.
        values[2020, "guest"] = (1000, 1)
        scaled = index._standardize({1960: 8, 2020: 24}, values)
        for i in range(10):
            self.assertAlmostEqual(scaled[1960, i][0], scaled[2020, i][0])
            self.assertEqual(scaled[1960, i][1], scaled[2020, i][1])
        self.assertEqual(scaled[2020, "guest"], (10000, 1 / 12, 1))

    def test_constant_or_tiny_reference_group_has_no_fake_z_score(self):
        rows = {(1990, i): (1, 8) for i in range(10)}
        self.assertEqual(index._standardize({1990: 16}, rows), {})
        self.assertEqual(index._standardize({1990: 16}, {(1990, i): (i, 8) for i in range(9)}), {})


class IndexSignals(unittest.TestCase):
    def test_pace_pairs_separate_lengths_and_uses_only_best_windows(self):
        db = self.enterContext(closing(sqlite3.connect(":memory:")))
        db.execute("""CREATE TABLE pace_windows (
            year,round,race,driver_ref,length,start,end,gain_pct,gain_ms,
            faster_laps,pit_unknown,windows,kind)""")
        # Insert the longer series first. One driver lacks a 10-lap run.
        for length in (10, 5):
            for car in range(6 if length == 10 else 7):
                db.execute("INSERT INTO pace_windows VALUES (2000,1,'GP',?,?,3,?,?,0,0,0,7,'best')",
                           (str(car), length, 2 + length, car * 0.1))
        db.execute("INSERT INTO pace_windows VALUES (2000,1,'GP','5',5,4,8,-90,0,0,0,7,'worst')")
        pace = index._pace(db)
        self.assertEqual(len(pace), 6)
        self.assertNotIn((2000, "6"), pace)
        best, rows = pace[2000, "5"][0]
        self.assertEqual([detail[4] - detail[3] + 1 for _, detail in rows], [5, 10])
        self.assertGreater(best, pace[2000, "4"][0][0])
        self.assertGreater(best, 0)
        self.assertLess(pace[2000, "0"][0][0], 0)

    def test_constructor_rank_excludes_the_whole_held_out_fold(self):
        corrected = {(2000, 0, t): 50 for t in range(5)}
        # Three stronger teams determine fourth place even without a finisher
        # in the held-out GP. A fifth constructor has too few training rows.
        train = [(2000, r, team, "d", value, 50, value - 50)
                 for team, value in enumerate((53, 52, 51, 50, 100))
                 for r in (2, 3, 4) if not (team == 4 and r == 4)]
        for actual in (0, 100):
            held = [(2000, r, 3, "d", actual, 50, actual - 50) for r in (1, 6)]
            ranks = index._constructor_ranks(train + held, corrected)
            self.assertEqual(ranks[2000, 0, 3], 4)
            self.assertNotIn((2000, 0, 4), ranks)

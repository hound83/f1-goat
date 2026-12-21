import unittest

from f1goat.teammates import teammates


def entry(car, times, team="A"):
    return dict(car_number=car, name=f"Driver {car}", team=team,
                qualifying_ms=times, laps=[])


class TeammateTests(unittest.TestCase):
    def test_only_match_identical_sessions_and_keep_positions(self):
        a, b = entry(1, [900, 850, 820]), entry(2, [890, 900, None])
        a.update(qualifying_position=1, grid_order=7, finish_position=3)
        result, = teammates(dict(id="test", drivers=[a, b, entry(3, None, "B")]), 1)
        self.assertEqual(result["driver"]["qualifying_position"], 1)
        self.assertEqual(result["driver"]["grid_order"], 7)
        self.assertEqual(result["driver"]["finish_position"], 3)
        self.assertEqual(result["teammate"]["name"], "Driver 2")
        self.assertEqual([q["gain_ms"] for q in result["qualifying"]], [-10, 50, None])
        self.assertIsNone(result["pace"])

    def test_retirement_and_pit_exclusion(self):
        a, b = entry(1, [900]), entry(2, [1000])
        a["laps"] = [[i, 900, 1, 0, 0] for i in range(1, 5)]
        b["laps"] = [[1, 1100, 2, 0, 0], [2, 1000, 2, 0, 0], [3, 1500, 2, 1, 0]]
        result, = teammates(dict(id="test", drivers=[a, b]), 1, start=2)
        self.assertIsNone(result["teammate"]["finish_position"])
        q, = result["qualifying"]
        self.assertEqual((q["session"], q["gain_pct"]), ("Q", 10))
        p = result["pace"]
        self.assertEqual((p["valid_laps"], p["dropped_laps"], p["gain_ms"]), (1, 2, 100))
        self.assertNotIn("laps", p)

    def test_multiple_peers_missing_times_and_ties(self):
        a, b, c = entry(1, [1000]), entry(2, None), entry(3, [1000])
        a["laps"] = [[1, 800, 1, 0, 0]]
        first, second = teammates(dict(id="test", drivers=[a, b, c]), 1)
        self.assertIsNone(first["qualifying"][0]["gain_ms"])
        self.assertIsNone(first["pace"]["gain_ms"])
        self.assertEqual(second["qualifying"][0]["gain_ms"], 0)

    def test_unknown_teams_are_not_matched(self):
        race = dict(id="test", drivers=[entry(1, [], None), entry(2, [], None)])
        self.assertEqual(teammates(race, 1), [])
        with self.assertRaises(ValueError):
            teammates(race, 3)

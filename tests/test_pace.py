import unittest

from f1goat.pace import compare


def example():
    return {"id": "test", "drivers": [
        {"car_number": 1, "laps": [
            [1, 1000, 1, 0, 0], [2, 1100, 2, 0, 0], [3, 900, 2, 0, 0],
            [4, 1500, 2, 1, 0], [5, 1300, 2, 0, 1],
        ]},
        {"car_number": 2, "laps": [
            [1, 1500, 2, 0, 0], [2, 1000, 1, 0, 0], [3, 900, 1, 1, 0],
            [4, 1600, 1, 0, 1], [5, 1200, 1, 0, 0],
        ]},
        {"car_number": 3, "laps": [
            [1, 1200, 3, 0, 0], [2, 1500, 3, 0, 0], [3, 900, 3, 0, 0],
        ]},
    ]}


class CompareTests(unittest.TestCase):
    def test_best_other_reselected_each_lap(self):
        x = compare(example(), 1, 1, 3)
        self.assertEqual([r["reference_car"] for r in x["laps"]], [3, 2, 3])
        self.assertEqual(x["valid_laps"], 3)
        self.assertEqual(x["faster_laps"], 1)
        self.assertEqual(x["gain_ms"], 100)
        self.assertAlmostEqual(x["gain_pct"], 100 * 100 / 3100)
        self.assertEqual(x["laps"][1]["gain_ms"], -100)

    def test_pit_in_and_out_of_either_car(self):
        x = compare(example(), 1, 1, 5, rival=2)
        self.assertEqual(x["valid_laps"], 2)
        self.assertEqual(x["dropped_laps"], 3)
        self.assertEqual(x["driver_ms"], 2100)
        self.assertEqual(x["reference_ms"], 2500)
        self.assertEqual(x["gain_pct"], 16)
        self.assertEqual(x["laps"][2]["excluded_reason"], "reference_pit")
        self.assertIn("pit_out", x["laps"][4]["flags"])
        y = compare(example(), 1, 3, 5, 2, exclude_pits=False)
        self.assertEqual(y["valid_laps"], 3)
        self.assertIn("reference_pit_in", y["laps"][0]["flags"])

    def test_retirement_never_falls_back_to_field(self):
        x = compare(example(), 1, 4, 5, rival=3, exclude_pits=False)
        self.assertEqual(x["valid_laps"], 0)
        self.assertIsNone(x["gain_ms"])
        self.assertIsNone(x["gain_pct"])
        self.assertEqual(x["laps"][1]["excluded_reason"], "reference_missing")
        self.assertEqual(compare(example(), 1, 5, 5, exclude_pits=False)["gain_ms"], -100)

    def test_invalid_times_and_unknown_status(self):
        race = example()
        race["drivers"][0]["laps"][0][1] = None
        race["drivers"][1]["laps"][1][3] = None
        x = compare(race, 1, 1, 2)
        self.assertEqual(x["valid_laps"], 1)
        self.assertEqual(x["laps"][0]["excluded_reason"], "driver_invalid_time")
        self.assertIn("reference_pit_unknown", x["laps"][1]["flags"])

    def test_invalid_selection_and_duplicate_timing(self):
        for args in [(1, 2, 1), (1, 1, 6), (1, 1, 2, 1), (99, 1, 1)]:
            with self.assertRaises(ValueError):
                compare(example(), *args)
        race = example()
        race["drivers"][0]["laps"].append([2, 800, 1, 0, 0])
        with self.assertRaises(ValueError):
            compare(race, 1, 1, 2)

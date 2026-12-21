import sqlite3
import unittest

from f1goat.index_quali import _pairs, _scale, qualify


class IndexQualifyingTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE races(raceId, year, round, name);
            CREATE TABLE drivers(driverId, driverRef);
            CREATE TABLE qualifying_combined(raceId,driverId,constructorId,number,q1,q2,q3);
            INSERT INTO races VALUES (1,1961,1,'Grand Prix'),(2,1961,2,'Next GP'),
                                     (3,1961,3,'Indianapolis 500'),(4,1970,1,'Other era');
            INSERT INTO drivers VALUES (1,'a'),(2,'b'),(3,'c'),(4,'d'),(5,'e');
        """)

    def add(self, race, driver, q1, q2=None, q3=None, team=1):
        self.db.execute("INSERT INTO qualifying_combined VALUES (?,?,?,?,?,?,?)",
                        (race, driver, team, driver, q1, q2, q3))

    def test_multi_car_last_shared_stage_and_equal_race_weight(self):
        self.add(1, 1, "1:19.200", "1:19.600", "1:18.000")
        self.add(1, 2, "1:19.000", "1:20.400")
        self.add(1, 3, "1:20.800")
        self.add(2, 1, "1:20.400")
        self.add(2, 2, "1:19.600")
        self.assertEqual([x[-1] for x in _pairs(self.db)], [0.5, 0.5, 0.5, 1])
        a = qualify(self.db)[1961, 'a']
        self.assertEqual(a["n"], 2)
        self.assertEqual(a["opponents"], ['b', 'c'])
        self.assertAlmostEqual(a["gap"], ((1 + 2) / 2 - 1) / 2)

    def test_no_indianapolis_bad_times_or_unrelated_sessions(self):
        for race in (1, 3):
            self.add(race, 1, "1:20.000")
        self.add(3, 2, "1:19.900")
        self.add(1, 2, "0:00.000", "1:19.000")
        self.add(1, 3, "invalid")
        self.add(1, 4, "1:20.100", team=2)
        self.add(1, 5, "12:45.120")
        self.assertEqual(qualify(self.db), {})

    def test_era_scaling_sign_clipping_and_no_cross_era_rescaling(self):
        for race in (1, 2):
            self.add(race, 1, "1:19.600")
            self.add(race, 2, "1:20.400")
        self.add(1, 3, "1:16.000", team=2)
        self.add(1, 4, "1:24.000", team=2)
        before = qualify(self.db)
        self.assertAlmostEqual(before[1961, "c"]["gap"], 10)
        self.assertAlmostEqual(before[1961, "c"]["value"], 3.5 * 9 / 26)
        self.assertAlmostEqual(before[1961, "c"]["value"], -before[1961, "d"]["value"])
        self.add(4, 3, "1:17.000")
        self.add(4, 4, "1:23.000")
        # New duels on a disconnected pair cannot rescale the first pair.
        self.assertAlmostEqual(before[1961, "a"]["value"], qualify(self.db)[1961, "a"]["value"])
        self.assertEqual(_scale([(0, 1)]), 0.1)
        self.assertEqual(_scale([(2, 0.1), (2, 0.1), (1, 1)]), 1)

    def test_engine_subgroups_and_homogeneous_fallback(self):
        self.db.executescript("""
            CREATE TABLE f1db_driver_links(id,driverId);
            CREATE TABLE f1db_races_qualifying_results(year,round,driverId,driverNumber,engineManufacturerId);
            INSERT INTO f1db_driver_links VALUES ('a',1),('b',2),('c',3),('d',4);
            INSERT INTO f1db_races_qualifying_results VALUES
                (1961,1,'a',1,'x'),(1961,1,'b',2,'x'),(1961,1,'c',3,'y'),(1961,1,'d',4,'y'),
                (1961,2,'a',11,'x'),(1961,2,'b',2,'x');
        """)
        for i in range(1, 5):
            self.add(1, i, "1:20.000")
        for i in (1, 2):
            self.add(2, i, "1:20.000")
        values = qualify(self.db)
        self.assertEqual(values[1961, "a"]["opponents"], ["b"])
        self.assertEqual(values[1961, "a"]["n"], 2)
        self.assertEqual(values[1961, "c"]["opponents"], ["d"])
        self.assertEqual(values[1961, "c"]["value"], 0)

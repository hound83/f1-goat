import hashlib
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from f1goat import supplement


class SupplementTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE drivers(driverId INTEGER,dob TEXT,forename TEXT,surname TEXT);
            CREATE TABLE races(raceId INTEGER,year INTEGER,round INTEGER,date TEXT);
            CREATE TABLE qualifying(raceId INTEGER,driverId INTEGER,constructorId INTEGER,
                number INTEGER,position INTEGER,q1 TEXT,q2 TEXT,q3 TEXT);
            CREATE TABLE results(raceId INTEGER,driverId INTEGER,constructorId INTEGER,number INTEGER);
            CREATE TABLE f1db_drivers(id TEXT,dateOfBirth TEXT,firstName TEXT,lastName TEXT);
            CREATE TABLE f1db_races(id INTEGER,year INTEGER,round INTEGER,date TEXT);
            CREATE TABLE f1db_races_qualifying_results(raceId INTEGER,year INTEGER,round INTEGER,
                driverId TEXT,driverNumber INTEGER,positionNumber INTEGER,timeMillis INTEGER,
                q1Millis INTEGER,q2Millis INTEGER,q3Millis INTEGER);
            INSERT INTO races VALUES (42,1993,2,'1993-03-01');
            INSERT INTO drivers VALUES (7,'1962-01-01','Anna','Prado');
            INSERT INTO results VALUES (42,7,9,0);
            INSERT INTO f1db_races VALUES (65,1993,2,'1993-03-01');
            INSERT INTO f1db_drivers VALUES ('a','1962-01-01','Anna','Prádo');
            INSERT INTO f1db_races_qualifying_results VALUES
                (65,1993,2,'a',0,1,83002,NULL,NULL,NULL);
        """)

    def test_driver_number_zero_and_different_local_keys(self):
        report = supplement._combine(self.db)
        self.assertEqual((report["added"], report["races_with_times"]), (1, 1))
        row = self.db.execute("SELECT * FROM qualifying_combined").fetchone()
        self.assertEqual(row, (42, 7, 9, 0, 1, "1:23.002", None, None, "F1DB"))

    def test_existing_time_has_priority(self):
        self.db.execute("INSERT INTO qualifying VALUES (42,7,9,0,1,'1:24.000',NULL,NULL)")
        report = supplement._combine(self.db)
        self.assertEqual((report["added"], report["filled"]), (0, 0))
        result = self.db.execute("SELECT q1,source FROM qualifying_combined").fetchall()
        self.assertEqual(result, [("1:24.000", "archive")])

    def test_fill_only_if_position_agrees(self):
        self.db.execute("INSERT INTO qualifying VALUES (42,7,9,0,1,NULL,NULL,NULL)")
        self.db.execute("UPDATE f1db_races_qualifying_results SET q1Millis=80000,q2Millis=79988,timeMillis=NULL")
        report = supplement._combine(self.db)
        self.assertEqual((report["added"], report["filled"]), (0, 1))
        times = self.db.execute("SELECT q1,q2 FROM qualifying_combined").fetchall()
        self.assertEqual(times, [("1:20.000", "1:19.988")])
        self.assertIsNone(self.db.execute("SELECT q1 FROM qualifying").fetchone()[0])

    def test_differing_position_keeps_unknown(self):
        self.db.execute("INSERT INTO qualifying VALUES (42,7,9,0,2,NULL,NULL,NULL)")
        self.assertEqual(supplement._combine(self.db)["races_with_times"], 0)

    def test_mismatch_and_ambiguity_do_not_create_rows(self):
        for sql in [
            "UPDATE drivers SET dob='1962-01-02'",
            "UPDATE races SET date='1993-04-03'",
            "UPDATE results SET number=9",
            "INSERT INTO results VALUES (42,7,5,0)",
            "INSERT INTO drivers VALUES (8,'1962-01-01','Anna','Prado')",
            "UPDATE drivers SET surname='Rivera'",
        ]:
            with self.subTest(sql=sql):
                self.db.execute("SAVEPOINT partial")
                self.db.execute(sql)
                self.assertEqual(supplement._combine(self.db)["entries"], 0)
                self.db.execute("ROLLBACK TO partial")
                self.db.execute("RELEASE partial")

    def test_invalid_cached_file_is_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            name = "f1db-test"
            existing = directory / (name + ".csv")
            digest = hashlib.sha256(b"sample").hexdigest()
            with patch.object(supplement, "FILES", {name: digest}):
                with self.assertRaises(FileNotFoundError):
                    supplement.download(directory, offline=True)
                existing.write_bytes(b"sample")
                self.assertEqual(supplement.download(directory, offline=True), directory)
                existing.write_bytes(b"changed")
                with self.assertRaises(ValueError):
                    supplement.download(directory, offline=True)
                self.assertEqual(existing.read_bytes(), b"changed")

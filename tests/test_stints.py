import hashlib
import io
import sqlite3
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from f1goat.stints import REVISION, SHA256, import_stints


FILES = {
    "sessions_2023_2025.csv": (
        b"session_key,session_type,session_name,date_start,meeting_key,circuit_short_name,year,is_cancelled\n"
        b"9141,Race,Race,2023-07-30T13:00:00+00:00,1216,Spa-Francorchamps,2023,False\n"
        b"9636,Race,Race,2024-11-03T15:30:00+00:00,1249,Interlagos,2024,False\n"
    ),
    "stints_2023_2025.csv": (
        b"meeting_key,session_key,stint_number,driver_number,lap_start,lap_end,compound,tyre_age_at_start\n"
        b"1216,9141,1,1,1.0,2.0,SOFT,2\n"
        b"1216,9141,2,1,2.0,4.0,MEDIUM,0\n"
        b"1216,9141,3,1,,,HARD,1\n"
        b"1249,9636,1,1,1.0,0.0,MEDIUM,0\n"
        b"1249,9636,2,1,1.0,3.0,UNKNOWN,\n"
    ),
}


def _race(db, year, number):
    return {
        "id": f"{year}-R{number:02d}", "season": year, "round": number,
        "track": "Spa-Francorchamps" if year == 2023 else "Interlagos",
        "date": "2023-07-30" if year == 2023 else "2024-11-03",
        "drivers": [{"car_number": 1, "laps": [[1], [2], [3]]}],
    }


class SnapshotTest(unittest.TestCase):
    def setUp(self):
        self.cache = Path(self.enterContext(TemporaryDirectory()))
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("CREATE TABLE races (year INTEGER, round INTEGER)")
        self.db.execute("INSERT INTO races VALUES (2022,14),(2023,12),(2024,21),(2026,1)")
        self.enterContext(patch.dict(SHA256, {k: hashlib.sha256(v).hexdigest() for k, v in FILES.items()}))
        self.urlopen = self.enterContext(patch("f1goat.stints.urlopen"))
        self.urlopen.side_effect = [io.BytesIO(b) for b in FILES.values()]

    def test_pinned_download_offline_replay_and_nulls(self):
        expected = dict(races=2, tyre_laps=5, compounds=2, ages=2, ambiguous_laps=1)
        for offline in (False, True):
            self.assertEqual(import_stints(self.db, self.cache, _race, offline=offline), expected)
        self.assertEqual(self.urlopen.call_count, 2)
        self.assertIn(REVISION, self.urlopen.call_args.args[0].full_url)
        metadata = self.db.execute("SELECT dataset, rows FROM sources ORDER BY dataset").fetchall()
        self.assertEqual(metadata, [("openf1_sessions", 2), ("openf1_stints", 5)])
        rows = self.db.execute("SELECT * FROM tyres ORDER BY race_id, lap").fetchall()
        self.assertEqual(rows[:2], [
            ("2023-R12", 1, 1, 9141, 1, "SOFT", 2),
            ("2023-R12", 1, 3, 9141, 2, "MEDIUM", 1),
        ])
        self.assertEqual(rows[2], ("2024-R21", 1, 1, 9636, 2, None, None))

    def test_missing_and_modified_files_fail_offline(self):
        with self.assertRaises(FileNotFoundError):
            import_stints(self.db, self.cache, _race, offline=True)
        (self.cache / "sessions_2023_2025.csv").write_bytes(b"edited")
        with self.assertRaises(ValueError):
            import_stints(self.db, self.cache, _race, offline=True)
        self.urlopen.assert_not_called()

    def test_wrong_venue_rolls_back_previous_races(self):
        import_stints(self.db, self.cache, _race)
        self.db.execute("UPDATE tyres SET compound='WET' WHERE race_id='2023-R12'")

        def incorrect(db, year, number):
            return dict(_race(db, year, number), track="Spa-Francorchamps")

        with self.assertRaises(ValueError):
            import_stints(self.db, self.cache, incorrect, offline=True)
        self.assertEqual(self.db.execute("SELECT count(*) FROM tyres WHERE compound='WET'").fetchone(), (2,))
        self.assertTrue(self.db.in_transaction)

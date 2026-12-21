import hashlib
import io
import json
import sqlite3
import unittest
import zipfile
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from f1goat import bulk


def snapshot():
    return {
        "season": "year,id\n1950,1\n2024,2\n",
        "round": 'id,season_id,name\n10,1,"A, B"\n11,2,C\n',
        "driver": "id,reference,surname\n12,driver_1,Pérez\n13,driver_2,Test\n",
        "team": "id,name\n14,Demo\n",
        "teamdriver": "id,team_id,driver_id\n15,14,12\n16,14,13\n",
        "roundentry": "id,round_id,team_driver_id,car_number\n17,10,15,04\n18,10,16,04\n",
        "session": "id,round_id,type\n19,10,R\n20,10,Q1\n",
        "sessionentry": "id,session_id,round_entry_id,position\n21,19,17,1\n22,19,18,\n",
        "lap": "id,session_entry_id,number,time\n23,21,1,00:01:07.090\n24,21,2,00:01:05.001\n",
        "pitstop": "id,session_entry_id,lap_id\n25,21,23\n",
        "futuretable": "id,new_col\n",
    }


def make_zip(path, contents):
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as out:
        for key, csv in contents.items():
            out.writestr(f"formula_one_{key}.csv", csv.encode("utf-8-sig"))


class BulkTest(unittest.TestCase):
    def setUp(self):
        self.dir = Path(self.enterContext(TemporaryDirectory()))
        self.path = self.dir / "dump.zip"
        self.db = self.enterContext(closing(sqlite3.connect(":memory:")))
        make_zip(self.path, snapshot())

    def test_import_and_refresh_from_folder(self):
        counts = bulk.populate(self.db, self.path)
        self.assertEqual(len(counts), len(snapshot()))
        self.assertEqual(counts["ergast_lap"], 2)
        self.assertEqual(counts["ergast_futuretable"], 0)
        rows = self.db.execute("""
            SELECT d.surname, e.car_number, s.position
            FROM ergast_sessionentry s
            JOIN ergast_roundentry e ON e.id = s.round_entry_id
            JOIN ergast_teamdriver t ON t.id = e.team_driver_id
            JOIN ergast_driver d ON d.id = t.driver_id
            ORDER BY s.id
        """).fetchall()
        self.assertEqual(rows, [("Pérez", "04", "1"), ("Test", "04", None)])
        self.assertEqual(self.db.execute("SELECT name FROM ergast_round WHERE id='10'").fetchone(), ("A, B",))
        revised = snapshot()
        del revised["futuretable"]
        revised["season"] = "year,id,source\n1950,1,test\n"
        for key, text in revised.items():
            (self.dir / f"formula_one_{key}.csv").write_text(text, encoding="utf-8")
        bulk.populate(self.db, self.dir)
        self.assertEqual(self.db.execute("SELECT * FROM ergast_season").fetchall(), [("1950", "1", "test")])
        self.assertIsNone(self.db.execute("SELECT name FROM sqlite_master WHERE name='ergast_futuretable'").fetchone())
        self.assertEqual(self.db.execute("SELECT count(*) FROM jolpica_inventory").fetchone()[0], len(revised))

    def test_rollback_of_invalid_refresh_preserves_outer_transaction(self):
        bulk.populate(self.db, self.path)
        self.db.execute("BEGIN")
        self.db.execute("CREATE TABLE unrelated (id INTEGER)")
        for contents in ("id,name\n1,too,many\n", 'id,"foo"""\n1,ok\n', "id,ID\n1,1\n", "id\n"):
            make_zip(self.path, dict(snapshot(), team=contents))
            with self.assertRaises(ValueError):
                bulk.populate(self.db, self.path)
            self.assertTrue(self.db.in_transaction)
            self.assertEqual(self.db.execute("SELECT * FROM ergast_team").fetchall(), [("14", "Demo")])
            self.assertEqual(self.db.execute("SELECT * FROM unrelated").fetchall(), [])

    def test_bad_zip_or_incomplete_snapshot(self):
        self.path.write_bytes(b"not zipped")
        with self.assertRaises(ValueError):
            bulk.populate(self.db, self.path)
        make_zip(self.path, {"session": "id\n1\n"})
        with self.assertRaisesRegex(ValueError, "Ontbrekende"):
            bulk.populate(self.db, self.path)
        self.assertFalse(self.db.in_transaction)

    @patch.object(bulk, "urlopen")
    def test_download_checks_delayed_archive_and_reuses_it(self, http):
        data = self.path.read_bytes()
        info = {"file_hash": hashlib.sha256(data).hexdigest(), "file_size": len(data)}
        metadata = json.dumps({"delayed_dumps": {"csv": info}}).encode()
        http.side_effect = [io.BytesIO(metadata), io.BytesIO(data), io.BytesIO(metadata),
                            io.BytesIO(metadata), io.BytesIO(b"x" * len(data))]
        target = self.dir / "cache" / "data.zip"
        self.assertEqual(bulk.download(target), info)
        self.assertEqual(http.call_args.args[0].full_url, bulk.DELAYED)
        self.assertEqual(target.read_bytes(), data)
        self.assertEqual(bulk.download(target), info)
        self.assertEqual(http.call_count, 3)
        target.write_bytes(b"previous")
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            bulk.download(target)
        self.assertEqual(target.read_bytes(), b"previous")
        self.assertEqual(list(target.parent.iterdir()), [target])

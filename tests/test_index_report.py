import csv
import json
import re
import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

from f1goat import index, index_report


class Reports(unittest.TestCase):
    def test_safely_embed_source_text(self):
        raw = ["</script><script>", "Coureur & constructeur"]
        escaped = index_report._safe(raw)
        self.assertNotIn("<", escaped)
        self.assertEqual(json.loads(escaped), raw)

    def test_invalid_controls(self):
        for weights, form in [([1, 2], .4), ([1, 1, -1, 1], .4),
                              ([1, 1, float("nan"), 1], .4), ([1, 1, 1, 1], 2)]:
            with self.assertRaises(ValueError):
                index.score({}, weights, form)

    @unittest.skipUnless(Path("data/f1.sqlite").exists(), "Volledige database vereist")
    def test_database_to_reports(self):
        with tempfile.TemporaryDirectory() as work:
            page = Path(work) / "index.html"
            table = Path(work) / "ranking.csv"
            with closing(sqlite3.connect("file:data/f1.sqlite?mode=ro", uri=True)) as db:
                data = index.compute(db)
                index_report.export(db, data, page)
            index_report.csv_export(data, table)
            markup = page.read_text(encoding="utf-8")
            self.assertNotRegex(markup,r"%%[A-Z_]+%%")
            scores = json.loads(re.search('id="scores">(.+?)</script>', markup)[1])
            archive = json.loads(re.search('id="data">(.+?)</script>', markup)[1])
            self.assertEqual(len(archive), 1172)
            self.assertEqual(len(scores["drivers"]), 867)
            self.assertEqual(scores["races"], 1161)
            self.assertEqual(scores["max_points"], 10000)
            profiles = {d["ref"]: d for d in scores["drivers"]}
            for d in scores["drivers"]:
                self.assertGreaterEqual(d["timed_gps"],d["n"]["peak"])
                if d["seasons"] and d["seasons"][-1][0]<1982:
                    self.assertEqual(d["timed_gps"],0)
                    self.assertIsNone(d["parts"]["peak"])
            with table.open(encoding="utf-8-sig", newline="") as src:
                rows = list(csv.DictReader(src, delimiter=";"))
            ranks = index.rank(scores["drivers"], index.WEIGHTS["basis"])
            self.assertEqual(len(rows), len(ranks))
            self.assertEqual(len(ranks), 189)
            for row, (ref, score) in zip(rows,ranks,strict=True):
                self.assertEqual(row["driverRef"],ref)
                self.assertEqual(int(row["GP's met rondetijden"]),profiles[ref]["timed_gps"])
                self.assertAlmostEqual(float(row["Cijfer op 10"].replace(",",".")),score/1000,delta=.00051)
                self.assertAlmostEqual(float(row["Index"].replace(",",".")),score,delta=.00051)
            for weights in index.WEIGHTS.values():
                self.assertEqual(len(index.rank(scores["drivers"],weights)),len(rows))

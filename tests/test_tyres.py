import io
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from f1goat.tyres import fetch_stints, tyre_rows, verified_stints


RACE = {
    "openf1_session_key": 123,
    "drivers": [{"car_number": 1, "laps": [[i, 90000, 1, 0, 0] for i in (1, 3, 4, 5)]}],
}
STINT = {
    "session_key": 123, "driver_number": 1, "stint_number": 1,
    "lap_start": 1, "lap_end": 3, "compound": "SOFT", "tyre_age_at_start": 3,
}
SPA = {
    "year": 2023, "session_type": "Race", "session_name": "Race", "session_key": 9141,
    "country_code": "BEL", "circuit_short_name": "Spa-Francorchamps", "meeting_key": 1216,
    "date_start": "2023-07-30T13:00:00+00:00", "gmt_offset": "02:00:00",
}
BRAZIL = dict(SPA, year=2024, session_key=9636, meeting_key=1249, country_code="BRA",
              circuit_short_name="Interlagos", date_start="2024-11-03T15:30:00+00:00", gmt_offset="-03:00:00")


def _response(rows):
    return io.BytesIO(json.dumps(rows).encode())


class TyresTest(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("f1goat.tyres._throttle"))

    def test_only_recorded_laps_and_age_at_lap_start(self):
        second = dict(STINT, stint_number=2, lap_start=4, lap_end=8, compound="HARD", tyre_age_at_start=0)
        rows = tyre_rows(RACE, [second, dict(STINT, driver_number=11), STINT])
        self.assertEqual(rows, [
            (1, 1, 1, "SOFT", 3), (1, 3, 1, "SOFT", 5),
            (1, 4, 2, "HARD", 0), (1, 5, 2, "HARD", 1),
        ])

    def test_no_invented_values(self):
        self.assertEqual(tyre_rows(RACE, [dict(STINT, lap_end=None)]), [])
        self.assertEqual(tyre_rows(RACE, [dict(STINT, lap_start=None)]), [])
        unknown = dict(STINT, tyre_age_at_start=None, compound="UNKNOWN")
        self.assertEqual(tyre_rows(RACE, [unknown]), [(1, 1, 1, None, None), (1, 3, 1, None, None)])

    def test_session_and_stint_conflicts(self):
        other = dict(STINT, session_key=456)
        with self.assertRaises(ValueError):
            tyre_rows(RACE, [other])
        with self.assertRaises(ValueError):
            tyre_rows({"drivers": []}, [STINT, other])
        with self.assertRaises(ValueError):
            tyre_rows(RACE, [STINT, dict(STINT, stint_number=2, lap_start=3)])

    @patch("f1goat.tyres.urlopen")
    def test_cache_hit_and_session_validation(self, urlopen):
        urlopen.return_value = io.BytesIO(json.dumps([STINT]).encode())
        with TemporaryDirectory() as tmp:
            cache = Path(tmp) / "cache"
            for _ in range(2):
                self.assertEqual(fetch_stints(123, cache), [STINT])
            urlopen.assert_called_once()
            self.assertEqual(urlopen.call_args.args[0].full_url, "https://api.openf1.org/v1/stints?session_key=123")
            next(cache.iterdir()).write_text(json.dumps([dict(STINT, session_key=456)]))
            with self.assertRaises(ValueError):
                fetch_stints(123, cache)

    @patch("f1goat.tyres.urlopen")
    def test_wrong_session_and_empty_data_never_cached(self, urlopen):
        urlopen.side_effect = [io.BytesIO(json.dumps([STINT]).encode()), io.BytesIO(b"[]")]
        with TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                fetch_stints(456, Path(tmp))
            self.assertEqual(fetch_stints(456, Path(tmp)), [])
            self.assertEqual(list(Path(tmp).iterdir()), [])

    @patch("f1goat.tyres.urlopen")
    def test_examples_and_jolpica_ids_share_the_cache(self, urlopen):
        for session, number, circuit in [
            (SPA, 12, "Circuit de Spa-Francorchamps"),
            (BRAZIL, 21, "Autódromo José Carlos Pace"),
        ]:
            year, key = session["year"], session["session_key"]
            stint = dict(STINT, meeting_key=session["meeting_key"], session_key=key)
            urlopen.side_effect = [_response([session]), _response([stint])]
            with self.subTest(key=key), TemporaryDirectory() as tmp:
                sample = {"id": f"{year}-{session['country_code']}", "track": session["circuit_short_name"]}
                bulk = {"id": f"{year}-R{number}", "season": year, "round": number,
                        "track": circuit, "date": session["date_start"][:10]}
                for race in (sample, bulk):
                    self.assertEqual(verified_stints(race, Path(tmp)), (key, [stint]))
                self.assertIn(f"sessions?session_name=Race&year={year}", urlopen.call_args_list[-2].args[0].full_url)

    @patch("f1goat.tyres.urlopen")
    def test_round_fallback_skips_cancelled_events_and_sorts(self, urlopen):
        first = dict(SPA, session_key=100, circuit_short_name="Sakhir", date_start="2023-03-05T15:00:00+00:00")
        cancelled = dict(first, is_cancelled=True, session_key=101)
        urlopen.side_effect = [_response([SPA, cancelled, first]), _response([])]
        with TemporaryDirectory() as tmp:
            race = {"id": "2023-R02", "track": "Circuit de Spa-Francorchamps"}
            self.assertEqual(verified_stints(race, Path(tmp)), (9141, []))
            with self.assertRaises(ValueError):
                verified_stints(dict(race, id="2023-R01"), Path(tmp))

    @patch("f1goat.tyres.urlopen")
    def test_las_vegas_date_in_utc_and_local_calendar(self, urlopen):
        vegas = dict(SPA, session_key=9189, country_code="USA", circuit_short_name="Las Vegas",
                     date_start="2023-11-19T06:00:00+00:00", gmt_offset="-08:00:00")
        urlopen.side_effect = [_response([vegas]), _response([]), _response([])]
        with TemporaryDirectory() as tmp:
            for date in ("2023-11-18", "2023-11-19"):
                race = {"id": "2023-R21", "track": "Las Vegas Strip Street Circuit", "date": date}
                self.assertEqual(verified_stints(race, Path(tmp)), (9189, []))

    @patch("f1goat.tyres.urlopen")
    def test_invalid_calendar_and_ambiguous_match_fail_closed(self, urlopen):
        race = {"id": "2023-BEL", "track": "Spa-Francorchamps"}
        cases = [
            [dict(SPA, session_name="Sprint")], [dict(SPA, year=2024)],
            [dict(SPA, is_cancelled=True)], [SPA, dict(SPA, session_key=2)],
            [dict(SPA, country_code="BRA")],
        ]
        for sessions in cases:
            with self.subTest(sessions=sessions), TemporaryDirectory() as tmp:
                urlopen.side_effect = [_response(sessions)]
                with self.assertRaises(ValueError):
                    verified_stints(race, Path(tmp))

    @patch("f1goat.tyres.urlopen")
    def test_wrong_date_season_round_session_meeting(self, urlopen):
        race = {"id": "2023-R12", "track": "Spa-Francorchamps", "date": "2023-07-30"}
        urlopen.side_effect = [_response([SPA]), _response([dict(STINT, session_key=9141, meeting_key=5)])]
        with TemporaryDirectory() as tmp:
            for mismatch in [dict(season=2024), dict(round=13), dict(openf1_session_key=1),
                             dict(track="Interlagos"), dict(date="2023-07-29"), {}]:
                with self.subTest(mismatch=mismatch), self.assertRaises(ValueError):
                    verified_stints(dict(race, **mismatch), Path(tmp))
            self.assertEqual(urlopen.call_count, 2)

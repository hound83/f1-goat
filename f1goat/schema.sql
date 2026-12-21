-- Historical shared entries stay in results, identified by resultId.
CREATE UNIQUE INDEX race_ix ON races(raceId);
CREATE UNIQUE INDEX calendar_ix ON races(year, round);
CREATE UNIQUE INDEX driver_ix ON drivers(driverId);
CREATE UNIQUE INDEX team_ix ON constructors(constructorId);
CREATE UNIQUE INDEX result_ix ON results(resultId);
CREATE INDEX result_driver_ix ON results(raceId, driverId);
CREATE INDEX lap_ix ON lap_times(raceId, driverId, lap);
CREATE INDEX pit_ix ON pit_stops(raceId, driverId, lap);
CREATE INDEX q_ix ON qualifying(raceId, driverId);

-- Repeated identical rows count only once. Contradictions are kept in the source
-- table and excluded from pace calculations.
CREATE VIEW timing AS
SELECT raceId, driverId, lap, min(milliseconds) AS time_ms,
       CASE WHEN min(position)=max(position) THEN min(position) END AS position
FROM lap_times GROUP BY raceId, driverId, lap
HAVING min(milliseconds)>0 AND min(milliseconds)=max(milliseconds);

CREATE VIEW events AS
WITH msg AS (
  SELECT Race, 'SC' AS kind, Deployed AS start_lap, Retreated AS end_lap FROM safety_cars
  UNION ALL SELECT Race, 'VSC', Deployed, Retreated FROM virtual_safety_cars
  UNION ALL SELECT Race, 'RED', Lap, Lap + 1 FROM red_flags
)
SELECT r.raceId, msg.*
FROM msg LEFT JOIN races r ON
   r.year || ' ' || r.name = CASE msg.Race WHEN '2022 Brazilian Grand Prix'
                               THEN '2022 São Paulo Grand Prix' ELSE msg.Race END;

CREATE VIEW coverage AS
WITH finishes AS (SELECT raceId, count(*) AS entries FROM results GROUP BY raceId),
     q AS (SELECT raceId, count(*) AS q_rows FROM qualifying_combined
           WHERE coalesce(q1,q2,q3) IS NOT NULL GROUP BY raceId),
     t AS (SELECT raceId, count(*) AS lap_rows FROM timing GROUP BY raceId),
     p AS (SELECT raceId, count(*) AS pit_rows FROM pit_stops GROUP BY raceId),
     b AS (SELECT race_id, count(compound) AS tyre_rows FROM tyres GROUP BY race_id)
SELECT r.raceId, r.year, r.round, r.name, r.date, f.entries,
       coalesce(q_rows,0) AS qualifying_times, coalesce(lap_rows,0) AS timed_laps,
       coalesce(pit_rows,0) AS stops, coalesce(tyre_rows,0) AS tyre_laps
FROM races r LEFT JOIN finishes f USING (raceId)
LEFT JOIN q USING (raceId) LEFT JOIN t USING (raceId) LEFT JOIN p USING (raceId)
LEFT JOIN b ON b.race_id=printf('%d-R%02d',r.year,r.round);

CREATE TABLE tyres (
    race_id TEXT NOT NULL, car_number INTEGER NOT NULL, lap INTEGER NOT NULL,
    session_key INTEGER NOT NULL, stint INTEGER NOT NULL, compound TEXT,
    age_at_lap_start INTEGER, PRIMARY KEY (race_id,car_number,lap)
);

-- A static reclassification: remove only the winning teammate. No resimulation.
CREATE VIEW second_car AS
WITH winners AS (
  SELECT raceId, constructorId, driverId, number FROM results
  WHERE position=1 AND positionText='1'
  GROUP BY raceId HAVING count(*)=1
)
SELECT r.year, r.round, r.name, d.driverRef AS driver, c.name AS team, e.positionText,
       w.driverRef AS winning_teammate,
       CASE WHEN e.position=1 AND e.positionText='1' THEN 1 ELSE 0 END AS won,
       CASE WHEN e.position=2 AND e.positionText='2' AND w.driverId IS NOT NULL
            THEN 1 ELSE 0 END AS inherited_win
FROM results e JOIN races r USING (raceId) JOIN constructors c USING (constructorId)
JOIN drivers d USING (driverId)
LEFT JOIN winners a ON a.raceId=e.raceId AND a.constructorId=e.constructorId
             AND a.driverId<>e.driverId AND a.number<>e.number
LEFT JOIN drivers w ON w.driverId=a.driverId;

-- Differences may include post-race penalties, shortened races or timing errors.
CREATE VIEW timing_audit AS
WITH totals AS (
  SELECT raceId,driverId,count(*) AS observed_laps,sum(time_ms) AS observed_ms
  FROM timing GROUP BY raceId,driverId
)
SELECT r.year, r.round, r.name, d.driverRef, e.laps AS official_laps,
       a.observed_laps, e.milliseconds AS official_ms, a.observed_ms,
       e.milliseconds - a.observed_ms AS difference_ms
FROM results e JOIN races r USING (raceId) JOIN drivers d USING (driverId)
LEFT JOIN totals a USING (raceId,driverId) WHERE e.position=1 AND e.positionText='1';

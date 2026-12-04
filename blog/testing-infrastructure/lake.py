"""The synthetic lake behind the numbers in the post.

    uv run --with duckdb lake.py [directory]

Twelve runs of the fill test on one bench, written into a DuckLake: six with
the device under test on firmware 1.3.2, six on 1.4.0. From 1.4.0 the valve
driver holds a coil at a lower current once it has pulled in. Three tables:

    runs    one row per run: what was tested, with what, built how
    steps   one row per step of the sequence, with its start and end
    ps1     the 24 V actuator supply, sampled at 100 Hz

Then it runs the query the post shows, once per firmware and once across both,
and prints what came back.
"""
import json
import pathlib
import sys
import tempfile

import duckdb

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="lake-"))
root.mkdir(parents=True, exist_ok=True)

con = duckdb.connect()
con.execute("INSTALL ducklake; LOAD ducklake")
con.execute(f"ATTACH 'ducklake:{root / 'catalog.ducklake'}' AS lake (DATA_PATH '{root / 'data'}/')")
con.execute("SELECT setseed(0.412)")

# The runs. The fill valve stays open until the tank reaches 8 bar, so the
# time it takes differs a little from run to run.
con.execute("""
CREATE TABLE lake.runs AS
SELECT 'FILL-' || lpad((400 + n)::VARCHAR, 4, '0')        AS run_id,
       TIMESTAMP '2026-11-16 09:00:00' + n * INTERVAL 26 HOUR AS started,
       'STAND-1'                                          AS bench,
       '7c1d0f3'                                          AS bench_hardware,
       CASE WHEN n <= 4 THEN '9be02d7' ELSE 'a41c9e2' END AS sequence_commit,
       'FC-1 SN 007'                                      AS dut_serial,
       'rev C'                                            AS dut_hardware,
       CASE WHEN n <= 6 THEN '1.3.2' ELSE '1.4.0' END     AS dut_firmware,
       round(17.0 + 3.0 * random(), 2)                    AS open_s
FROM range(1, 13) t(n)
""")

# The steps of each run, as the sequence went through them.
con.execute("""
CREATE TABLE lake.steps AS
WITH t AS (SELECT run_id, started, open_s FROM lake.runs)
SELECT run_id, name,
       started + to_milliseconds((a * 1000)::BIGINT) AS t_start,
       started + to_milliseconds((b * 1000)::BIGINT) AS t_end
FROM t, LATERAL (VALUES
    ('power_on',  0.0,          5.0),
    ('fill',      5.0,          7.0 + open_s),
    ('hold',      7.0 + open_s, 27.0 + open_s),
    ('vent',      27.0 + open_s, 37.0 + open_s),
    ('power_off', 37.0 + open_s, 42.0 + open_s)) s(name, a, b)
""")

# The supply. A coil draws 0.62 A. Firmware 1.4.0 drops it to 0.22 A after
# 200 ms. With no valve open, the driver stage draws 30 mA.
con.execute("""
CREATE TABLE lake.ps1 AS
WITH s AS (
    SELECT r.run_id, r.dut_firmware, r.open_s, i / 100.0 AS t,
           r.started + to_milliseconds(i * 10) AS ts
    FROM lake.runs r, range(0, 6500) x(i)
    WHERE i / 100.0 < 42.0 + r.open_s
), c AS (
    SELECT *, CASE
        WHEN t >= 5.0 AND t < 5.0 + open_s THEN t - 5.0
        WHEN t >= 27.0 + open_s AND t < 35.0 + open_s THEN t - 27.0 - open_s
    END AS since_open
    FROM s
)
SELECT run_id, ts,
       round(24.0 + 0.05 * (random() - 0.5), 3) AS voltage_v,
       round(CASE
           WHEN since_open IS NULL THEN 0.03
           WHEN dut_firmware = '1.4.0' AND since_open >= 0.2 THEN 0.22
           ELSE 0.62 END + 0.012 * (random() - 0.5), 4) AS current_a
FROM c
ORDER BY run_id, ts
""")
con.execute("ALTER TABLE lake.ps1 ADD COLUMN power_w DOUBLE")
con.execute("UPDATE lake.ps1 SET power_w = round(voltage_v * current_a, 4)")

QUERY = """
WITH ps AS (
    SELECT *, epoch(lead(ts) OVER w - ts) AS dt
    FROM lake.ps1
    WINDOW w AS (PARTITION BY run_id ORDER BY ts)
)
SELECT r.run_id,
       round(sum(ps.power_w * ps.dt) / 3600, 3) AS wh
FROM ps
JOIN lake.steps st ON st.run_id = ps.run_id
                  AND ps.ts >= st.t_start AND ps.ts < st.t_end
JOIN lake.runs r   ON r.run_id = ps.run_id
WHERE st.name = 'fill'
  AND ps.current_a > 0.1
  AND r.dut_firmware = ?
GROUP BY r.run_id
ORDER BY r.run_id
"""

COMPARE = """
WITH ps AS (
    SELECT *, epoch(lead(ts) OVER w - ts) AS dt
    FROM lake.ps1
    WINDOW w AS (PARTITION BY run_id ORDER BY ts)
), per_run AS (
    SELECT r.run_id, r.dut_firmware,
           sum(ps.power_w * ps.dt) / 3600 AS wh
    FROM ps
    JOIN lake.steps st ON st.run_id = ps.run_id
                      AND ps.ts >= st.t_start AND ps.ts < st.t_end
    JOIN lake.runs r   ON r.run_id = ps.run_id
    WHERE st.name = 'fill'
      AND ps.current_a > 0.1
    GROUP BY ALL
)
SELECT dut_firmware, count(*) AS runs, round(avg(wh), 3) AS wh
FROM per_run
GROUP BY dut_firmware
ORDER BY dut_firmware
"""

out = {
    "rows": {t: con.execute(f"SELECT count(*) FROM lake.{t}").fetchone()[0] for t in ("runs", "steps", "ps1")},
    "1.3.2": con.execute(QUERY, ["1.3.2"]).fetchall(),
    "1.4.0": con.execute(QUERY, ["1.4.0"]).fetchall(),
    "compare": con.execute(COMPARE).fetchall(),
    "files": len(list((root / "data").rglob("*.parquet"))),
    "snapshots": con.execute("SELECT count(*) FROM ducklake_snapshots('lake')").fetchone()[0],
}
print(json.dumps(out, indent=1))

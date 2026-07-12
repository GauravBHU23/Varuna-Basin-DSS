-- ============================================================
-- Generate Simulated Sensor Data (Last 7 Days)
-- Run after 02_SeedData.sql
-- ============================================================

\c "RiverMonitoringDb";

DO $$
DECLARE
    v_sensor RECORD;
    v_hour   INTEGER;
    v_ph     DOUBLE PRECISION;
    v_do     DOUBLE PRECISION;
    v_tds    DOUBLE PRECISION;
    v_temp   DOUBLE PRECISION;
    v_turb   DOUBLE PRECISION;
    v_bod    DOUBLE PRECISION;
    v_nitrate DOUBLE PRECISION;
    v_phosphate DOUBLE PRECISION;
    v_score  DOUBLE PRECISION;
    v_index  INTEGER;
    v_recorded TIMESTAMP;
BEGIN
    FOR v_sensor IN SELECT "Id", "RiverId" FROM "Sensors" WHERE "Status" = 1 LOOP
        FOR v_hour IN 0..167 LOOP
            v_ph         := 6.5  + random() * 2.5;
            v_do         := 4.0  + random() * 7.0;
            v_tds        := 80   + random() * 500;
            v_temp       := 18   + random() * 14;
            v_turb       := 0.5  + random() * 12;
            v_bod        := 0.5  + random() * 6;
            v_nitrate    := 1.0  + random() * 12;
            v_phosphate  := 0.01 + random() * 0.15;
            v_score      := 45   + random() * 50;
            v_index      := CASE
                                WHEN v_score >= 80 THEN 1
                                WHEN v_score >= 60 THEN 2
                                WHEN v_score >= 40 THEN 3
                                WHEN v_score >= 20 THEN 4
                                ELSE 5
                            END;
            v_recorded   := NOW() - (v_hour || ' hours')::INTERVAL;

            INSERT INTO "WaterQualityRecords" (
                "RiverId", "SensorId", "PH", "DissolvedOxygen", "TDS",
                "Temperature", "Turbidity", "BOD", "Nitrate", "Phosphate",
                "WaterQualityScore", "QualityIndex", "RecordedTime"
            ) VALUES (
                v_sensor."RiverId", v_sensor."Id",
                ROUND(v_ph::NUMERIC, 2), ROUND(v_do::NUMERIC, 2),
                ROUND(v_tds::NUMERIC, 2), ROUND(v_temp::NUMERIC, 2),
                ROUND(v_turb::NUMERIC, 2), ROUND(v_bod::NUMERIC, 2),
                ROUND(v_nitrate::NUMERIC, 2), ROUND(v_phosphate::NUMERIC, 3),
                ROUND(v_score::NUMERIC, 1), v_index, v_recorded
            );
        END LOOP;
    END LOOP;

    RAISE NOTICE 'Sensor data generation complete.';
END $$;

-- Generate some alerts
INSERT INTO "Alerts" ("RiverId", "AlertType", "Severity", "Message", "Parameter", "Value", "Threshold", "IsResolved") VALUES
(1, 'pH Violation',           3, 'pH value 5.8 is below acceptable range (6.5)',         'PH',              5.8,   6.5,  false),
(2, 'Low Dissolved Oxygen',   4, 'DO critically low at 2.1 mg/L – aquatic life at risk', 'DissolvedOxygen', 2.1,   4.0,  false),
(2, 'High Turbidity',         2, 'Turbidity 18 NTU above threshold (10 NTU)',            'Turbidity',       18.0,  10.0, true),
(3, 'High TDS',               2, 'TDS 720 mg/L exceeds safe limit (500 mg/L)',           'TDS',             720.0, 500.0, false),
(4, 'High Temperature',       2, 'Water temperature 36°C – thermal pollution detected',  'Temperature',     36.0,  35.0, true),
(1, 'High BOD',               3, 'BOD 8.5 mg/L indicates high organic pollution',        'BOD',             8.5,   5.0,  false);

-- ============================================================
-- AI River Monitoring DSS - PostgreSQL Schema
-- ============================================================

CREATE DATABASE "RiverMonitoringDb";
\c "RiverMonitoringDb";

-- Users
CREATE TABLE "Users" (
    "Id"           SERIAL PRIMARY KEY,
    "Name"         VARCHAR(100) NOT NULL,
    "Email"        VARCHAR(255) NOT NULL UNIQUE,
    "PasswordHash" TEXT NOT NULL,
    "Role"         INTEGER NOT NULL DEFAULT 3,
    "PhoneNumber"  VARCHAR(20),
    "Department"   VARCHAR(100),
    "LastLoginAt"  TIMESTAMP,
    "CreatedAt"    TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"    TIMESTAMP,
    "IsActive"     BOOLEAN NOT NULL DEFAULT TRUE
);

-- Rivers
CREATE TABLE "Rivers" (
    "Id"          SERIAL PRIMARY KEY,
    "RiverName"   VARCHAR(100) NOT NULL,
    "State"       VARCHAR(100) NOT NULL,
    "District"    VARCHAR(100) NOT NULL,
    "Latitude"    DOUBLE PRECISION NOT NULL,
    "Longitude"   DOUBLE PRECISION NOT NULL,
    "Description" TEXT,
    "LengthKm"    DOUBLE PRECISION,
    "CreatedAt"   TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"   TIMESTAMP,
    "IsActive"    BOOLEAN NOT NULL DEFAULT TRUE
);

-- Sensors
CREATE TABLE "Sensors" (
    "Id"            SERIAL PRIMARY KEY,
    "RiverId"       INTEGER NOT NULL REFERENCES "Rivers"("Id") ON DELETE CASCADE,
    "SensorName"    VARCHAR(100) NOT NULL,
    "SensorType"    VARCHAR(50)  NOT NULL,
    "Status"        INTEGER NOT NULL DEFAULT 1,
    "InstalledDate" TIMESTAMP NOT NULL,
    "Latitude"      DOUBLE PRECISION NOT NULL,
    "Longitude"     DOUBLE PRECISION NOT NULL,
    "Location"      VARCHAR(200),
    "LastReadingAt" TIMESTAMP,
    "CreatedAt"     TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"     TIMESTAMP,
    "IsActive"      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_sensors_riverid ON "Sensors"("RiverId");

-- WaterQualityRecords
CREATE TABLE "WaterQualityRecords" (
    "Id"                  SERIAL PRIMARY KEY,
    "RiverId"             INTEGER NOT NULL REFERENCES "Rivers"("Id") ON DELETE CASCADE,
    "SensorId"            INTEGER NOT NULL REFERENCES "Sensors"("Id") ON DELETE RESTRICT,
    "PH"                  DOUBLE PRECISION NOT NULL,
    "DissolvedOxygen"     DOUBLE PRECISION NOT NULL,
    "TDS"                 DOUBLE PRECISION NOT NULL,
    "Temperature"         DOUBLE PRECISION NOT NULL,
    "Turbidity"           DOUBLE PRECISION NOT NULL,
    "BOD"                 DOUBLE PRECISION,
    "COD"                 DOUBLE PRECISION,
    "Nitrate"             DOUBLE PRECISION,
    "Phosphate"           DOUBLE PRECISION,
    "HeavyMetals"         DOUBLE PRECISION,
    "WaterQualityScore"   DOUBLE PRECISION NOT NULL,
    "QualityIndex"        INTEGER NOT NULL,
    "RecordedTime"        TIMESTAMP NOT NULL DEFAULT NOW(),
    "CreatedAt"           TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"           TIMESTAMP,
    "IsActive"            BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_wq_riverid      ON "WaterQualityRecords"("RiverId");
CREATE INDEX idx_wq_recordedtime ON "WaterQualityRecords"("RecordedTime" DESC);
CREATE INDEX idx_wq_sensorid     ON "WaterQualityRecords"("SensorId");

-- Alerts
CREATE TABLE "Alerts" (
    "Id"          SERIAL PRIMARY KEY,
    "RiverId"     INTEGER NOT NULL REFERENCES "Rivers"("Id") ON DELETE CASCADE,
    "AlertType"   VARCHAR(100) NOT NULL,
    "Severity"    INTEGER NOT NULL,
    "Message"     TEXT NOT NULL,
    "Parameter"   VARCHAR(50) NOT NULL,
    "Value"       DOUBLE PRECISION NOT NULL,
    "Threshold"   DOUBLE PRECISION NOT NULL,
    "IsResolved"  BOOLEAN NOT NULL DEFAULT FALSE,
    "ResolvedAt"  TIMESTAMP,
    "EmailSent"   BOOLEAN NOT NULL DEFAULT FALSE,
    "SmsSent"     BOOLEAN NOT NULL DEFAULT FALSE,
    "CreatedAt"   TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"   TIMESTAMP,
    "IsActive"    BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_alerts_riverid    ON "Alerts"("RiverId");
CREATE INDEX idx_alerts_isresolved ON "Alerts"("IsResolved");

-- Reports
CREATE TABLE "Reports" (
    "Id"                  SERIAL PRIMARY KEY,
    "RiverId"             INTEGER NOT NULL REFERENCES "Rivers"("Id") ON DELETE CASCADE,
    "ReportType"          VARCHAR(50) NOT NULL,
    "Title"               VARCHAR(300) NOT NULL,
    "GeneratedDate"       TIMESTAMP NOT NULL DEFAULT NOW(),
    "FilePath"            TEXT,
    "Summary"             TEXT,
    "GeneratedByUserId"   INTEGER NOT NULL DEFAULT 0,
    "CreatedAt"           TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt"           TIMESTAMP,
    "IsActive"            BOOLEAN NOT NULL DEFAULT TRUE
);

COMMENT ON TABLE "WaterQualityRecords" IS 'Real-time and historical water quality sensor readings';
COMMENT ON TABLE "Alerts" IS 'DSS-generated alerts based on threshold violations';
COMMENT ON COLUMN "WaterQualityRecords"."QualityIndex" IS '1=Excellent 2=Good 3=Fair 4=Poor 5=VeryPoor';
COMMENT ON COLUMN "Sensors"."Status" IS '1=Active 2=Inactive 3=Maintenance 4=Faulty';
COMMENT ON COLUMN "Users"."Role" IS '1=Admin 2=Scientist 3=GovernmentOfficer';

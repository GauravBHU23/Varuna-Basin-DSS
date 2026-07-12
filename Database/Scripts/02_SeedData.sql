-- ============================================================
-- Seed Data for AI River Monitoring DSS
-- Run after 01_CreateTables.sql
-- ============================================================

\c "RiverMonitoringDb";

-- Default Users (passwords are BCrypt hashed)
-- Admin@123 | Science@123 | Officer@123
INSERT INTO "Users" ("Name", "Email", "PasswordHash", "Role", "Department") VALUES
('System Admin',          'admin@riverdss.in',     '$2a$11$rBmqGz5bQa7VqN5K6R2uUO9FpNbNaQmz.M1G3oKpKG.X4fFr8r9oq', 1, 'IT Administration'),
('Dr. Priya Sharma',      'scientist@riverdss.in', '$2a$11$YkFmDa7H9pX6bQJoN1L2E.wU3Cj5aF8H1K4sVq7Mn8P2r3Gx9w0I', 2, 'Water Quality Research'),
('Rajesh Kumar Officer',  'officer@riverdss.in',   '$2a$11$CsN8Kz2eXp4LmQbGvD5M9.tW7HjFa3K6oR9yNq1Gx8P5m2Bj0vYu', 3, 'Environment Ministry');

-- Rivers
INSERT INTO "Rivers" ("RiverName", "State", "District", "Latitude", "Longitude", "Description", "LengthKm") VALUES
('Ganga',     'Uttar Pradesh',  'Varanasi',    25.3176,  82.9739,  'Sacred river – major water source of North India', 2525),
('Yamuna',    'Delhi',          'New Delhi',   28.6139,  77.2090,  'Major tributary of Ganga flowing through Delhi',   1376),
('Godavari',  'Maharashtra',    'Nashik',      19.9975,  73.7898,  'Second longest river in India',                   1465),
('Krishna',   'Karnataka',      'Bijapur',     16.8161,  75.7217,  'Major river of South India',                      1400),
('Narmada',   'Madhya Pradesh', 'Jabalpur',    22.7765,  79.9440,  'Largest west flowing river of India',             1312);

-- Sensors (3 per river)
INSERT INTO "Sensors" ("RiverId", "SensorName", "SensorType", "Status", "InstalledDate", "Latitude", "Longitude", "Location") VALUES
(1, 'Ganga-S01',    'Multi-Parameter', 1, '2023-01-15', 25.3190, 82.9745, 'Varanasi Ghat – Point 1'),
(1, 'Ganga-S02',    'Chemical',        1, '2023-01-15', 25.3165, 82.9725, 'Varanasi Ghat – Point 2'),
(1, 'Ganga-S03',    'Biological',      3, '2023-06-01', 25.3180, 82.9755, 'Varanasi Ghat – Point 3'),
(2, 'Yamuna-S01',   'Multi-Parameter', 1, '2023-02-10', 28.6145, 77.2095, 'Delhi – Okhla Point'),
(2, 'Yamuna-S02',   'Chemical',        1, '2023-02-10', 28.6130, 77.2080, 'Delhi – Nizamuddin Point'),
(2, 'Yamuna-S03',   'Biological',      3, '2023-07-01', 28.6155, 77.2105, 'Delhi – ITO Point'),
(3, 'Godavari-S01', 'Multi-Parameter', 1, '2023-03-05', 19.9980, 73.7905, 'Nashik – Panchavati Point'),
(3, 'Godavari-S02', 'Chemical',        1, '2023-03-05', 19.9968, 73.7890, 'Nashik – Ram Kund Point'),
(3, 'Godavari-S03', 'Biological',      3, '2023-08-01', 19.9990, 73.7915, 'Nashik – Gangapur Dam Point'),
(4, 'Krishna-S01',  'Multi-Parameter', 1, '2023-04-01', 16.8168, 75.7224, 'Bijapur – Almatti Point'),
(4, 'Krishna-S02',  'Chemical',        1, '2023-04-01', 16.8152, 75.7210, 'Bijapur – Narayanpur Point'),
(4, 'Krishna-S03',  'Biological',      2, '2023-09-01', 16.8175, 75.7230, 'Bijapur – Srisailam Point'),
(5, 'Narmada-S01',  'Multi-Parameter', 1, '2023-05-01', 22.7772, 79.9448, 'Jabalpur – Marble Rocks Point'),
(5, 'Narmada-S02',  'Chemical',        1, '2023-05-01', 22.7758, 79.9432, 'Jabalpur – Bhedaghat Point'),
(5, 'Narmada-S03',  'Biological',      3, '2023-10-01', 22.7780, 79.9456, 'Jabalpur – Dhuandhar Point');

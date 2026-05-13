-- FungiTech — Seed Data (PostgreSQL)
-- Hardcoded data matching the frontend simulation
-- Run AFTER schema.sql: psql -U postgres -d fungitech -f seeds.sql

-- User
INSERT INTO users (id, name, email, phone, company, role) VALUES
  ('a1b2c3d4-0001-0000-0000-000000000001', 'Carlos Mamani Quispe', 'c.mamani@agrofungi.bo', '+591 4 452-8801', 'AgroFungi Cochabamba S.R.L.', 'admin');

-- License
INSERT INTO licenses (user_id, type, start_date, expiry_date, hardware_serial, is_active, zones_allowed, devices_allowed, features) VALUES
  ('a1b2c3d4-0001-0000-0000-000000000001', 'pro', CURRENT_DATE - INTERVAL '120 days', CURRENT_DATE + INTERVAL '245 days',
   'FT-PLC-2025-0047', TRUE, 5, 20,
   '["Monitoreo en tiempo real","Alertas automáticas","Asistente IA","Reportes diarios","Histórico 12 meses","Soporte prioritario"]');

-- Zones
INSERT INTO zones (id, user_id, name, description, species, stage, area_m2, thresholds) VALUES
  ('z0000001-0000-0000-0000-000000000001',
   'a1b2c3d4-0001-0000-0000-000000000001',
   'Sala de Incubación', 'Etapa de incubación del micelio de Pleurotus ostreatus',
   'pleurotus_ostreatus', 'incubation', 12,
   '{"temperature":{"min":22,"max":26,"warningMin":21,"warningMax":27},"humidity":{"min":80,"max":90,"warningMin":75,"warningMax":92},"co2":{"min":500,"max":2000,"warningMin":400,"warningMax":2500},"illumination":{"min":0,"max":10,"warningMin":0,"warningMax":50}}'),
  ('z0000001-0000-0000-0000-000000000002',
   'a1b2c3d4-0001-0000-0000-000000000001',
   'Sala de Fructificación A', 'Fructificación Pleurotus ostreatus',
   'pleurotus_ostreatus', 'fruiting', 18,
   '{"temperature":{"min":15,"max":22,"warningMin":14,"warningMax":23},"humidity":{"min":85,"max":95,"warningMin":80,"warningMax":97},"co2":{"min":400,"max":1000,"warningMin":300,"warningMax":1200},"illumination":{"min":200,"max":500,"warningMin":150,"warningMax":600}}'),
  ('z0000001-0000-0000-0000-000000000003',
   'a1b2c3d4-0001-0000-0000-000000000001',
   'Sala de Fructificación B', 'Fructificación Agaricus bisporus',
   'agaricus_bisporus', 'fruiting', 15,
   '{"temperature":{"min":16,"max":20,"warningMin":15,"warningMax":21},"humidity":{"min":85,"max":90,"warningMin":80,"warningMax":92},"co2":{"min":400,"max":800,"warningMin":300,"warningMax":1000},"illumination":{"min":100,"max":300,"warningMin":80,"warningMax":400}}');

-- Devices (sensors + actuators per zone)
INSERT INTO devices (zone_id, serial_number, model, device_type, category, firmware_version, installed_at, warranty_expiry) VALUES
  -- Zone 1
  ('z0000001-0000-0000-0000-000000000001','SHT31-Z1-001','SHT31-D','sensor_th','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000001','MHZ19-Z1-001','MH-Z19B','sensor_co2','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000001','BH1750-Z1-001','BH1750','sensor_lux','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  -- Zone 2
  ('z0000001-0000-0000-0000-000000000002','SHT31-Z2-001','SHT31-D','sensor_th','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000002','MHZ19-Z2-001','MH-Z19B','sensor_co2','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000002','BH1750-Z2-001','BH1750','sensor_lux','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  -- Zone 3
  ('z0000001-0000-0000-0000-000000000003','SHT31-Z3-001','SHT31-D','sensor_th','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000003','MHZ19-Z3-001','MH-Z19B','sensor_co2','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000003','BH1750-Z3-001','BH1750','sensor_lux','sensor','v1.0.0', CURRENT_DATE - 90, CURRENT_DATE + 275),
  -- PLC & HMI (shared)
  ('z0000001-0000-0000-0000-000000000001','FT-PLC-2025-0047','FungiTech PLC V2','plc','controller','v2.1.4', CURRENT_DATE - 90, CURRENT_DATE + 275),
  ('z0000001-0000-0000-0000-000000000001','FT-HMI-2025-0012','FungiTech HMI 7"','hmi','controller','v1.3.2', CURRENT_DATE - 90, CURRENT_DATE + 275);

-- Cultivations
INSERT INTO cultivations (zone_id, species, stage, start_date, expected_harvest_date, substrate_kg, expected_yield_kg, progress_percent, health_score, notes) VALUES
  ('z0000001-0000-0000-0000-000000000001','pleurotus_ostreatus','incubation', CURRENT_DATE - 12, CURRENT_DATE + 18, 50, 15, 40, 87, 'Inoculación con cepa P-07. Colonización uniforme en proceso.'),
  ('z0000001-0000-0000-0000-000000000002','pleurotus_ostreatus','fruiting', CURRENT_DATE - 28, CURRENT_DATE + 7, 80, 24, 78, 92, 'Primordios formados, cuerpos fructíferos en desarrollo activo.'),
  ('z0000001-0000-0000-0000-000000000003','agaricus_bisporus','fruiting', CURRENT_DATE - 35, CURRENT_DATE + 5, 60, 18, 85, 89, 'Segunda ola de producción. Rendimiento esperado superior al ciclo anterior.');

-- Historical harvest records
INSERT INTO harvest_records (zone_id, harvest_date, yield_kg, quality_score, notes) VALUES
  ('z0000001-0000-0000-0000-000000000002', CURRENT_DATE - 42, 22.5, 88, 'Excelente tamaño y color. Sin contaminantes.'),
  ('z0000001-0000-0000-0000-000000000003', CURRENT_DATE - 38, 16.8, 82, 'Humedad ligeramente baja en la última semana afectó el tamaño.'),
  ('z0000001-0000-0000-0000-000000000002', CURRENT_DATE - 14, 25.2, 94, 'Mejor cosecha del año. Condiciones óptimas mantenidas todo el ciclo.');

-- Sample sensor readings (last 24 hours, hourly, zone 1)
INSERT INTO sensor_readings (zone_id, device_id, type, value, unit, status, recorded_at)
SELECT
  'z0000001-0000-0000-0000-000000000001',
  (SELECT id FROM devices WHERE serial_number = 'SHT31-Z1-001'),
  'temperature',
  24.0 + (random() - 0.5) * 2,
  '°C',
  'optimal',
  NOW() - (generate_series(0,23) * INTERVAL '1 hour');

INSERT INTO sensor_readings (zone_id, device_id, type, value, unit, status, recorded_at)
SELECT
  'z0000001-0000-0000-0000-000000000001',
  (SELECT id FROM devices WHERE serial_number = 'SHT31-Z1-001'),
  'humidity',
  85.0 + (random() - 0.5) * 4,
  '%',
  'optimal',
  NOW() - (generate_series(0,23) * INTERVAL '1 hour');

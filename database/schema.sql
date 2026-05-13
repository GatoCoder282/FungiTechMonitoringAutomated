-- FungiTech — PostgreSQL Schema
-- Run: psql -U postgres -d fungitech -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- USERS & LICENSES
-- ============================================================

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(200) NOT NULL UNIQUE,
  phone         VARCHAR(30),
  company       VARCHAR(150),
  role          VARCHAR(20) NOT NULL DEFAULT 'operator' CHECK (role IN ('admin','operator','viewer')),
  avatar_url    TEXT,
  password_hash TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE licenses (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type              VARCHAR(20) NOT NULL CHECK (type IN ('basic','pro','enterprise')),
  start_date        DATE NOT NULL,
  expiry_date       DATE NOT NULL,
  hardware_serial   VARCHAR(80) NOT NULL UNIQUE,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  zones_allowed     INT NOT NULL DEFAULT 3,
  devices_allowed   INT NOT NULL DEFAULT 10,
  features          JSONB NOT NULL DEFAULT '[]',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CULTIVATION ZONES
-- ============================================================

CREATE TABLE zones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          VARCHAR(100) NOT NULL,
  description   TEXT,
  species       VARCHAR(50) NOT NULL CHECK (species IN ('pleurotus_ostreatus','agaricus_bisporus')),
  stage         VARCHAR(30) NOT NULL CHECK (stage IN ('incubation','fruiting','harvest','cleaning')),
  area_m2       DECIMAL(8,2),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  thresholds    JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DEVICES (sensors + actuators)
-- ============================================================

CREATE TABLE devices (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id           UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  serial_number     VARCHAR(80) NOT NULL UNIQUE,
  model             VARCHAR(80) NOT NULL,
  device_type       VARCHAR(40) NOT NULL,   -- 'sensor_th', 'sensor_co2', 'sensor_lux', 'humidifier', 'fan', 'lighting', 'plc', 'hmi'
  category          VARCHAR(20) NOT NULL CHECK (category IN ('sensor','actuator','controller')),
  is_online         BOOLEAN NOT NULL DEFAULT TRUE,
  firmware_version  VARCHAR(20),
  installed_at      DATE,
  warranty_expiry   DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SENSOR READINGS (time-series)
-- ============================================================

CREATE TABLE sensor_readings (
  id          BIGSERIAL PRIMARY KEY,
  device_id   UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  zone_id     UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  type        VARCHAR(20) NOT NULL CHECK (type IN ('temperature','humidity','co2','illumination')),
  value       DECIMAL(10,3) NOT NULL,
  unit        VARCHAR(10) NOT NULL,
  status      VARCHAR(20) NOT NULL CHECK (status IN ('optimal','warning','critical','offline')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast time-range queries
CREATE INDEX idx_sensor_readings_zone_type_time
  ON sensor_readings (zone_id, type, recorded_at DESC);

CREATE INDEX idx_sensor_readings_device_time
  ON sensor_readings (device_id, recorded_at DESC);

-- ============================================================
-- ACTUATOR STATES (log)
-- ============================================================

CREATE TABLE actuator_states (
  id              BIGSERIAL PRIMARY KEY,
  device_id       UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  zone_id         UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  status          VARCHAR(10) NOT NULL CHECK (status IN ('on','off','auto','fault')),
  intensity       INT NOT NULL DEFAULT 0 CHECK (intensity BETWEEN 0 AND 100),
  triggered_by    VARCHAR(20) NOT NULL DEFAULT 'auto' CHECK (triggered_by IN ('auto','manual','plc')),
  changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_actuator_states_device_time ON actuator_states (device_id, changed_at DESC);

-- ============================================================
-- ALERTS
-- ============================================================

CREATE TABLE alerts (
  id                         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id                    UUID REFERENCES zones(id) ON DELETE SET NULL,
  device_id                  UUID REFERENCES devices(id) ON DELETE SET NULL,
  type                       VARCHAR(40) NOT NULL,
  severity                   VARCHAR(20) NOT NULL CHECK (severity IN ('info','warning','critical')),
  title                      VARCHAR(200) NOT NULL,
  message                    TEXT NOT NULL,
  resolution_mode            VARCHAR(10) NOT NULL CHECK (resolution_mode IN ('auto','manual')),
  auto_action                TEXT,
  requires_physical_intervention BOOLEAN NOT NULL DEFAULT FALSE,
  is_resolved                BOOLEAN NOT NULL DEFAULT FALSE,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at                TIMESTAMPTZ
);

CREATE INDEX idx_alerts_zone_resolved ON alerts (zone_id, is_resolved, created_at DESC);

-- ============================================================
-- CULTIVATIONS
-- ============================================================

CREATE TABLE cultivations (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id               UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  species               VARCHAR(50) NOT NULL,
  stage                 VARCHAR(30) NOT NULL,
  start_date            DATE NOT NULL,
  expected_harvest_date DATE,
  actual_harvest_date   DATE,
  substrate_kg          DECIMAL(8,2),
  expected_yield_kg     DECIMAL(8,2),
  actual_yield_kg       DECIMAL(8,2),
  progress_percent      INT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  health_score          INT NOT NULL DEFAULT 100 CHECK (health_score BETWEEN 0 AND 100),
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- HARVEST RECORDS
-- ============================================================

CREATE TABLE harvest_records (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cultivation_id   UUID REFERENCES cultivations(id) ON DELETE SET NULL,
  zone_id          UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  harvest_date     DATE NOT NULL,
  yield_kg         DECIMAL(8,2) NOT NULL,
  quality_score    INT CHECK (quality_score BETWEEN 0 AND 100),
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AI RECOMMENDATIONS
-- ============================================================

CREATE TABLE ai_recommendations (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id     UUID REFERENCES zones(id) ON DELETE SET NULL,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  category    VARCHAR(40) NOT NULL,
  message     TEXT NOT NULL,
  priority    VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DAILY REPORTS
-- ============================================================

CREATE TABLE daily_reports (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  report_date         DATE NOT NULL,
  overall_health_score INT NOT NULL CHECK (overall_health_score BETWEEN 0 AND 100),
  zones_status        JSONB NOT NULL DEFAULT '[]',
  harvest_estimates   JSONB NOT NULL DEFAULT '[]',
  summary             TEXT,
  highlights          JSONB NOT NULL DEFAULT '[]',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, report_date)
);

-- ============================================================
-- SUPPORT TICKETS
-- ============================================================

CREATE TABLE support_tickets (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject      VARCHAR(200) NOT NULL,
  description  TEXT,
  priority     VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  status       VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','closed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at  TIMESTAMPTZ
);

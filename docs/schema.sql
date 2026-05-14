CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guides (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  languages TEXT,
  has_official_certificate BOOLEAN DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME,
  duration_minutes INTEGER,
  department_id TEXT NOT NULL,
  required_guides INTEGER DEFAULT 1,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  tour_id TEXT NOT NULL,
  state TEXT DEFAULT 'assigned',
  assigned_by TEXT,
  contacted_at TEXT,
  confirmed_at TEXT,
  whatsapp_sent BOOLEAN DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES guides(id),
  FOREIGN KEY (tour_id) REFERENCES tours(id),
  UNIQUE(guide_id, tour_id)
);

CREATE TABLE IF NOT EXISTS availability (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  date DATE NOT NULL,
  available BOOLEAN DEFAULT 1,
  reason TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES guides(id),
  UNIQUE(guide_id, date)
);

CREATE INDEX IF NOT EXISTS idx_tours_date ON tours(date);
CREATE INDEX IF NOT EXISTS idx_tours_department ON tours(department_id);
CREATE INDEX IF NOT EXISTS idx_assignments_guide ON assignments(guide_id);
CREATE INDEX IF NOT EXISTS idx_assignments_tour ON assignments(tour_id);
CREATE INDEX IF NOT EXISTS idx_assignments_state ON assignments(state);
CREATE INDEX IF NOT EXISTS idx_availability_guide_date ON availability(guide_id, date);

-- Sample Data for Tour Scheduler

-- Add departments (using INSERT OR IGNORE for SQLite compatibility)
INSERT OR IGNORE INTO departments (id, name) VALUES 
  ('dept-0', 'Todos los departamentos'),
  ('dept-1', 'Free Tours'),
  ('dept-2', 'Cruceros'),
  ('dept-3', 'Tours Privados');

-- Add guides with languages and certificate info
INSERT OR IGNORE INTO guides (id, name, phone, email, languages, has_official_certificate) VALUES 
  ('guide-1', 'Juan García López', '600123456', 'juan@example.com', '[{"lang":"ES","flag":"🇪🇸"},{"lang":"EN","flag":"🇬🇧"}]', 1),
  ('guide-2', 'María López Martínez', '600234567', 'maria@example.com', '[{"lang":"ES","flag":"🇪🇸"},{"lang":"FR","flag":"🇫🇷"}]', 1),
  ('guide-3', 'Carlos Rodríguez Pérez', '600345678', 'carlos@example.com', '[{"lang":"ES","flag":"🇪🇸"}]', 0),
  ('guide-4', 'Ana Martínez Flores', '600456789', 'ana@example.com', '[{"lang":"ES","flag":"🇪🇸"},{"lang":"EN","flag":"🇬🇧"},{"lang":"DE","flag":"🇩🇪"}]', 1),
  ('guide-5', 'Diego Hernández Silva', '600567890', 'diego@example.com', '[{"lang":"ES","flag":"🇪🇸"},{"lang":"IT","flag":"🇮🇹"}]', 0),
  ('guide-6', 'Isabel Ruiz Torres', '600678901', 'isabel@example.com', '[{"lang":"ES","flag":"🇪🇸"}]', 1);

-- Add sample tours with duration
INSERT OR IGNORE INTO tours (id, name, date, time, duration_minutes, department_id, required_guides, notes) VALUES 
  ('tour-1', 'Alhambra Classic Tour', date('now', '+3 days'), '09:00', 180, 'dept-1', 2, 'Granada classic'),
  ('tour-2', 'Cathedral Walking Tour', date('now', '+5 days'), '10:00', 120, 'dept-1', 2, 'Centro histórico'),
  ('tour-3', 'Ship Shore Excursion', date('now', '+2 days'), '08:00', 240, 'dept-2', 3, 'Cruise - 50 pax'),
  ('tour-4', 'Private City Tour', date('now', '+4 days'), '14:00', 90, 'dept-3', 1, 'Customized tour'),
  ('tour-5', 'Sunset Mountain Tour', date('now', '+6 days'), '17:00', 150, 'dept-1', 1, 'Photography group');

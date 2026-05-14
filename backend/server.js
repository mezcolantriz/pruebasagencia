// ============================================
// TOUR GUIDE SCHEDULER - BACKEND API
// Node.js + Express + SQLite
// Updated: Enhanced with duration, languages, certificates
// ============================================

require('dotenv').config(); // Load environment variables (.env file)
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { db, all, get, run } = require('./db'); // SQLite connection

const app = express();

// Enable CORS for frontend requests
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// ==================== TOURS ENDPOINTS ====================

// GET /api/tours - Retrieve tours with optional filtering
app.get('/api/tours', async (req, res) => {
  try {
    const { date, departmentId } = req.query;
    
    let query = 'SELECT * FROM tours WHERE 1=1';
    const params = [];

    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }
    
    if (departmentId) {
      query += ' AND department_id = ?';
      params.push(departmentId);
    }
    
    query += ' ORDER BY date ASC';

    const result = await all(query, params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tours - Create a new tour
app.post('/api/tours', async (req, res) => {
  try {
    const { name, date, time, departmentId, requiredGuides, notes } = req.body;
    const id = uuidv4();
    
    await run(
      'INSERT INTO tours (id, name, date, time, department_id, required_guides, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, name, date, time, departmentId, requiredGuides || 1, notes]
    );
    
    const tour = await get('SELECT * FROM tours WHERE id = ?', [id]);
    res.json(tour);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== GUIDES ENDPOINTS ====================

// GET /api/guides - Retrieve all guides
app.get('/api/guides', async (req, res) => {
  try {
    const result = await all('SELECT * FROM guides ORDER BY name ASC');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/guides - Add a new guide
app.post('/api/guides', async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    const id = uuidv4();
    
    await run(
      'INSERT INTO guides (id, name, phone, email) VALUES (?, ?, ?, ?)',
      [id, name, phone, email]
    );
    
    const guide = await get('SELECT * FROM guides WHERE id = ?', [id]);
    res.json(guide);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ASSIGNMENTS ENDPOINTS ====================

// GET /api/assignments - Retrieve assignments with optional filters
app.get('/api/assignments', async (req, res) => {
  try {
    const { guideId, tourId, state } = req.query;
    
    let query = `SELECT a.*, g.name as guide_name, t.name as tour_name, t.date 
                 FROM assignments a 
                 JOIN guides g ON a.guide_id = g.id 
                 JOIN tours t ON a.tour_id = t.id 
                 WHERE 1=1`;
    const params = [];

    if (guideId) {
      query += ' AND a.guide_id = ?';
      params.push(guideId);
    }
    
    if (tourId) {
      query += ' AND a.tour_id = ?';
      params.push(tourId);
    }
    
    if (state) {
      query += ' AND a.state = ?';
      params.push(state);
    }
    
    query += ' ORDER BY t.date ASC';

    const result = await all(query, params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assignments - Assign a guide to a tour
app.post('/api/assignments', async (req, res) => {
  try {
    const { guideId, tourId, assignedBy } = req.body;
    const id = uuidv4();
    
    await run(
      'INSERT INTO assignments (id, guide_id, tour_id, assigned_by, state) VALUES (?, ?, ?, ?, ?)',
      [id, guideId, tourId, assignedBy || 'Supervisor', 'assigned']
    );
    
    const assignment = await get('SELECT * FROM assignments WHERE id = ?', [id]);
    res.json(assignment);
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'Guide already assigned to this tour' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// PATCH /api/assignments/:id - Update assignment state
app.patch('/api/assignments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { state, contactedAt, confirmedAt, whatsappSent } = req.body;

    let updates = [];
    let params = [];

    if (state !== undefined) {
      updates.push('state = ?');
      params.push(state);
    }
    
    if (contactedAt !== undefined) {
      updates.push('contacted_at = ?');
      params.push(contactedAt);
    }
    
    if (confirmedAt !== undefined) {
      updates.push('confirmed_at = ?');
      params.push(confirmedAt);
    }
    
    if (whatsappSent !== undefined) {
      updates.push('whatsapp_sent = ?');
      params.push(whatsappSent ? 1 : 0);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    const query = `UPDATE assignments SET ${updates.join(', ')} WHERE id = ?`;
    await run(query, params);

    const assignment = await get('SELECT * FROM assignments WHERE id = ?', [id]);
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== AVAILABILITY ENDPOINTS ====================

// GET /api/availability/:guideId - Get unavailable dates for a guide
app.get('/api/availability/:guideId', async (req, res) => {
  try {
    const { guideId } = req.params;
    
    const result = await all(
      'SELECT * FROM availability WHERE guide_id = ? ORDER BY date ASC',
      [guideId]
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/availability - Mark guide availability
app.post('/api/availability', async (req, res) => {
  try {
    const { guideId, date, available, reason } = req.body;
    const id = uuidv4();
    
    const existing = await get(
      'SELECT id FROM availability WHERE guide_id = ? AND date = ?',
      [guideId, date]
    );
    
    if (existing) {
      await run(
        'UPDATE availability SET available = ?, reason = ? WHERE guide_id = ? AND date = ?',
        [available ? 1 : 0, reason, guideId, date]
      );
    } else {
      await run(
        'INSERT INTO availability (id, guide_id, date, available, reason) VALUES (?, ?, ?, ?, ?)',
        [id, guideId, date, available ? 1 : 0, reason]
      );
    }
    
    const result = await get(
      'SELECT * FROM availability WHERE guide_id = ? AND date = ?',
      [guideId, date]
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== DEPARTMENTS ENDPOINTS ====================

// GET /api/departments - List all departments
app.get('/api/departments', async (req, res) => {
  try {
    const result = await all('SELECT * FROM departments ORDER BY name ASC');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/departments - Create a new department
app.post('/api/departments', async (req, res) => {
  try {
    const { name } = req.body;
    const id = uuidv4();
    
    await run(
      'INSERT INTO departments (id, name) VALUES (?, ?)',
      [id, name]
    );
    
    const dept = await get('SELECT * FROM departments WHERE id = ?', [id]);
    res.json(dept);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== CALENDAR VIEW ENDPOINT ====================

// GET /api/calendar/:departmentId - Get aggregated tour and assignment data
app.get('/api/calendar/:departmentId', async (req, res) => {
  try {
    const { departmentId } = req.params;
    const { startDate, endDate } = req.query;

    const tours = await all(`
      SELECT id, name, date, time, duration_minutes, required_guides, notes
      FROM tours
      WHERE department_id = ? AND date BETWEEN ? AND ?
      ORDER BY date ASC
    `, [departmentId, startDate, endDate]);

    const result = await Promise.all(tours.map(async (tour) => {
      const assignments = await all(`
        SELECT a.id, a.guide_id, g.name as guide_name, g.languages, g.has_official_certificate, a.state
        FROM assignments a
        JOIN guides g ON a.guide_id = g.id
        WHERE a.tour_id = ?
      `, [tour.id]);

      return {
        tour_id: tour.id,
        tour_name: tour.name,
        date: tour.date,
        time: tour.time,
        duration_minutes: tour.duration_minutes,
        required_guides: tour.required_guides,
        assigned_guides: assignments.length,
        assignments: assignments
      };
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start the server on the specified port
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  try {
    const result = await get('SELECT CURRENT_TIMESTAMP as now');
    console.log('✅ Database connected:', result);
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📅 Visit http://localhost:3000 to access the app`);
    console.log(`💾 Database file: tour_scheduler.db`);
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
});

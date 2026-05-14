// ============================================
// DATABASE INITIALIZATION - SQLite
// ============================================

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Create or connect to SQLite database file
const dbPath = path.join(__dirname, 'tour_scheduler.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Initialize database schema if it doesn't exist
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    try {
      // Read schema file
      const schemaPath = path.join(__dirname, '..', 'docs', 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      // Split by semicolon and filter empty statements and comments
      let statements = schema
        .split(';')
        .map(s => s.trim())
        .filter(s => s && !s.startsWith('--'));
      
      console.log(`📋 Executing ${statements.length} schema statements...`);
      
      let completed = 0;
      statements.forEach((statement, index) => {
        db.run(statement, (err) => {
          if (err && !err.message.includes('already exists')) {
            console.error(`❌ Error in statement ${index + 1}:`, err.message);
          }
          completed++;
          if (completed === statements.length) {
            console.log('✅ Database schema initialized');
            // After schema is loaded, load sample data
            loadSampleData().then(() => resolve()).catch(reject);
          }
        });
      });
    } catch (err) {
      console.error('❌ Error initializing database:', err.message);
      reject(err);
    }
  });
}

// Load sample data into the database
function loadSampleData() {
  return new Promise((resolve, reject) => {
    try {
      const sampleDataPath = path.join(__dirname, '..', 'docs', 'sample-data.sql');
      const sampleData = fs.readFileSync(sampleDataPath, 'utf8');
      
      // Split by semicolon and execute each statement
      const statements = sampleData.split(';').filter(s => s.trim());
      
      let completed = 0;
      console.log(`📊 Loading ${statements.length} sample data statements...`);
      statements.forEach((statement, index) => {
        db.run(statement, (err) => {
          if (err) {
            // Ignore errors about duplicate inserts (ON CONFLICT DO NOTHING)
            if (!err.message.includes('UNIQUE constraint failed')) {
              console.error(`Error in statement ${index + 1}:`, err.message);
            }
          }
          completed++;
          if (completed === statements.length) {
            console.log('✅ Sample data loaded successfully');
            // After loading sample data, add missing columns
            addMissingColumns().then(() => resolve()).catch(() => resolve());
          }
        });
      });
    } catch (err) {
      console.error('❌ Error loading sample data:', err.message);
      // Don't reject, just log the error - database should still work
      resolve();
    }
  });
}

// Add columns to existing tables if they don't exist
function addMissingColumns() {
  return new Promise((resolve) => {
    db.run(`ALTER TABLE tours ADD COLUMN duration_minutes INTEGER DEFAULT NULL`, (err) => {
      if (err && err.message.includes('duplicate column')) {
        console.log('✅ duration_minutes column already exists');
      } else if (err) {
        console.warn('⚠️ Could not add duration_minutes:', err.message);
      } else {
        console.log('✅ Added duration_minutes column');
      }
      resolve();
    });
  });
}

// Check if tables exist, if not initialize
async function ensureTablesExist() {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='guides'",
      async (err, row) => {
        if (err) {
          console.error('❌ Database error:', err.message);
          reject(err);
        } else if (!row) {
          // Tables don't exist, create them
          console.log('📋 Creating new schema...');
          await initializeDatabase();
          resolve();
        } else {
          // Tables exist, check if they're empty and load sample data if needed
          console.log('✅ Database connected (schema already exists)');
          
          // Check if departments table is empty
          db.get(
            "SELECT COUNT(*) as count FROM departments",
            async (err, result) => {
              if (err) {
                console.error('Error checking departments:', err.message);
                resolve();
              } else if (result && result.count === 0) {
                // Table is empty, load sample data
                console.log('📊 Departments table is empty, loading sample data...');
                await loadSampleData();
                resolve();
              } else {
                console.log(`✅ Database ready with ${result.count} departments`);
                resolve();
              }
            }
          );
        }
      }
    );
  });
}

// Helper: Convert callback-based db calls to Promises
const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row || null);
    });
  });
};

const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

// Initialize on require
ensureTablesExist().catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

module.exports = {
  db,
  all: dbAll,
  get: dbGet,
  run: dbRun,
};


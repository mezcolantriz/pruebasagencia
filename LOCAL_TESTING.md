# 🚀 Local Testing Guide - Tour Guide Scheduler (SQLite)

## NO Installation Required!

SQLite is file-based and included in Node.js. Everything is automatic.

---

## Step 1: Backend Setup (Terminal 1)

```powershell
cd c:\Users\solan\Downloads\pruebasagencia\backend

npm install

npm run dev
```

**You should see:**
```
✅ Database connected: { now: '2025-05-05T...' }
🚀 Server running on port 5000
📅 Visit http://localhost:3000 to access the app
💾 Database file: tour_scheduler.db
```

What happened automatically:
- ✅ `npm install` installed dependencies
- ✅ SQLite database created as `tour_scheduler.db`
- ✅ Schema loaded from `docs/schema.sql`
- ✅ Sample data loaded automatically
- ✅ Server running on port 5000

**Keep this terminal open!**

---

## Step 2: Frontend Setup (NEW Terminal 2)

```powershell
cd c:\Users\solan\Downloads\pruebasagencia\frontend

npm install

npm start
```

**You should see:**
```
Compiled successfully!

You can now view tour-guide-scheduler-ui in the browser.

  Local:            http://localhost:3000
```

Browser opens automatically at http://localhost:3000

---

## Step 3: Test the App

### ✅ You should see:
1. **Title**: "📅 Tour Guide Scheduler"
2. **Department selector**: Free Tours, Imserso, Cruise ships, etc
3. **Tours listed** with dates and assignments
4. **Assignment panel** on the right

### 🎯 Quick Test Workflow:

**A) View Tours**
```
1. Select "Free Tours" from dropdown
2. See tours for the next 30 days
3. Check required guides vs assigned
```

**B) Assign a Guide**
```
1. Right panel: "Select Guide" → pick "Juan García López"
2. "Select Tour" → pick "Alhambra Classic Tour"
3. Click "✓ Assign"
4. ✅ Guide appears in tour!
```

**C) Change Assignment State**
```
1. In tour with guide, dropdown showing "assigned"
2. Change to "contacted" → badge turns BLUE
3. Change to "confirmed" → badge turns GREEN
4. Change to "pending" → badge turns ORANGE
```

**D) Send WhatsApp (mocked)**
```
1. Click "💬" button next to a guide
2. Alert: "✅ WhatsApp message queued..."
3. State automatically changes to "contacted"
```

---

## Where's My Data?

All data is in one file:
```
c:\Users\solan\Downloads\pruebasagencia\backend\tour_scheduler.db
```

You can:
- ✅ Back it up (just copy the file)
- ✅ Delete it (app creates new one on restart)
- ✅ Share it (works on any PC with same app)

---

## Inspect Data with SQLite CLI

SQLite CLI is built-in with Node. Open a new terminal:

```powershell
# Connect to database
sqlite3 "c:\Users\solan\Downloads\pruebasagencia\backend\tour_scheduler.db"

# Inside sqlite3:
.tables                              # See all tables
SELECT COUNT(*) FROM guides;         # Count guides
SELECT name, phone FROM guides;      # See all guides
SELECT * FROM tours LIMIT 5;         # See first 5 tours
SELECT * FROM assignments;           # See all assignments
.exit                                # Exit
```

---

## Troubleshooting

### ❌ "npm: The term 'npm' is not recognized"
**Fix**: Node.js not installed or not in PATH
- Download: https://nodejs.org/
- Restart PowerShell after install

### ❌ "Cannot find module 'better-sqlite3'"
**Fix**: Dependencies not installed
```bash
cd backend
npm install
npm run dev
```

### ❌ Frontend shows "Error connecting to API"
**Fix**: Backend not running
1. Check Terminal 1: `npm run dev` should be running
2. Verify: Open http://localhost:5000 (might show error, that's OK)
3. Restart both terminals if stuck

### ❌ "Error EADDRINUSE: address already in use"
**Fix**: Port 5000 is busy
```bash
$env:PORT=5001; npm run dev
```

### ❌ Tours are empty
**Fix**: Sample data not loaded
- Check backend terminal for errors
- Delete `tour_scheduler.db` and restart backend
- Backend will recreate DB with fresh data

---

## Architecture

```
Terminal 1                         Terminal 2
npm run dev (Backend)              npm start (Frontend)
Port 5000                          Port 3000
    │                                  │
    │        HTTP/REST                 │
    ←─────────────────────────────────→
    │
    ↓
tour_scheduler.db (SQLite)
│
├─ guides table
├─ tours table
├─ departments table
├─ assignments table
└─ availability table
```

---

## Next Steps for Testing

1. **Add a new guide** (via API or SQLite CLI)
2. **Create a custom tour** for a specific date
3. **Test all 4 departments** for different assignments
4. **Check timestamps**: When was guide contacted/confirmed?

---

## Terminal Commands Reference

### Backend
```bash
cd backend
npm install       # Install dependencies
npm run dev       # Start with auto-reload
npm start         # Start normally
```

### Frontend
```bash
cd frontend
npm install       # Install dependencies
npm start         # Start dev server + open browser
npm build         # Build for production
```

### SQLite CLI
```bash
sqlite3 backend/tour_scheduler.db   # Open database
.tables                             # List all tables
SELECT * FROM guides;               # Query guides
.exit                               # Exit CLI
```

---

## ✅ Ready?

1. Terminal 1: `npm run dev` in `backend/`
2. Terminal 2: `npm start` in `frontend/`
3. Open http://localhost:3000
4. Test the workflow!

**Enjoy! 🎉**

---

## Step 1: Setup de PostgreSQL

### En Windows (si instalaste con installer)

1. **Abre pgAdmin** (viene con PostgreSQL) o usa CLI:

```bash
# Abre CMD como administrador
psql -U postgres
```

2. **Crea la base de datos**:

```sql
CREATE DATABASE tour_scheduler;
\c tour_scheduler
```

3. **Carga el schema**:

```bash
# Copia el contenido de docs/schema.sql
# Pégalo en psql o ejecuta:
psql -U postgres -d tour_scheduler -f path\to\schema.sql
```

4. **Carga datos de prueba**:

```bash
psql -U postgres -d tour_scheduler -f path\to\sample-data.sql
```

5. **Verifica** (deberías ver 6 guías):

```sql
SELECT COUNT(*) FROM guides;
```

---

## Step 2: Setup del Backend (Node.js)

```bash
# 1. Navega a la carpeta backend
cd backend

# 2. Instala dependencias
npm install

# 3. Copia el archivo de variables de entorno
copy .env.example .env

# 4. EDITA .env con tus credenciales PostgreSQL
# Abre .env y cambia:
# DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/tour_scheduler
# (Usa el password que pusiste al instalar PostgreSQL)
```

**Archivo `.env` debería verse así:**

```
DATABASE_URL=postgresql://postgres:password123@localhost:5432/tour_scheduler
PORT=5000
NODE_ENV=development
```

5. **Inicia el backend**:

```bash
npm run dev
```

**Deberías ver:**
```
✅ Database connected: { now: '2025-05-05T...' }
🚀 Server running on port 5000
```

🟢 **Backend OK** — Deja esta terminal abierta

---

## Step 3: Setup del Frontend (React)

**En una NUEVA terminal:**

```bash
# 1. Navega a la carpeta frontend
cd frontend

# 2. Instala dependencias
npm install

# 3. Inicia React
npm start
```

**Debería abrir automáticamente** http://localhost:3000

Si no abre:
- Ve manualmente a http://localhost:3000
- Si no carga, espera a que diga "Compiled successfully" en la terminal

🟢 **Frontend OK** — La app está corriendo

---

## Step 4: Prueba la App

### En http://localhost:3000 deberías ver:

1. **Título**: "📅 Tour Guide Scheduler"
2. **Dropdown de departamentos** (Free Tours, Imserso, Cruise - Ship 1, Cruise - Ship 2)
3. **Filtros de fechas** (rango de 30 días)
4. **Panel izquierdo**: Tours y asignaciones (vacío si no hay tours para esas fechas)
5. **Panel derecho**: Botón "➕ Assign Guide"

### Flujo de Prueba:

#### A) Ver Tours Existentes

```bash
# Los datos de prueba incluyen 6 tours para los próximos días
1. Selecciona "Free Tours" en el dropdown
2. Deberías ver tours con fechas
3. Algunos ya tienen guías asignadas
```

#### B) Asignar un Guía

```bash
1. Panel derecho: "Select Guide" → elige uno
2. "Select Tour" → elige un tour que NO tiene 2 guías
3. Click "✓ Assign"
4. Verás el nuevo guía en el tour
```

#### C) Cambiar Estados

```bash
1. Busca un tour con un guía
2. Haz click en el dropdown de estado (ej: "assigned")
3. Selecciona "Contacted"
4. El badge cambia de color (amarillo → azul)
5. Ahora puedes cambiar a "Confirmed" (verde)
```

#### D) Enviar WhatsApp (Mocked)

```bash
1. En un guía asignado, click el botón "💬"
2. Verás un alert: "✅ WhatsApp message queued..."
3. El estado cambia automáticamente a "Contacted"
4. En el backend ves el log: whatsapp_sent = true
```

---

## Step 5: Inspeccionar Datos en PostgreSQL

```bash
# Abre psql en otra terminal
psql -U postgres -d tour_scheduler

# Ver todos los guías
SELECT id, name, phone FROM guides;

# Ver todos los tours
SELECT id, name, date, required_guides FROM tours;

# Ver asignaciones con estados
SELECT a.id, g.name, t.name, a.state, a.contacted_at 
FROM assignments a 
JOIN guides g ON a.guide_id = g.id 
JOIN tours t ON a.tour_id = t.id 
ORDER BY t.date;

# Ver disponibilidad marcada
SELECT * FROM availability;
```

---

## Troubleshooting

### ❌ "Database connection failed"

**Causa**: PostgreSQL no corre o credenciales incorrectas

**Fix**:
1. Abre "Services" en Windows (Windows + R → services.msc)
2. Busca "postgresql" y verifica que esté "Running"
3. Verifica el `.env` tiene las credenciales correctas

### ❌ "Cannot find module 'express'"

**Causa**: Dependencias no instaladas

**Fix**:
```bash
cd backend
npm install
```

### ❌ Frontend muestra "Cannot POST /api/departments"

**Causa**: Backend no corre o está en puerto diferente

**Fix**:
1. Verifica backend en terminal 1: `npm run dev` en `backend/`
2. Verifica puerto 5000 está abierto
3. Revisa `frontend/package.json` tenga: `"proxy": "http://localhost:5000"`

### ❌ "relation \"departments\" does not exist"

**Causa**: Schema no se cargó

**Fix**:
```bash
psql -U postgres -d tour_scheduler -f docs/schema.sql
```

### ❌ Tours aparecen vacíos

**Causa**: Datos de prueba no cargados o filtros incorrectos

**Fix**:
1. Carga datos: `psql -U postgres -d tour_scheduler -f docs/sample-data.sql`
2. Verifica fecha: Los tours son para "hoy + 2 a 30 días"
3. Si es que la carga pasó de tiempo, edita `sample-data.sql` y cambia las fechas

---

## Arquitectura Local

```
Navegador (http://localhost:3000)
         ↓
    React App
         ↓
  API Calls (Axios)
         ↓
   Backend API (http://localhost:5000)
         ↓
   PostgreSQL (localhost:5432)
```

---

## Próximos Pasos para Experimentar

1. **Agregar un nuevo departamento**:
   ```bash
   # Directo en psql
   INSERT INTO departments (name) VALUES ('My Custom Department');
   # O vía API (si lo implementas)
   ```

2. **Agregar más guías**:
   ```bash
   INSERT INTO guides (name, phone, email) VALUES 
   ('Pedro López', '600999999', 'pedro@example.com');
   ```

3. **Crear un tour nuevo**:
   ```bash
   INSERT INTO tours (name, date, time, department_id, required_guides) 
   VALUES ('Custom Tour', '2025-05-15', '14:00', 
     (SELECT id FROM departments WHERE name = 'Free Tours'), 3);
   ```

4. **Probar filtros**:
   - Cambia fecha "From"
   - Cambia departamento
   - Crea tours para diferentes departamentos

---

## Terminal Cheat Sheet

### Backend
```bash
cd backend
npm install       # Instala dependencias
npm run dev       # Inicia servidor (watch mode)
npm start         # Inicia servidor (producción)
```

### Frontend
```bash
cd frontend
npm install       # Instala dependencias
npm start         # Inicia dev server + abre navegador
npm build         # Build para producción
```

### PostgreSQL
```bash
psql -U postgres -d tour_scheduler    # Abre shell
\c tour_scheduler                     # Conecta a BD
\dt                                   # Lista todas las tablas
\d tours                              # Describe tabla
SELECT COUNT(*) FROM tours;           # Prueba consulta
\q                                    # Salir
```

---

## ¿Listo?

1. ✅ PostgreSQL corre
2. ✅ Backend en terminal 1: `npm run dev`
3. ✅ Frontend en terminal 2: `npm start`
4. ✅ Abre http://localhost:3000
5. ✅ **¡Prueba la app!**

Cualquier problema, revisa PostgreSQL → Backend → Frontend en ese orden.

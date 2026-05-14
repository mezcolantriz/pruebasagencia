# 🚀 Quick Start - SQLite Version (No Installation Required!)

## Everything you need is in Node.js

### Step 1: Terminal 1 - Backend

```bash
cd c:\Users\solan\Downloads\pruebasagencia\backend

npm install

npm run dev
```

**Expected output:**
```
✅ Database connected
🚀 Server running on port 5000
📅 Visit http://localhost:3000 to access the app
💾 Database file: tour_scheduler.db
```

✅ Backend is ready. Don't close this terminal.

### Step 2: Terminal 2 - Frontend (NEW TERMINAL)

```bash
cd c:\Users\solan\Downloads\pruebasagencia\frontend

npm install

npm start
```

**Expected output:**
```
Compiled successfully!

You can now view tour-guide-scheduler-ui in the browser.

  Local:            http://localhost:3000
```

✅ Browser will open automatically. If not, go to http://localhost:3000

### Step 3: Test It!

**In the app, you should see:**
- ✅ Title: "📅 Tour Guide Scheduler"
- ✅ Department dropdown with 4 departments
- ✅ Tours from today + 30 days
- ✅ 6 test guides ready to assign

**Quick test:**
1. Select "Free Tours" from dropdown
2. You'll see tours for that department
3. In the right panel: Select a guide + a tour
4. Click "✓ Assign"
5. The guide appears in the tour!
6. Change the state: assigned → contacted → confirmed
7. Click 💬 to send WhatsApp (mocked)

---

## ✨ That's it!

No PostgreSQL. No database setup. Just Node.js + SQLite (file-based, auto-created).

### Files Created:
- **tour_scheduler.db** - SQLite database (in `backend/` folder)
- Auto-loads schema on first run
- Auto-loads sample data

### Troubleshooting

**❌ "Cannot find module"**
```bash
cd backend
npm install
```

**❌ Port already in use**
```bash
# Use a different port
$env:PORT=5001; npm run dev
```

**❌ Frontend can't reach backend**
- Make sure backend is running (Terminal 1)
- Check http://localhost:5000 (should show error, that's OK)
- If nothing works, restart both

---

**That's all! Enjoy 🎉**

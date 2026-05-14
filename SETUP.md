# Tour Guide Scheduler - Setup Checklist

## Prerequisites
- [ ] Node.js 16+ installed
- [ ] PostgreSQL 12+ installed and running
- [ ] Git (optional)

## Database Setup
- [ ] Create PostgreSQL database: `createdb tour_scheduler`
- [ ] Load schema: `psql tour_scheduler < docs/schema.sql`
- [ ] Load sample data: `psql tour_scheduler < docs/sample-data.sql`
- [ ] Verify: `psql tour_scheduler -c "SELECT COUNT(*) FROM guides;"`

## Backend Setup
- [ ] `cd backend && npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Edit `.env` with your PostgreSQL credentials
- [ ] Test: `npm run dev` → should show "Database connected"

## Frontend Setup
- [ ] `cd frontend && npm install`
- [ ] Start: `npm start` → opens http://localhost:3000
- [ ] Test: Try selecting a department and viewing tours

## First Steps to Try
1. **Add a tour** via the backend API or directly in the database
2. **Assign a guide** to a tour using the UI
3. **Mark as contacted** by changing the state in the calendar
4. **Send WhatsApp** notification (button will log an event)
5. **Mark as confirmed** to finalize the assignment

## Troubleshooting

### Backend won't start
- Check `DATABASE_URL` in `.env`
- Verify PostgreSQL is running: `psql -l`
- Check logs for connection errors

### Frontend can't connect to API
- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify `proxy` in frontend `package.json` points to `http://localhost:5000`

### No data showing in calendar
- Verify sample data loaded: `psql tour_scheduler -c "SELECT * FROM tours;"`
- Check department selection matches tour department
- Check date range in filters

## Architecture Overview
```
┌─────────────────┐
│   Frontend UI   │ (React)
│   (Port 3000)   │
└────────┬────────┘
         │
         │ HTTP/REST
         ↓
┌─────────────────┐
│  Backend API    │ (Express)
│   (Port 5000)   │
└────────┬────────┘
         │
         │ SQL
         ↓
┌─────────────────┐
│   PostgreSQL    │ (Port 5432)
│  tour_scheduler │
└─────────────────┘
```

## Key Database Tables
- **guides** - Tour guides with contact info
- **tours** - Excursions with department, date, required staff
- **departments** - Team groups (Free Tours, Imserso, Cruise ships)
- **assignments** - Links guides to tours with state tracking
- **availability** - Days guides are NOT available (external work, off-days)

## Next Integration Points
- [ ] WhatsApp API (Twilio) for automated notifications
- [ ] Guide confirmation link (email + WhatsApp)
- [ ] Real-time updates (Socket.io or WebSocket)
- [ ] Authentication (JWT for supervisors)
- [ ] Guide availability self-service panel

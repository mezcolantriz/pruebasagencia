# 🎮 Pong - Primera Prueba

Una aplicación web para gestionar la disponibilidad de guías turísticos en múltiples departamentos con un calendario compartido. **Nota: Este es un proyecto de prueba inicial (Pong) para validar conceptos y estructura básica.**

## ¿Qué hace?

Esta aplicación es un **planificador inteligente de guías turísticos** que permite:

- 📅 **Gestión de Calendario**: Vista centralizada de todos los tours programados
- 👥 **Disponibilidad de Guías**: Registro y seguimiento de cuándo están disponibles los guías
- 🏢 **Organización por Departamentos**: Diferentes tipos de tours (tours gratis, cruceros, etc.)
- 📍 **Seguimiento de Asignaciones**: Controla el estado de cada guía (asignado → contactado → confirmado)
- 💬 **Integración WhatsApp**: Preparada para notificaciones automáticas
- ⚡ **Disponibilidad en Tiempo Real**: Información actualizada al instante

## Características Implementadas
✅ Vista de calendario para supervisores
✅ Gestión de disponibilidad de guías
✅ Organización de tours por departamentos
✅ Estados de asignación (asignado → contactado → confirmado)
✅ Hooks de integración WhatsApp
✅ Seguimiento en tiempo real

## Documentación del Código
📝 **Todo el código está ampliamente comentado** explicando:
- Qué hace cada endpoint (Backend)
- Cómo funcionan las máquinas de estado (Asignaciones)
- Responsabilidades de cada componente (Frontend)
- Relaciones de la base de datos (Schema)

Comienza por: `backend/server.js`, `frontend/src/App.js`, `docs/schema.sql`

## Stack Tecnológico
- **Backend**: Node.js + Express + SQLite
- **Frontend**: React + Axios
- **Base de Datos**: SQLite (sin instalación necesaria, basada en archivos)

## Inicio Rápido

### 1. Configurar Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

El backend se encargará automáticamente de:
- Crear el archivo de base de datos SQLite (`tour_scheduler.db`)
- Cargar el esquema en la primera ejecución
- Poblar datos de ejemplo

### 2. Configurar Frontend
```bash
cd frontend
npm install
npm start
```

La aplicación se abrirá en http://localhost:3000

**Para instrucciones detalladas de pruebas locales, consulta [LOCAL_TESTING.md](LOCAL_TESTING.md)**

## Configuración de Datos Iniciales

Ejecuta este script para agregar datos de ejemplo:

```sql
-- Agregar departamentos
INSERT INTO departments (name) VALUES 
  ('Free Tours'),
  ('Imserso Tours'),
  ('Cruise - Ship 1'),
  ('Cruise - Ship 2');

-- Agregar guías
INSERT INTO guides (name, phone, email) VALUES 
  ('Juan García', '600123456', 'juan@example.com'),
  ('María López', '600234567', 'maria@example.com'),
  ('Carlos Rodríguez', '600345678', 'carlos@example.com'),
  ('Ana Martínez', '600456789', 'ana@example.com');

-- Agregar un tour de ejemplo (cambia department_id según sea necesario)
INSERT INTO tours (name, date, time, department_id, required_guides) VALUES 
  ('Alhambra Classic Tour', '2025-05-10', '09:00', 
    (SELECT id FROM departments WHERE name = 'Free Tours'), 2);
```

## Endpoints de la API

### Tours
- `GET /api/tours?date=YYYY-MM-DD&departmentId=UUID` - Listar tours
- `POST /api/tours` - Crear tour

### Guías
- `GET /api/guides` - Listar todos los guías
- `POST /api/guides` - Agregar guía

### Asignaciones
- `GET /api/assignments?guideId=UUID&tourId=UUID&state=confirmed` - Listar asignaciones
- `POST /api/assignments` - Crear asignación
- `PATCH /api/assignments/:id` - Actualizar estado de asignación

### Disponibilidad
- `GET /api/availability/:guideId` - Obtener disponibilidad del guía
- `POST /api/availability` - Marcar disponibilidad

### Calendario
- `GET /api/calendar/:departmentId?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Vista completa del calendario

## Decisiones Clave de Arquitectura

1. **Database-first**: All business logic relies on proper data structure
2. **State machine**: Assignments follow strict state transitions (assigned → contacted → confirmed)
3. **Availability tracking**: Guides can block days (external work, off-days)
4. **Department isolation**: Each department sees only their tours and can assign from shared guide pool
5. **WhatsApp hooks**: API marks `whatsapp_sent` field; integration done separately

## Next Steps

- [ ] Add guide-side confirmation link (via WhatsApp)
- [ ] Real-time updates (WebSocket for calendar refresh)
- [ ] Guide availability calendar view (guides mark unavailable days)
- [ ] Department user authentication
- [ ] Email notifications backup
- [ ] Admin panel for guide management

## Notes

- Guides **cannot see** the calendar
- Only supervisors can assign guides
- Multiple departments can compete for the same guides
- WhatsApp integration is currently marked but not auto-sent (implement via Twilio/WhatsApp API)

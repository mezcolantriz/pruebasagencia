import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './GeneralCalendar.css';

function GeneralCalendar({ startDate, endDate }) {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('month'); // month or week

  useEffect(() => {
    fetchAllTours();
  }, [startDate, endDate]);

  const fetchAllTours = async () => {
    setLoading(true);
    try {
      // Get tours from all departments
      const departments = await axios.get('/api/departments');
      const allTours = [];

      for (const dept of departments.data) {
        const res = await axios.get(`/api/calendar/${dept.id}`, {
          params: { startDate, endDate },
        });
        allTours.push(...res.data.map(t => ({ ...t, dept_name: dept.name })));
      }

      allTours.sort((a, b) => new Date(a.date) - new Date(b.date));
      setTours(allTours);
    } catch (err) {
      console.error('Error fetching tours:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const renderMonthView = () => {
    const start = new Date(startDate);
    const daysInMonth = getDaysInMonth(start);
    const firstDay = getFirstDayOfMonth(start);
    const days = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayTours = tours.filter(t => t.date === dateStr);

      days.push(
        <div key={`day-${day}`} className="calendar-day">
          <div className="day-number">{day}</div>
          <div className="day-tours">
            {dayTours.map(tour => (
              <div key={tour.tour_id} className="tour-mini">
                <div className="tour-mini-name">{tour.tour_name}</div>
                <div className="tour-mini-dept">{tour.dept_name}</div>
                <div className="tour-mini-time">{tour.time}</div>
                {tour.assigned_guides > 0 && (
                  <div className="tour-mini-guides">
                    👥 {tour.assigned_guides}/{tour.required_guides}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderWeekView = () => {
    const start = new Date(startDate);
    const weekTours = tours.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= start && tDate <= new Date(endDate);
    });

    // Group by date
    const dateGroups = {};
    weekTours.forEach(tour => {
      if (!dateGroups[tour.date]) {
        dateGroups[tour.date] = [];
      }
      dateGroups[tour.date].push(tour);
    });

    return Object.entries(dateGroups).map(([date, dayTours]) => (
      <div key={date} className="week-day">
        <div className="week-day-header">
          <strong>{new Date(date).toLocaleDateString('es-ES', { weekday: 'long', month: 'short', day: 'numeric' })}</strong>
        </div>
        <div className="week-day-tours">
          {dayTours.map(tour => (
            <div key={tour.tour_id} className="tour-week-item">
              <div className="tour-week-top">
                <span className="tour-week-name">{tour.tour_name}</span>
                <span className="tour-week-time">⏰ {tour.time}</span>
              </div>
              <div className="tour-week-details">
                <span className="tour-week-dept">{tour.dept_name}</span>
                <span className="tour-week-guides">
                  👥 {tour.assigned_guides}/{tour.required_guides}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    ));
  };

  if (loading) {
    return <div className="general-calendar">Cargando calendario general...</div>;
  }

  return (
    <div className="general-calendar">
      <div className="calendar-header">
        <h2>📅 Calendario General de Tours</h2>
        <div className="view-controls">
          <button
            className={`view-btn ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            Mes
          </button>
          <button
            className={`view-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            Semana
          </button>
        </div>
      </div>

      {tours.length === 0 ? (
        <div className="no-tours-message">
          No hay tours programados en este período
        </div>
      ) : viewMode === 'month' ? (
        <div className="month-view">
          <div className="calendar-weekdays">
            <div>Dom</div>
            <div>Lun</div>
            <div>Mar</div>
            <div>Mié</div>
            <div>Jue</div>
            <div>Vie</div>
            <div>Sáb</div>
          </div>
          <div className="calendar-grid">
            {renderMonthView()}
          </div>
        </div>
      ) : (
        <div className="week-view">
          {renderWeekView()}
        </div>
      )}
    </div>
  );
}

export default GeneralCalendar;

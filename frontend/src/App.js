// ============================================
// TOUR GUIDE SCHEDULER - MAIN APP
// React component for supervisor dashboard
// ============================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Calendar from './components/Calendar';
import AssignmentPanel from './components/AssignmentPanel';
import AddGuide from './components/AddGuide';
import AddTour from './components/AddTour';
import GeneralCalendar from './components/GeneralCalendar';

// Configure axios to use backend API
axios.defaults.baseURL = 'http://localhost:5000';

function App() {
  // Page navigation state
  const [currentPage, setCurrentPage] = useState('general-calendar'); // general-calendar, calendar, addGuide, addTour

  // State variables for managing app data
  const [tours, setTours] = useState([]); // Tours for selected department and date range
  const [guides, setGuides] = useState([]); // All available guides
  const [departments, setDepartments] = useState([]); // All departments
  const [selectedDept, setSelectedDept] = useState(null); // Currently selected department
  
  // Date range for filtering tours
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  // Load departments and guides on initial mount
  useEffect(() => {
    fetchDepartments();
    fetchGuides();
  }, []);

  // Reload tours whenever department or date range changes
  useEffect(() => {
    if (selectedDept) {
      fetchTours();
    }
  }, [selectedDept, startDate, endDate]);

  // Fetch all departments from API
  const fetchDepartments = async () => {
    try {
      const res = await axios.get('/api/departments');
      setDepartments(res.data);
      // Auto-select "Free Tours" if it exists, otherwise first department
      const freeTours = res.data.find(d => d.name === 'Free Tours');
      if (freeTours) {
        setSelectedDept(freeTours.id);
      } else if (res.data.length > 0) {
        setSelectedDept(res.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  // Fetch all guides from API (used for assignment dropdown)
  const fetchGuides = async () => {
    try {
      const res = await axios.get('/api/guides');
      setGuides(res.data);
    } catch (err) {
      console.error('Error fetching guides:', err);
    }
  };

  // Fetch calendar data: tours with assignments for selected department
  const fetchTours = async () => {
    try {
      const res = await axios.get('/api/calendar/' + selectedDept, {
        params: { startDate, endDate },
      });
      setTours(res.data);
    } catch (err) {
      console.error('Error fetching tours:', err);
    }
  };

  // Refresh tour data (called after creating assignments)
  const refreshTours = () => {
    fetchTours();
  };

  // Refresh all data after adding a guide
  const handleGuideAdded = () => {
    fetchGuides();
    fetchTours();
  };

  // Refresh all data after adding a tour
  const handleTourAdded = () => {
    fetchTours();
  };

  return (
    <div className="app">
      {/* Header */}
      <header>
        <h1>📅 Tour Guide Scheduler</h1>
      </header>

      {/* Navigation tabs */}
      <nav className="main-nav">
        <button 
          className={`nav-button ${currentPage === 'general-calendar' ? 'active' : ''}`}
          onClick={() => setCurrentPage('general-calendar')}
        >
          🗓️ Todos los Tours
        </button>
        <button 
          className={`nav-button ${currentPage === 'calendar' ? 'active' : ''}`}
          onClick={() => setCurrentPage('calendar')}
        >
          📋 Mi Departamento
        </button>
        <button 
          className={`nav-button ${currentPage === 'addGuide' ? 'active' : ''}`}
          onClick={() => setCurrentPage('addGuide')}
        >
          👤 Add Guide
        </button>
        <button 
          className={`nav-button ${currentPage === 'addTour' ? 'active' : ''}`}
          onClick={() => setCurrentPage('addTour')}
        >
          📍 Add Tour
        </button>
      </nav>

      {/* GENERAL CALENDAR PAGE */}
      {currentPage === 'general-calendar' && (
        <div className="general-calendar-container">
          <GeneralCalendar startDate={startDate} endDate={endDate} />
        </div>
      )}

      {/* CALENDAR PAGE */}
      {currentPage === 'calendar' && (
        <>
          {/* Control Panel: Department and Date Filters */}
          <div className="controls">
            <div className="control-group">
              <label>Department:</label>
              <select value={selectedDept || ''} onChange={(e) => setSelectedDept(e.target.value)}>
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label>From:</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>

            <div className="control-group">
              <label>To:</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          {/* Main Content: Calendar view + Assignment panel */}
          <div className="main-content">
            {/* Left side: Calendar showing tours and assignments */}
            <Calendar tours={tours} guides={guides} onRefresh={refreshTours} />
            
            {/* Right side: Panel to add new assignments */}
            <AssignmentPanel guides={guides} tours={tours} onAssign={refreshTours} />
          </div>
        </>
      )}

      {/* ADD GUIDE PAGE */}
      {currentPage === 'addGuide' && (
        <div className="page-content">
          <AddGuide onGuideAdded={handleGuideAdded} />
        </div>
      )}

      {/* ADD TOUR PAGE */}
      {currentPage === 'addTour' && (
        <div className="page-content">
          <AddTour onTourAdded={handleTourAdded} />
        </div>
      )}
    </div>
  );
}

export default App;

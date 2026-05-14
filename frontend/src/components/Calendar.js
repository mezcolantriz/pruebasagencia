// ============================================
// CALENDAR COMPONENT
// Displays tours with assignments and state controls
// ============================================

import React, { useState } from 'react';
import axios from 'axios';
import './Calendar.css';

// Map assignment states to colors for visual feedback
const stateColors = {
  assigned: '#ffc107',     // Yellow: newly assigned
  contacted: '#2196f3',    // Blue: guide has been contacted
  confirmed: '#4caf50',    // Green: guide confirmed
  pending: '#ff9800',      // Orange: waiting for confirmation
};

function Calendar({ tours, guides, onRefresh }) {
  // Track which tour details are expanded (not used yet, for future)
  const [selectedTour, setSelectedTour] = useState(null);

  /**
   * Update assignment state in the database
   * Follows state machine: assigned → contacted → confirmed → pending
   * 
   * @param {string} assignmentId - UUID of the assignment to update
   * @param {string} newState - New state value
   */
  const handleStateChange = async (assignmentId, newState) => {
    try {
      await axios.patch(`/api/assignments/${assignmentId}`, {
        state: newState,
        // Set contacted_at timestamp when moving to "contacted" state
        contactedAt: newState === 'contacted' ? new Date().toISOString() : null,
        // Set confirmed_at timestamp when moving to "confirmed" state
        confirmedAt: newState === 'confirmed' ? new Date().toISOString() : null,
      });
      // Refresh calendar to show updated state
      onRefresh();
    } catch (err) {
      console.error('Error updating assignment:', err);
    }
  };

  /**
   * Send WhatsApp notification to guide
   * Currently mocked - ready for Twilio integration
   * 
   * @param {string} assignmentId - UUID of the assignment
   * @param {string} guideName - Guide's name for alert message
   * @param {string} tourName - Tour name for alert message
   */
  const handleSendWhatsApp = async (assignmentId, guideName, tourName) => {
    try {
      // Mark whatsapp_sent flag as true, also update state to "contacted"
      await axios.patch(`/api/assignments/${assignmentId}`, {
        whatsappSent: true,
        state: 'contacted',
      });
      alert(`✅ WhatsApp message queued for sending to ${guideName} for tour: ${tourName}`);
      onRefresh();
    } catch (err) {
      console.error('Error sending WhatsApp:', err);
    }
  };

  return (
    <div className="calendar-container">
      <h2>📋 Tours Calendar</h2>

      {/* Show message if no tours exist for this department/date range */}
      {tours.length === 0 ? (
        <div className="no-tours">No tours scheduled for this period</div>
      ) : (
        <div className="tours-list">
          {/* Render each tour as a card */}
          {tours.map((tour) => (
            <div key={tour.tour_id} className="tour-card">
              {/* Tour header with title and date */}
              <div className="tour-header">
                <h3>{tour.tour_name}</h3>
                <span className="tour-date">📅 {new Date(tour.date).toLocaleDateString()}</span>
              </div>

              {/* Tour metadata: time and guide count */}
              <div className="tour-meta">
                <span>⏰ {tour.time || 'All day'}</span>
                <span>👥 {tour.assigned_guides}/{tour.required_guides} guides assigned</span>
              </div>

              {/* List of guides assigned to this tour */}
              {tour.assignments && tour.assignments.length > 0 ? (
                <div className="assignments">
                  {tour.assignments.map((assignment) => (
                    <div key={assignment.id} className="assignment-item">
                      {/* Guide name with languages and certificate badge */}
                      <div className="assignment-info">
                        <div className="guide-header">
                          <span className="guide-name">{assignment.guide_name}</span>
                          {assignment.has_official_certificate && (
                            <span className="certificate-badge" title="Official Guide Certificate">📜</span>
                          )}
                        </div>
                        
                        {/* Languages with flags */}
                        {assignment.languages && (
                          <div className="guide-languages">
                            {JSON.parse(assignment.languages || '[]').map((lang) => (
                              <span key={lang.lang} className="language-flag" title={lang.lang}>
                                {lang.flag}
                              </span>
                            ))}
                          </div>
                        )}
                        
                        <span
                          className="state-badge"
                          style={{ backgroundColor: stateColors[assignment.state] }}
                        >
                          {assignment.state}
                        </span>
                      </div>

                      {/* Action buttons: WhatsApp + state selector (if not confirmed) */}
                      <div className="assignment-actions">
                        {assignment.state !== 'confirmed' && (
                          <>
                            {/* WhatsApp notification button */}
                            <button
                              onClick={() => handleSendWhatsApp(assignment.id, assignment.guide_name, tour.tour_name)}
                              title="Send WhatsApp"
                            >
                              💬
                            </button>
                            
                            {/* State transition dropdown */}
                            <select
                              value={assignment.state}
                              onChange={(e) => handleStateChange(assignment.id, e.target.value)}
                              className="state-select"
                            >
                              <option value="assigned">Assigned</option>
                              <option value="contacted">Contacted</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="pending">Pending</option>
                            </select>
                          </>
                        )}
                        
                        {/* Show checkmark for confirmed assignments (no actions available) */}
                        {assignment.state === 'confirmed' && (
                          <span className="confirmed-badge">✅ Confirmed</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Show message if no guides assigned to this tour yet */
                <div className="no-assignments">No guides assigned yet</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Calendar;

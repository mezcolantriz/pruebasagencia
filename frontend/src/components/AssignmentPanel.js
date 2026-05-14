// ============================================
// ASSIGNMENT PANEL COMPONENT
// Form to assign guides to tours with smart filtering
// ============================================

import React, { useState, useMemo } from 'react';
import axios from 'axios';
import './AssignmentPanel.css';

function AssignmentPanel({ guides, tours, onAssign }) {
  // Form state
  const [selectedTour, setSelectedTour] = useState('');
  const [selectedGuide, setSelectedGuide] = useState('');
  const [requiredCertificate, setRequiredCertificate] = useState(false);
  const [requiredLanguages, setRequiredLanguages] = useState([]);
  const [loading, setLoading] = useState(false);

  const languageOptions = [
    { code: 'ES', flag: '🇪🇸', name: 'Español' },
    { code: 'EN', flag: '🇬🇧', name: 'Inglés' },
    { code: 'FR', flag: '🇫🇷', name: 'Francés' },
    { code: 'DE', flag: '🇩🇪', name: 'Alemán' },
    { code: 'IT', flag: '🇮🇹', name: 'Italiano' },
    { code: 'PT', flag: '🇵🇹', name: 'Portugués' }
  ];

  // Get all guides already assigned to the selected tour
  const assignedGuideIds = useMemo(() => {
    if (!selectedTour) return [];
    const tour = tours.find(t => t.tour_id === selectedTour);
    return tour?.assignments?.map(a => a.guide_id) || [];
  }, [selectedTour, tours]);

  // Filter guides based on: availability, languages, and certificate
  const availableGuides = useMemo(() => {
    return guides.filter(guide => {
      // 1. Must not be already assigned to this tour
      if (assignedGuideIds.includes(guide.id)) return false;

      // 2. If certificate is required, guide must have it
      if (requiredCertificate && !guide.has_official_certificate) return false;

      // 3. If languages are specified, guide must have ALL of them
      if (requiredLanguages.length > 0) {
        try {
          const guideLanguages = JSON.parse(guide.languages || '[]');
          const guideLangs = guideLanguages.map(l => l.lang);
          const hasAllLanguages = requiredLanguages.every(lang => guideLangs.includes(lang));
          if (!hasAllLanguages) return false;
        } catch (e) {
          return false;
        }
      }

      return true;
    });
  }, [guides, assignedGuideIds, requiredCertificate, requiredLanguages]);

  const toggleLanguage = (langCode) => {
    setRequiredLanguages(prev =>
      prev.includes(langCode)
        ? prev.filter(l => l !== langCode)
        : [...prev, langCode]
    );
  };

  const handleAssign = async () => {
    if (!selectedGuide || !selectedTour) {
      alert('Por favor selecciona un guía y un tour');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/assignments', {
        guideId: selectedGuide,
        tourId: selectedTour,
        assignedBy: 'Supervisor',
      });

      setSelectedGuide('');
      setSelectedTour('');
      setRequiredCertificate(false);
      setRequiredLanguages([]);
      
      onAssign();
      alert('✅ ¡Guía asignado exitosamente!');
    } catch (err) {
      if (err.response?.status === 409) {
        alert('⚠️ Este guía ya está asignado a este tour');
      } else {
        alert('Error al asignar guía: ' + err.response?.data?.error);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedTourData = tours.find(t => t.tour_id === selectedTour);

  return (
    <div className="assignment-panel">
      <h3>➕ Asignar Guía</h3>

      {/* Tour selector */}
      <div className="form-group">
        <label>Tour:</label>
        <select value={selectedTour} onChange={(e) => {
          setSelectedTour(e.target.value);
          setSelectedGuide('');
        }}>
          <option value="">-- Selecciona tour --</option>
          {tours.map((tour) => (
            <option key={tour.tour_id} value={tour.tour_id}>
              {tour.tour_name} ({new Date(tour.date).toLocaleDateString()})
            </option>
          ))}
        </select>
      </div>

      {selectedTourData && (
        <>
          {/* Tour info */}
          <div className="tour-info">
            <div className="info-row">
              <span>⏰ {selectedTourData.time}</span>
              <span>👥 {selectedTourData.assigned_guides}/{selectedTourData.required_guides} asignados</span>
            </div>
            {selectedTourData.duration_minutes && (
              <div className="info-row">
                <span>⏱️ {selectedTourData.duration_minutes} min</span>
              </div>
            )}
          </div>

          {/* Filters section */}
          <div className="filters-section">
            <h4>Filtros de búsqueda</h4>
            
            {/* Certificate requirement */}
            <div className="filter-group checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={requiredCertificate}
                  onChange={(e) => setRequiredCertificate(e.target.checked)}
                />
                📜 Requiere carnet oficial
              </label>
            </div>

            {/* Languages requirement */}
            <div className="filter-group">
              <label>Idiomas requeridos:</label>
              <div className="language-filter">
                {languageOptions.map(lang => (
                  <button
                    key={lang.code}
                    className={`lang-btn ${requiredLanguages.includes(lang.code) ? 'active' : ''}`}
                    onClick={() => toggleLanguage(lang.code)}
                    title={lang.name}
                  >
                    {lang.flag}
                  </button>
                ))}
              </div>
            </div>

            {/* Available guides count */}
            <div className="filter-info">
              {availableGuides.length === 0 ? (
                <span className="no-guides">⚠️ No hay guías disponibles con estos criterios</span>
              ) : (
                <span className="guides-count">✅ {availableGuides.length} guía{availableGuides.length !== 1 ? 's' : ''} disponible{availableGuides.length !== 1 ? 's' : ''}</span>
              )}
            </div>
          </div>

          {/* Available guides grid */}
          {availableGuides.length > 0 && (
            <div className="available-guides-section">
              <h4>👥 Guías disponibles</h4>
              <div className="guides-grid">
                {availableGuides.map((guide) => {
                  let guideLanguages = [];
                  try {
                    guideLanguages = JSON.parse(guide.languages || '[]');
                  } catch (e) {}
                  
                  const isSelected = selectedGuide === guide.id;
                  
                  return (
                    <div 
                      key={guide.id}
                      className={`guide-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedGuide(guide.id)}
                    >
                      <div className="guide-card-name">{guide.name}</div>
                      <div className="guide-card-langs">
                        {guideLanguages.map(l => l.flag).join('')}
                      </div>
                      {guide.has_official_certificate && (
                        <div className="guide-card-cert">📜</div>
                      )}
                      <div className="guide-card-select">
                        {isSelected ? '✓ Seleccionado' : 'Seleccionar'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Guide selector (for keyboard/accessibility) */}
          <div className="form-group" style={{ display: 'none' }}>
            <label>Guía:</label>
            <select value={selectedGuide} onChange={(e) => setSelectedGuide(e.target.value)}>
              <option value="">-- Selecciona guía --</option>
              {availableGuides.map((guide) => (
                <option key={guide.id} value={guide.id}>
                  {guide.name}
                </option>
              ))}
            </select>
          </div>

          {/* Assign button */}
          <button 
            onClick={handleAssign} 
            disabled={loading || !selectedGuide}
            className="btn-assign"
          >
            {loading ? '⏳ Asignando...' : '✓ Asignar'}
          </button>
        </>
      )}
    </div>
  );
}

export default AssignmentPanel;

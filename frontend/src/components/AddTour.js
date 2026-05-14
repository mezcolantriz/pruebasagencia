import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AddTour({ onTourAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '09:00',
    duration_minutes: 120,
    department_id: '',
    required_guides: 1,
    notes: ''
  });
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await axios.get('/api/departments');
      setDepartments(res.data);
      if (res.data.length > 0) {
        setFormData(prev => ({ ...prev, department_id: res.data[0].id }));
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tours', formData);
      setMessage('✅ Tour creado exitosamente');
      setFormData({
        name: '',
        date: '',
        time: '09:00',
        duration_minutes: 120,
        department_id: departments.length > 0 ? departments[0].id : '',
        required_guides: 1,
        notes: ''
      });
      if (onTourAdded) onTourAdded();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`❌ Error: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="add-tour-form">
      <h3>📅 Crear Nuevo Tour</h3>
      {message && <div className="message">{message}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre del Tour:</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Ej: Alhambra Classic Tour"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Departamento:</label>
            <select
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
              required
            >
              <option value="">Seleccionar...</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Fecha:</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Hora de inicio:</label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Duración (minutos):</label>
            <input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
              min="30"
              step="15"
            />
          </div>

          <div className="form-group">
            <label>Guías requeridos:</label>
            <input
              type="number"
              value={formData.required_guides}
              onChange={(e) => setFormData({ ...formData, required_guides: parseInt(e.target.value) })}
              min="1"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Notas (opcional):</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Tamaño de grupo, requisitos especiales, etc."
            rows="3"
          />
        </div>

        <button type="submit" className="btn-submit">✅ Crear Tour</button>
      </form>
    </div>
  );
}

export default AddTour;

import React, { useState } from 'react';
import axios from 'axios';

function AddGuide({ onGuideAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    languages: [],
    has_official_certificate: false
  });
  const [selectedLang, setSelectedLang] = useState('ES');
  const [message, setMessage] = useState('');

  const langOptions = [
    { code: 'ES', flag: '🇪🇸', name: 'Español' },
    { code: 'EN', flag: '🇬🇧', name: 'Inglés' },
    { code: 'FR', flag: '🇫🇷', name: 'Francés' },
    { code: 'DE', flag: '🇩🇪', name: 'Alemán' },
    { code: 'IT', flag: '🇮🇹', name: 'Italiano' },
    { code: 'PT', flag: '🇵🇹', name: 'Portugués' }
  ];

  const addLanguage = () => {
    const lang = langOptions.find(l => l.code === selectedLang);
    if (lang && !formData.languages.find(l => l.lang === selectedLang)) {
      setFormData({
        ...formData,
        languages: [...formData.languages, { lang: selectedLang, flag: lang.flag }]
      });
    }
  };

  const removeLanguage = (langCode) => {
    setFormData({
      ...formData,
      languages: formData.languages.filter(l => l.lang !== langCode)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        languages: JSON.stringify(formData.languages)
      };
      await axios.post('/api/guides', payload);
      setMessage('✅ Guía agregado exitosamente');
      setFormData({
        name: '',
        phone: '',
        email: '',
        languages: [],
        has_official_certificate: false
      });
      if (onGuideAdded) onGuideAdded();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`❌ Error: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="add-guide-form">
      <h3>➕ Agregar Nuevo Guía</h3>
      {message && <div className="message">{message}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre:</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Ej: Juan García López"
          />
        </div>

        <div className="form-group">
          <label>Teléfono:</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="Ej: 600123456"
          />
        </div>

        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Ej: juan@example.com"
          />
        </div>

        <div className="form-group">
          <label>Idiomas:</label>
          <div className="lang-selector">
            <select value={selectedLang} onChange={(e) => setSelectedLang(e.target.value)}>
              {langOptions.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={addLanguage}>Agregar</button>
          </div>
          <div className="lang-list">
            {formData.languages.map(lang => (
              <span key={lang.lang} className="lang-badge">
                {lang.flag} {lang.lang}
                <button type="button" onClick={() => removeLanguage(lang.lang)}>✕</button>
              </span>
            ))}
          </div>
        </div>

        <div className="form-group checkbox">
          <label>
            <input
              type="checkbox"
              checked={formData.has_official_certificate}
              onChange={(e) => setFormData({ ...formData, has_official_certificate: e.target.checked })}
            />
            ✓ Tiene carnet de guía oficial
          </label>
        </div>

        <button type="submit" className="btn-submit">💾 Guardar Guía</button>
      </form>
    </div>
  );
}

export default AddGuide;

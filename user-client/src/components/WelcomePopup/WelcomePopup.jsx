import React, { useState } from 'react';
import './WelcomePopup.css';

const WelcomePopup = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    numberOfPersons: '',
    address: '',
    contact: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.contact) {
      alert('Please fill Name and Contact fields');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="welcome-popup-overlay">
      <div className="welcome-popup-glass">
        
        <div className="popup-header-section">
          <h1>Good evening</h1>
          <p>Place you order here</p>
        </div>

        {/* ✅ REMOVED: Category icons section completely deleted */}

        <div className="form-title-section">
          <h2>Enter Your Details</h2>
        </div>

        <div className="popup-form-fields">
          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder=""
            />
          </div>

          <div className="input-group">
            <label>Number of Person</label>
            <input
              type="number"
              name="numberOfPersons"
              value={formData.numberOfPersons}
              onChange={handleInputChange}
              placeholder=""
              min="1"
            />
          </div>

          <div className="input-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder=""
            />
          </div>

          <div className="input-group">
            <label>Contact</label>
            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleInputChange}
              placeholder=""
            />
          </div>
        </div>

        <button className="order-now-button" onClick={handleSubmit}>
          Order Now
        </button>
      </div>
    </div>
  );
};

export default WelcomePopup;

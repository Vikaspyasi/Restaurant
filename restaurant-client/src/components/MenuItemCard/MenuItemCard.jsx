import React from 'react';
import './MenuItemCard.css';
import { FaEdit, FaTrash, FaClock } from 'react-icons/fa';


const MenuItemCard = ({ item, onEdit, onDelete }) => {
  return (
    <div className="menu-item-card">
      <div className="menu-item-image">
        {item.image ? (
          <img src={item.image} alt={item.name} />
        ) : (
          <div className="no-image">
            <span>No Image</span>
          </div>
        )}
        <span className={`availability-badge ${item.isAvailable ? 'available' : 'unavailable'}`}>
          {item.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="menu-item-content">
        <div className="item-header">
          <h3>{item.name}</h3>
          <span className="category-tag">{item.category}</span>
        </div>

        {item.description && (
          <p className="item-description">{item.description}</p>
        )}

        <div className="item-details">
          <div className="price-section">
            <span className="price">₹{item.price}</span>
          </div>
          <div className="time-section">
            <FaClock />
            <span>{item.preparationTime} min</span>
          </div>
        </div>

        <div className="item-actions">
          <button className="edit-btn" onClick={() => onEdit(item)}>
            <FaEdit /> Edit
          </button>
          <button className="delete-btn" onClick={() => onDelete(item._id)}>
            <FaTrash /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;

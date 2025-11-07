import React from 'react';
import './TableCard.css';
import { FaTrash, FaChair } from 'react-icons/fa';


const TableCard = ({ table, onDelete }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return '#ecf0f1';
      case 'reserved':
        return '#2ecc71';
      case 'occupied':
        return '#e74c3c';
      default:
        return '#ecf0f1';
    }
  };

  return (
    <div 
      className="table-card" 
      style={{ borderLeft: `5px solid ${getStatusColor(table.status)}` }}
    >
      <div className="table-card-header">
        <h3>Table {table.tableNumber.toString().padStart(2, '0')}</h3>
        {table.status !== 'reserved' && (
          <button
            className="delete-btn"
            onClick={() => onDelete(table._id, table.status)}
            title="Delete table"
          >
            <FaTrash />
          </button>
        )}
      </div>

      {table.tableName && (
        <p className="table-name">{table.tableName}</p>
      )}

      <div className="table-info">
        <div className="capacity-info">
          <FaChair />
          <span>{table.capacity} Chairs</span>
        </div>
        <span className={`status-badge ${table.status}`}>
          {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
        </span>
      </div>

      {table.status === 'reserved' && table.reservedBy && (
        <div className="reservation-info">
          <p><strong>{table.reservedBy.customerName}</strong></p>
          <p>{table.reservedBy.numberOfPersons} persons</p>
        </div>
      )}
    </div>
  );
};

export default TableCard;


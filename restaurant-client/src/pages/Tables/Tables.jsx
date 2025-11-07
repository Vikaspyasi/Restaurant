import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Tables.css';
import TableCard from '../../components/TableCard/TableCard';
import { FaSearch, FaPlus } from 'react-icons/fa';

const Tables = () => {
  const [tables, setTables] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTable, setNewTable] = useState({
    tableName: '',
    capacity: 2
  });

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tables');
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tables', newTable);
      setShowCreateModal(false);
      setNewTable({ tableName: '', capacity: 2 });
      fetchTables();
    } catch (error) {
      console.error('Error creating table:', error);
    }
  };

  const handleDeleteTable = async (tableId, status) => {
    if (status === 'reserved') {
      alert('Cannot delete reserved table!');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this table?')) {
      try {
        await axios.delete(`http://localhost:5000/api/tables/${tableId}`);
        fetchTables();
      } catch (error) {
        console.error('Error deleting table:', error);
      }
    }
  };

  const filteredTables = tables.filter(table =>
    table.tableNumber.toString().includes(searchQuery) ||
    table.tableName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="tables-page">
      <div className="tables-header">
        <h1>Tables</h1>
        <div className="tables-header-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search tables..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </div>

      <div className="tables-grid">
        {filteredTables.map(table => (
          <TableCard
            key={table._id}
            table={table}
            onDelete={handleDeleteTable}
            
          />
        ))}
        
        <div className="table-card create-table-card" onClick={() => setShowCreateModal(true)}>
          <div className="create-table-content">
            <FaPlus className="plus-icon" />
            <p>Table {tables.length + 1}</p>
            <span>Click to create</span>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Table</h2>
            <form onSubmit={handleCreateTable}>
              <div className="form-group">
                <label>Table Name (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter table name"
                  value={newTable.tableName}
                  onChange={(e) => setNewTable({ ...newTable, tableName: e.target.value })}
                />
              </div>
              
              <div className="form-group">
                <label>Chair Capacity</label>
                <select
                  value={newTable.capacity}
                  onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                  required
                >
                  <option value={2}>2 Chairs</option>
                  <option value={4}>4 Chairs</option>
                  <option value={6}>6 Chairs</option>
                  <option value={8}>8 Chairs</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-cancel">
                  Cancel
                </button>
                <button type="submit" className="btn-create">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="tables-info">
        <p>Total Tables: <strong>{tables.length}</strong> / 30</p>
        <p className="info-note">
          • Reserved tables cannot be deleted<br/>
          • Tables are booked based on number of persons<br/>
          • Available sizes: 2, 4, 6, 8 chairs
        </p>
      </div>
    </div>
  );
};

export default Tables;

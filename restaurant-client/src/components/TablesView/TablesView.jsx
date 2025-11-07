import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TablesView.css';

const TablesView = () => {
  const [tables, setTables] = useState([]);
  const [reservedTables, setReservedTables] = useState(new Set());

  useEffect(() => {
    fetchTables();
    fetchActiveOrders();
    
    // ✅ Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchActiveOrders();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchTables = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tables');
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  };

  // Fetch active orders to determine reserved tables
  const fetchActiveOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      const activeOrders = response.data;
      
      const now = new Date();
      const reserved = new Set();
      
      // ✅ Check each order if it's still in preparation time
      activeOrders.forEach(order => {
        // Only consider dine-in orders
        if (order.orderType === 'dineIn' && order.tableNumber) {
          const orderEndTime = new Date(order.endTime);
          
          // ✅ If order is within preparation time, mark table as reserved
          if (now < orderEndTime && (order.status === 'processing' || order.status === 'served')) {
            reserved.add(order.tableNumber);
            console.log(`✅ Table ${order.tableNumber} reserved until ${orderEndTime.toLocaleTimeString()}`);
          } else {
            console.log(`⏰ Table ${order.tableNumber} preparation time completed, now available`);
          }
        }
      });
      
      setReservedTables(reserved);
      console.log('Reserved tables:', Array.from(reserved));
      
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // ✅ Determine table status
  const getTableStatus = (tableNumber) => {
    return reservedTables.has(tableNumber) ? 'reserved' : 'available';
  };

  return (
    <div className="tables-view-section">
      <div className="section-header">
        <h3>Tables</h3>
        <div className="legend">
          <div className="legend-item">
            <span className="legend-dot reserved"></span>
            <span>Reserved</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot available"></span>
            <span>Available</span>
          </div>
        </div>
      </div>

      <div className="tables-calendar-grid">
        {tables.slice(0, 30).map(table => {
          const status = getTableStatus(table.tableNumber);
          return (
            <div 
              key={table._id} 
              className={`table-calendar-item ${status}`}
              title={`Table ${table.tableNumber} - ${status === 'reserved' ? 'Reserved' : 'Available'}`}
            >
              <div className="table-date">
                Table {table.tableNumber.toString().padStart(2, '0')}
              </div>
              <div className="table-number">{table.tableNumber}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TablesView;

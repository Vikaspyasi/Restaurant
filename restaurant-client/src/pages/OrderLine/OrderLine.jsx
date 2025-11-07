import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OrderLine.css';
import OrderCard from '../../components/OrderCard/OrderCard';
import { FaSearch } from 'react-icons/fa';

const OrderLine = () => {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}`, {
        status: newStatus
      });
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (order.tableNumber && order.tableNumber.toString().includes(searchQuery));
    const matchesFilter = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="order-line-page">
      <div className="order-line-header">
        <h1>Order Line</h1>
        <div className="header-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by Order ID or Table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-buttons">
            <button 
              className={filterStatus === 'all' ? 'active' : ''}
              onClick={() => setFilterStatus('all')}
            >
              All
            </button>
            <button 
              className={filterStatus === 'processing' ? 'active' : ''}
              onClick={() => setFilterStatus('processing')}
            >
              Processing
            </button>
            <button 
              className={filterStatus === 'served' ? 'active' : ''}
              onClick={() => setFilterStatus('served')}
            >
              Served
            </button>
            <button 
              className={filterStatus === 'done' ? 'active' : ''}
              onClick={() => setFilterStatus('done')}
            >
              Done
            </button>
          </div>
        </div>
      </div>

      <div className="orders-grid">
        {filteredOrders.map(order => (
          <OrderCard
            key={order._id}
            order={order}
            onStatusChange={handleStatusChange}
            onRefresh={fetchOrders}
          />
        ))}
        
        {filteredOrders.length === 0 && (
          <div className="no-orders">
            <p>No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderLine;

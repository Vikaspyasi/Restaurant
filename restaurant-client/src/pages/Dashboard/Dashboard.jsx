import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';
import Sidebar from '../../components/Sidebar/Sidebar';
import OrderSummary from '../../components/OrderSummary/OrderSummary';
import Revenue from '../../components/Revenue/Revenue';
import { FaUserTie, FaRupeeSign, FaShoppingBag, FaUsers, FaSearch } from 'react-icons/fa';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalClients: 0
  });
  const [chefs, setChefs] = useState([]);
  const [tables, setTables] = useState([]);
  const [reservedTables, setReservedTables] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchAnalytics();
    fetchChefs();
    fetchTables();
    fetchActiveOrders();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders/analytics');
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchChefs = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/chefs');
      setChefs(response.data);
    } catch (error) {
      console.error('Error fetching chefs:', error);
    }
  };

  const fetchTables = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tables');
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  };

  const fetchActiveOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      const now = new Date();
      const reserved = new Set();
      
      response.data.forEach(order => {
        if (order.orderType === 'dineIn' && order.tableNumber) {
          const orderEndTime = new Date(order.endTime);
          if (now < orderEndTime && (order.status === 'processing' || order.status === 'served')) {
            reserved.add(order.tableNumber);
          }
        }
      });
      
      setReservedTables(reserved);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const matchesSearch = (text) => {
    if (!searchQuery.trim()) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  const hasMatches = searchQuery.trim() && (
    matchesSearch('total chefs') ||
    matchesSearch('total revenue') ||
    matchesSearch('total orders') ||
    matchesSearch('total clients') ||
    matchesSearch('order summary') ||
    matchesSearch('revenue') ||
    matchesSearch('tables') ||
    matchesSearch('chef') ||
    chefs.some(chef => matchesSearch(chef.name))
  );

  const showNoResults = searchQuery.trim() && !hasMatches;

  return (
    <>
      <Sidebar />
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="header-top">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <h1 className="page-title">Analytics</h1>
        </div>

        {showNoResults && (
          <div className="no-results">
            <h2>No Results Found</h2>
            <p>Try searching for: Total, Revenue, Orders, Chefs, Tables, etc.</p>
          </div>
        )}

        <div className={`top-stats ${searchQuery && !matchesSearch('total') ? 'blurred' : ''}`}>
          <div className={`stat-card ${!matchesSearch('total chefs') && searchQuery ? 'blurred' : ''}`}>
            <div className="stat-icon blue">
              <FaUserTie />
            </div>
            <div className="stat-content">
              <h3>{chefs.length}</h3>
              <p>TOTAL CHEFS</p>
            </div>
          </div>

          <div className={`stat-card ${!matchesSearch('total revenue') && searchQuery ? 'blurred' : ''}`}>
            <div className="stat-icon purple">
              <FaRupeeSign />
            </div>
            <div className="stat-content">
              <h3>{Math.floor(analytics.totalRevenue / 1000) || 12}K</h3>
              <p>TOTAL REVENUE</p>
            </div>
          </div>

          <div className={`stat-card ${!matchesSearch('total orders') && searchQuery ? 'blurred' : ''}`}>
            <div className="stat-icon pink">
              <FaShoppingBag />
            </div>
            <div className="stat-content">
              <h3>{analytics.totalOrders}</h3>
              <p>TOTAL ORDERS</p>
            </div>
          </div>

          <div className={`stat-card ${!matchesSearch('total clients') && searchQuery ? 'blurred' : ''}`}>
            <div className="stat-icon cyan">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{analytics.totalClients}</h3>
              <p>TOTAL CLIENTS</p>
            </div>
          </div>
        </div>

        <div className="middle-section">
          <OrderSummary />
          <Revenue />

          <div className={`section-box tables-section ${!matchesSearch('tables') && searchQuery ? 'blurred' : ''}`}>
            <div className="section-header">
              <h3>Tables</h3>
              <div className="table-legend">
                <span><div className="dot green"></div> Reserved</span>
                <span><div className="dot gray"></div> Available</span>
              </div>
            </div>

            <div className="tables-grid-view">
              {tables.slice(0, 30).map(table => (
                <div 
                  key={table._id}
                  className={`table-item ${reservedTables.has(table.tableNumber) ? 'reserved' : 'available'}`}
                >
                  <div className="table-label">Table {String(table.tableNumber).padStart(2, '0')}</div>
                  <div className="table-number">{table.tableNumber}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`chef-section ${!matchesSearch('chef') && searchQuery ? 'blurred' : ''}`}>
          <div className="chef-table">
            <div className="chef-table-header">
              <div className="chef-col-name">Chef Name</div>
              <div className="chef-col-orders">Order Taken</div>
            </div>
            
            <div className="chef-table-body">
              {chefs.map((chef) => (
                <div 
                  key={chef._id} 
                  className={`chef-row ${!matchesSearch(chef.name) && searchQuery ? 'blurred' : ''}`}
                >
                  <div className="chef-col-name">{chef.name}</div>
                  <div className="chef-col-orders">{chef.ordersCompleted.toString().padStart(2, '0')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;



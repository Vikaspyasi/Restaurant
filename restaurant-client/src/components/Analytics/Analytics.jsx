import React from 'react';
import './Analytics.css';
import { FaUserTie, FaRupeeSign, FaShoppingBag, FaUsers } from 'react-icons/fa';

const Analytics = ({ data }) => {
  return (
    <div className="analytics-section">
      <div className="stat-card">
        <div className="stat-icon chef-icon">
          <FaUserTie />
        </div>
        <div className="stat-content">
          <h3>{data.totalChefs || 4}</h3>
          <p>TOTAL CHEFS</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon revenue-icon">
          <FaRupeeSign />
        </div>
        <div className="stat-content">
          <h3>{data.totalRevenue || '12K'}</h3>
          <p>TOTAL REVENUE</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon orders-icon">
          <FaShoppingBag />
        </div>
        <div className="stat-content">
          <h3>{data.totalOrders || 20}</h3>
          <p>TOTAL ORDERS</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon clients-icon">
          <FaUsers />
        </div>
        <div className="stat-content">
          <h3>{data.totalClients || 65}</h3>
          <p>TOTAL CLIENTS</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

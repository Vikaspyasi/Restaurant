import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OrderSummary.css';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { FaChevronDown } from 'react-icons/fa';

const OrderSummary = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('daily');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // Calculate stats
  const servedCount = orders.filter(o => o.status === 'served').length;
  const dineInCount = orders.filter(o => o.orderType === 'dineIn').length;
  const takeawayCount = orders.filter(o => o.status === 'takeAway').length;
  
  const totalOrders = servedCount + dineInCount + takeawayCount;

  // Calculate percentages (avoid division by zero)
  const servedPercent = totalOrders > 0 ? Math.round((servedCount / totalOrders) * 100) : 0;
  const dineInPercent = totalOrders > 0 ? Math.round((dineInCount / totalOrders) * 100) : 0;
  const takeawayPercent = totalOrders > 0 ? Math.round((takeawayCount / totalOrders) * 100) : 0;

  // Debug logs
  console.log('Order Stats:', { servedCount, dineInCount, takeawayCount, totalOrders });
  console.log('Percentages:', { servedPercent, dineInPercent, takeawayPercent });

  // Pie chart data
  const pieData = [
    { name: 'Served', value: servedCount, color: '#2c3e50' },
    { name: 'Dine In', value: dineInCount, color: '#7f8c8d' },
    { name: 'Take Away', value: takeawayCount, color: '#95a5a6' }
  ];

  const filterOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' }
  ];

  const handleFilterChange = (value) => {
    setFilter(value);
    setShowDropdown(false);
  };

  return (
    <div className="order-summary-container">
      <div className="summary-header">
        <h3>Order Summary</h3>
        <div className="filter-dropdown">
          <div className="dropdown-trigger" onClick={() => setShowDropdown(!showDropdown)}>
            <span>{filterOptions.find(opt => opt.value === filter)?.label || 'Daily'}</span>
            <FaChevronDown className={`dropdown-icon ${showDropdown ? 'open' : ''}`} />
          </div>
          {showDropdown && (
            <div className="dropdown-menu">
              {filterOptions.map(option => (
                <div
                  key={option.value}
                  className={`dropdown-item ${filter === option.value ? 'active' : ''}`}
                  onClick={() => handleFilterChange(option.value)}
                >
                  {option.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="summary-subtitle">
        {filter === 'daily' && 'Orders served to tables'}
        {filter === 'weekly' && 'Weekly order summary'}
        {filter === 'monthly' && 'Monthly order summary'}
      </p>

      <div className="summary-content">
        <div className="stats-cards">
          <div className="stat-card-mini">
            <h2>{servedCount.toString().padStart(2, '0')}</h2>
            <p>Served</p>
          </div>

          <div className="stat-card-mini">
            <h2>{dineInCount.toString().padStart(2, '0')}</h2>
            <p>Dine In</p>
          </div>

          <div className="stat-card-mini">
            <h2>{takeawayCount.toString().padStart(2, '0')}</h2>
            <p>Take Away</p>
          </div>
        </div>

        <div className="chart-section">
          <div className="pie-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-bar takeaway"></div>
              <span className="legend-label">Take Away</span>
              <span className="legend-value">({takeawayPercent}%)</span>
            </div>

            <div className="legend-item">
              <div className="legend-bar served"></div>
              <span className="legend-label">Served</span>
              <span className="legend-value">({servedPercent}%)</span>
            </div>

            <div className="legend-item">
              <div className="legend-bar dinein"></div>
              <span className="legend-label">Dine in</span>
              <span className="legend-value">({dineInPercent}%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;

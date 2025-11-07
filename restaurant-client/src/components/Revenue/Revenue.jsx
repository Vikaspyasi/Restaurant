import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './Revenue.css';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FaChevronDown } from 'react-icons/fa';

const Revenue = () => {
  const [filter, setFilter] = useState('daily');
  const [revenueData, setRevenueData] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const fetchRevenueData = useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/analytics/revenue?period=${filter}`);
      const formattedData = response.data.map(item => ({
        name: item._id,
        revenue: item.revenue
      }));
      setRevenueData(formattedData);
    } catch (error) {
      console.error('Error fetching revenue:', error);
    }
  }, [filter]);

  useEffect(() => {
    fetchRevenueData();
  }, [fetchRevenueData]);

  const filterOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const handleFilterChange = (value) => {
    setFilter(value);
    setShowDropdown(false);
  };

  return (
    <div className="revenue-container">
      <div className="revenue-header">
        <h3>Revenue</h3>
        <div className="revenue-dropdown">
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

      <p className="revenue-subtitle">
        {filter === 'daily' && 'Daily revenue breakdown'}
        {filter === 'weekly' && 'Weekly revenue summary'}
        {filter === 'monthly' && 'Monthly revenue summary'}
        {filter === 'yearly' && 'Yearly revenue overview'}
      </p>

      <div className="revenue-chart">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              stroke="#999" 
              style={{ fontSize: 11 }}
              tick={{ fill: '#7f8c8d' }}
            />
            <YAxis 
              stroke="#999" 
              style={{ fontSize: 11 }}
              tick={{ fill: '#7f8c8d' }}
            />
            <Tooltip />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#2c3e50" 
              fill="#7f8c8d" 
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Revenue;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ChefList.css';

const ChefList = () => {
  const [chefs, setChefs] = useState([]);

  useEffect(() => {
    fetchChefs();
  }, []);

  const fetchChefs = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/chefs');
      setChefs(response.data);
    } catch (error) {
      console.error('Error fetching chefs:', error);
    }
  };

  return (
    <div className="chef-list-section">
      <h3>Chef Performance</h3>
      <p className="chef-info">Orders are assigned to chefs with fewer orders. If multiple chefs have the same load, assignment is random.</p>
      
      <div className="chefs-grid">
        {chefs.map((chef, index) => (
          <div key={chef._id} className="chef-card">
            <div className="chef-rank">#{index + 1}</div>
            <div className="chef-details">
              <h4>{chef.name}</h4>
              <div className="chef-orders">
                <span className="orders-count">{chef.ordersCompleted}</span>
                <span className="orders-label">Orders Taken</span>
              </div>
            </div>
            <div className="chef-progress">
              <div 
                className="progress-bar"
                style={{
                  width: chefs.length > 0 ? `${(chef.ordersCompleted / Math.max(...chefs.map(c => c.ordersCompleted || 1))) * 100}%` : '0%'
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChefList;

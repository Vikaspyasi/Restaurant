import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';
import { 
  FaHome, 
  FaChair, 
  FaUtensils, 
  FaChartBar,
  FaClipboardList
} from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);

  const menuItems = [
    { path: '/', icon: <FaHome />, label: 'Dashboard' },
    { path: '/tables', icon: <FaChair />, label: 'Tables' },
    { path: '/order-line', icon: <FaClipboardList />, label: 'Order Line' },
    { path: '/menu', icon: <FaUtensils />, label: 'Menu' },
    
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-placeholder">🍽️</div>
      </div>
      
      <nav className="sidebar-menu">
        {menuItems.map((item, index) => (
          <Link
            key={index}
            to={item.path}
            className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
            onMouseEnter={() => setHoveredItem(index)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <div className="sidebar-icon">{item.icon}</div>
            {hoveredItem === index && (
              <div className="sidebar-tooltip">{item.label}</div>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
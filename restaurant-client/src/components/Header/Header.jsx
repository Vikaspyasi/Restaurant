import React from 'react';
import './Header.css';
import { FaSearch } from 'react-icons/fa';

const Header = ({ searchQuery, setSearchQuery }) => {
  return (
    <header className="header">
      <div className="logo">
        <span>Restaurant Dashboard</span>
      </div>
      
      <div className="search-container">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>
    </header>
  );
};

export default Header;

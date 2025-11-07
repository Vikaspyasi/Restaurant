import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import './Home.css';
import CategoryTabs from '../../components/CategoryTabs/CategoryTabs';
import MenuItem from '../../components/MenuItem/MenuItem';
import CartButton from '../../components/CartButton/CartButton';
import WelcomePopup from '../../components/WelcomePopup/WelcomePopup';
import { FaSearch } from 'react-icons/fa';

const Home = () => {
  const categories = ['All', 'Burger', 'Pizza', 'Drinks', 'Dessert', 'Chinese', 'Fast Food'];
  
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [menuItems, setMenuItems] = useState([]);
  const [displayedItems, setDisplayedItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [showWelcomePopup, setShowWelcomePopup] = useState(true);
  // ✅ Removed: const [userDetails, setUserDetails] = useState(null);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const filterAndLoadItems = useCallback(() => {
    let filtered = menuItems;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setDisplayedItems(filtered.slice(0, ITEMS_PER_PAGE));
    setPage(1);
    setHasMore(filtered.length > ITEMS_PER_PAGE);
  }, [menuItems, selectedCategory, searchQuery]);

  useEffect(() => {
    filterAndLoadItems();
  }, [filterAndLoadItems]);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/menu');
      setMenuItems(response.data.filter(item => item.isAvailable));
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const loadMoreItems = () => {
    let filtered = menuItems;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    const nextPage = page + 1;
    const newItems = filtered.slice(0, nextPage * ITEMS_PER_PAGE);
    
    setDisplayedItems(newItems);
    setPage(nextPage);
    setHasMore(newItems.length < filtered.length);
  };

  const handleClosePopup = () => {
    setShowWelcomePopup(false);
  };

  // ✅ Simplified - just close popup
  const handlePopupSubmit = (data) => {
    console.log('User Details:', data);
    // Data received but not storing in state
  };

  return (
    <div className="home-page">
      {showWelcomePopup && (
        <WelcomePopup 
          onClose={handleClosePopup}
          onSubmit={handlePopupSubmit}
        />
      )}

      <div className="home-header">
        <div className="greeting">
          <h1>Good evening</h1>
          <p>Place your order here</p>
        </div>

        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <CategoryTabs
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <InfiniteScroll
        dataLength={displayedItems.length}
        next={loadMoreItems}
        hasMore={hasMore}
        loader={<div className="loading">Loading more items...</div>}
        endMessage={<div className="end-message">No more items to show</div>}
        className="menu-items-container"
      >
        <div className="menu-items-grid">
          {displayedItems.map(item => (
            <MenuItem key={item._id} item={item} />
          ))}
        </div>
      </InfiniteScroll>

      <CartButton />
    </div>
  );
};

export default Home;

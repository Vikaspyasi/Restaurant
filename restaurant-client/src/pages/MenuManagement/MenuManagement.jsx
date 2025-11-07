import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MenuManagement.css';
import { FaPlus, FaSearch } from 'react-icons/fa';
import AddProductModal from '../../components/AddProductModal/AddProductModal';
import MenuItemCard from '../../components/MenuItemCard/MenuItemCard';

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const categories = ['all', 'Burger', 'Pizza', 'Drinks', 'Dessert', 'Chinese', 'Fast Food'];


  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`http://localhost:5000/api/menu/${id}`);
        fetchMenuItems();
      } catch (error) {
        console.error('Error deleting item:', error);
      }
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowAddModal(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setShowAddModal(true);
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="menu-management-page">
      <div className="menu-header">
        <h1>Menu Management</h1>
        <button className="add-product-btn" onClick={handleAddNew}>
          <FaPlus /> Add Product
        </button>
      </div>

      <div className="menu-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-filter">
          {categories.map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="menu-grid">
        {filteredItems.map(item => (
          <MenuItemCard
            key={item._id}
            item={item}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRefresh={fetchMenuItems}
          />
        ))}

        {filteredItems.length === 0 && (
          <div className="no-items">
            <p>No menu items found</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddProductModal
          item={editingItem}
          onClose={() => {
            setShowAddModal(false);
            setEditingItem(null);
          }}
          onSuccess={fetchMenuItems}
        />
      )}
    </div>
  );
};

export default MenuManagement;

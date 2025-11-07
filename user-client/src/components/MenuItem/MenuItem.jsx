import React from 'react';
import './MenuItem.css';
import { FaPlus, FaMinus, FaClock } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';

const MenuItem = ({ item }) => {
  const { cart, addToCart, removeFromCart } = useCart();
  
  const cartItem = cart.find(i => i._id === item._id);
  const quantity = cartItem ? cartItem.quantity : 0;

  return (
    <div className="menu-item-card">
      <div className="item-image">
        {item.image ? (
          <img src={item.image} alt={item.name} />
        ) : (
          <div className="no-image">
            <span>No Image</span>
          </div>
        )}
      </div>

      <div className="item-details">
        <h3>{item.name}</h3>
        {item.description && (
          <p className="item-description">{item.description}</p>
        )}
        
        <div className="item-meta">
          <span className="item-price">₹{item.price}</span>
          <div className="prep-time">
            <FaClock />
            <span>{item.preparationTime} min</span>
          </div>
        </div>

        <div className="item-actions">
          {quantity > 0 ? (
            <div className="quantity-control">
              <button onClick={() => removeFromCart(item._id)}>
                <FaMinus />
              </button>
              <span>{quantity}</span>
              <button onClick={() => addToCart(item)}>
                <FaPlus />
              </button>
            </div>
          ) : (
            <button className="add-button" onClick={() => addToCart(item)}>
              <FaPlus /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuItem;

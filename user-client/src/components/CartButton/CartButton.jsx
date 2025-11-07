import React from 'react';
import { useNavigate } from 'react-router-dom';
import './CartButton.css';
import { FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';

const CartButton = () => {
  const navigate = useNavigate();
  const { getTotalItems, getTotal } = useCart();
  
  const totalItems = getTotalItems();

  if (totalItems === 0) return null;

  return (
    <button className="cart-button" onClick={() => navigate('/checkout')}>
      <div className="cart-info">
        <FaShoppingCart />
        <span className="cart-count">{totalItems} items</span>
      </div>
      <span className="cart-total">₹{getTotal()}</span>
    </button>
  );
};

export default CartButton;

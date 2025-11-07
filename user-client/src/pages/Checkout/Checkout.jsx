import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Checkout.css';
import { FaArrowLeft, FaMinus, FaPlus, FaTimes } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import SwipeToOrder from '../../components/SwipeToOrder/SwipeToOrder';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart, getTotal, clearCart } = useCart();
  
  const [orderType, setOrderType] = useState('dineIn');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    numberOfPersons: 2,
    address: '',
    cookingInstructions: ''
  });
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const averageDeliveryTime = 30;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOrderComplete = async () => {
    // Validation
    if (!formData.name || !formData.phone) {
      alert('Please fill in all required fields (Name and Phone)');
      return;
    }

    if (orderType === 'takeaway' && !formData.address) {
      alert('Please enter delivery address for takeaway orders');
      return;
    }

    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('🚀 Starting order placement...');

      // ✅ Step 1: Get or assign chef (SINGLE CALL)
      let assignedChef = { name: 'Auto-Assigned Chef' };
      
      try {
        const chefResponse = await axios.post('http://localhost:5000/api/chefs/assign', {}, {
          timeout: 10000
        });
        assignedChef = chefResponse.data;
        console.log(`✅ Chef assigned: ${assignedChef.name} (Orders: ${assignedChef.ordersCompleted})`);
      } catch (chefError) {
        console.warn('⚠️ Chef assignment failed, using default:', chefError.message);
      }

      // ✅ Step 2: Prepare order data
      const orderData = {
        orderType: orderType,
        tableNumber: orderType === 'dineIn' ? Math.floor(Math.random() * 30) + 1 : null,
        items: cart.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        processingTime: Math.max(...cart.map(item => item.preparationTime || 10)),
        status: orderType === 'takeaway' ? 'takeAway' : 'processing',
        customerName: formData.name,
        customerPhone: formData.phone,
        numberOfPersons: orderType === 'dineIn' ? parseInt(formData.numberOfPersons) : null,
        address: orderType === 'takeaway' ? formData.address : null,
        cookingInstructions: formData.cookingInstructions,
        chefName: assignedChef.name
      };

      console.log('📦 Order data prepared:', {
        items: orderData.items.length,
        total: getTotal(),
        type: orderType,
        chef: assignedChef.name
      });

      // ✅ Step 3: Create order
      const orderResponse = await axios.post(
        'http://localhost:5000/api/orders', 
        orderData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 15000
        }
      );

      console.log('✅ Order created successfully:', orderResponse.data);
      
      clearCart();
      navigate('/thank-you');
      
    } catch (error) {
      console.error('❌ Error placing order:', error);
      
      if (error.response) {
        const status = error.response.status;
        const errorMsg = error.response.data.message || 'Server error';
        
        if (status === 404) {
          alert('Order API endpoint not found. Please check if backend is running properly.');
        } else if (status === 500) {
          alert(`Server error: ${errorMsg}\n\nPlease check:\n- MongoDB is running\n- All required fields are filled`);
        } else {
          alert(`Failed to place order:\n${errorMsg}`);
        }
      } else if (error.request) {
        alert('Cannot connect to server!\n\nPlease check:\n- Backend server is running on port 5000\n- MongoDB is running');
      } else {
        alert(`Failed to place order: ${error.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-page empty">
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <button onClick={() => navigate('/')}>Browse Menu</button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <button className="back-button" onClick={() => navigate('/')}>
          <FaArrowLeft />
        </button>
        <h1>Checkout</h1>
      </div>

      <div className="cart-items-section">
        <h3>Your Order</h3>
        {cart.map(item => (
          <div key={item._id} className="cart-item">
            <div className="cart-item-image">
              {item.image ? (
                <img src={item.image} alt={item.name} />
              ) : (
                <div className="no-image">?</div>
              )}
            </div>
            
            <div className="cart-item-details">
              <h4>{item.name}</h4>
              <p>₹{item.price}</p>
            </div>

            <div className="cart-item-quantity">
              <button onClick={() => removeFromCart(item._id)}>
                <FaMinus />
              </button>
              <span>{item.quantity}</span>
              <button onClick={() => addToCart(item)}>
                <FaPlus />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="order-type-section">
        <div className="toggle-buttons">
          <button
            className={orderType === 'dineIn' ? 'active' : ''}
            onClick={() => setOrderType('dineIn')}
          >
            Dine In
          </button>
          <button
            className={orderType === 'takeaway' ? 'active' : ''}
            onClick={() => setOrderType('takeaway')}
          >
            Take Away
          </button>
        </div>
      </div>

      <div className="customer-details-section">
        <h3>Enter Your Details</h3>
        
        <div className="form-group">
          <label>Name*</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="form-group">
          <label>Number of Person*</label>
          <input
            type="number"
            name="numberOfPersons"
            value={formData.numberOfPersons}
            onChange={handleInputChange}
            min="1"
            placeholder="2"
            required
          />
        </div>

        {orderType === 'takeaway' && (
          <div className="form-group">
            <label>Address*</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter delivery address"
              rows="3"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label>Contact*</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="Enter phone number"
            required
          />
        </div>

        <button 
          className="add-instructions-btn"
          onClick={() => setShowInstructionsModal(true)}
        >
          + Add Cooking Instructions
        </button>

        {formData.cookingInstructions && (
          <div className="instructions-preview">
            <p>{formData.cookingInstructions}</p>
          </div>
        )}
      </div>

      <div className="order-summary-section">
        <div className="summary-row">
          <span>Item Total:</span>
          <span>₹{getTotal()}</span>
        </div>
        <div className="summary-row">
          <span>Delivery Charge:</span>
          <span>₹{orderType === 'takeaway' ? 40 : 0}</span>
        </div>
        <div className="summary-row total">
          <span>Grand Total:</span>
          <span>₹{getTotal() + (orderType === 'takeaway' ? 40 : 0)}</span>
        </div>

        {orderType === 'takeaway' && (
          <div className="delivery-info">
            <p>🕐 Average delivery time: {averageDeliveryTime} mins</p>
          </div>
        )}
      </div>

      <div className="details-summary">
        <h4>Your details</h4>
        <p>Dear {formData.name || '[Your Name]'}, {formData.phone || '[Phone]'}</p>
      </div>

      <SwipeToOrder 
        onOrderComplete={handleOrderComplete}
        isSubmitting={isSubmitting}
      />

      {showInstructionsModal && (
        <div className="modal-overlay" onClick={() => setShowInstructionsModal(false)}>
          <div className="instructions-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Cooking Instructions</h3>
              <button onClick={() => setShowInstructionsModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <textarea
              name="cookingInstructions"
              value={formData.cookingInstructions}
              onChange={handleInputChange}
              placeholder="Any special requests? We will do our best to make it happen..."
              rows="6"
            />

            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => setShowInstructionsModal(false)}
              >
                Cancel
              </button>
              <button 
                className="save-btn"
                onClick={() => setShowInstructionsModal(false)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;

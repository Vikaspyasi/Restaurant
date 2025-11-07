import React, { useState, useEffect } from 'react';
import './OrderCard.css';
import { FaUtensils, FaClock, FaCheck } from 'react-icons/fa';


const OrderCard = ({ order, onStatusChange }) => {
  const [remainingTime, setRemainingTime] = useState(order.remainingTime);

  useEffect(() => {
    setRemainingTime(order.remainingTime);
  }, [order.remainingTime]);

 

  const handleButtonClick = () => {
    if (order.status === 'processing') {
      onStatusChange(order._id, 'served');
    } else if (order.status === 'served') {
      onStatusChange(order._id, 'done');
    }
  };

  const getButtonText = () => {
    if (order.status === 'processing') return 'Mark as Served';
    if (order.status === 'served') return 'Order Done';
    return 'Completed';
  };

 
  const formatTime = () => {
    const createdTime = new Date(order.createdAt);
    return createdTime.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div 
      className="order-card"
      style={{ 
        background: order.status === 'served' 
          ? 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)'
          : order.status === 'done'
          ? 'linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%)'
          : order.status === 'takeAway'
          ? 'linear-gradient(135deg, #16a085 0%, #1abc9c 100%)'
          : 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)'
      }}
    >
      <div className="order-card-header">
        <div className="order-id-section">
          <FaUtensils className="order-icon" />
          <h3>{order.orderId}</h3>
        </div>
        
        {order.orderType === 'dineIn' ? (
          <div className="table-badge">
            Table-{order.tableNumber.toString().padStart(2, '0')}
          </div>
        ) : (
          <div className="takeaway-badge">
            Takeaway
          </div>
        )}
      </div>

      <div className="order-time">
        <span>{formatTime()}</span>
      </div>

      <div className="order-items-count">
        <strong>{order.totalItems} Item{order.totalItems > 1 ? 's' : ''}</strong>
      </div>

      <div className="order-items-list">
        {order.items.map((item, index) => (
          <div key={index} className="order-item">
            <span>{item.quantity}x</span>
            <span className="item-name">{item.name}</span>
          </div>
        ))}
      </div>

      {order.status === 'processing' && remainingTime > 0 && (
        <div className="processing-time">
          <FaClock className="clock-icon" />
          <span>Ongoing: {remainingTime} Min</span>
        </div>
      )}

      {order.status === 'served' && (
        <div className="served-badge">
          <FaCheck className="check-icon" />
          <span>Served</span>
        </div>
      )}

      {order.status === 'takeAway' && (
        <div className="takeaway-status">
          <span>Not Picked up</span>
        </div>
      )}

      <button 
        className={`order-action-btn ${order.status}`}
        onClick={handleButtonClick}
        disabled={order.status === 'done'}
      >
        {order.status === 'done' ? (
          <>
            <FaCheck /> Order Done
          </>
        ) : (
          getButtonText()
        )}
      </button>
    </div>
  );
};

export default OrderCard;

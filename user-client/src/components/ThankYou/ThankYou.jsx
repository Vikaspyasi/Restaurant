/* eslint-disable no-unused-vars */
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './ThankYou.css';
import { FaCheckCircle } from 'react-icons/fa';

const ThankYou = () => {
  const navigate = useNavigate();
  useEffect(() => {
  // ✅ Just redirect, no sessionStorage needed
  const timer = setTimeout(() => {
    navigate('/');
  }, 3000);

  return () => clearTimeout(timer);
}, [navigate]);

  
  return (
    <div className="thank-you-page">
      <motion.div
        className="thank-you-content"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
      >
        <motion.div
          className="check-icon"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        >
          <FaCheckCircle />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          Thank You!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Your order has been placed successfully
        </motion.p>

        <motion.div
          className="order-status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <p>Your food is being prepared</p>
          <div className="loader"></div>
        </motion.div>

        <motion.p
          className="redirect-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          Redirecting to home page...
        </motion.p>
      </motion.div>
    </div>
  );
};

export default ThankYou;

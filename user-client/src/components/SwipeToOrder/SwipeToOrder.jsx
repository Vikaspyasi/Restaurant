/* eslint-disable no-unused-vars */
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import './SwipeToOrder.css';
import { FaArrowRight, FaSpinner } from 'react-icons/fa';

const SwipeToOrder = ({ onOrderComplete, isSubmitting }) => {
  const [swipeDistance, setSwipeDistance] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const containerRef = useRef(null);
  const [maxSwipe, setMaxSwipe] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setMaxSwipe(containerRef.current.offsetWidth - 70);
    }
  }, []);

  const handleDragEnd = (event, info) => {
    if (info.offset.x > maxSwipe * 0.8) {
      setSwipeDistance(maxSwipe);
      setIsComplete(true);
      setTimeout(() => {
        onOrderComplete();
      }, 300);
    } else {
      setSwipeDistance(0);
    }
  };

  return (
    <div className="swipe-to-order-container" ref={containerRef}>
      <div className="swipe-background">
        <span>Swipe to Order</span>
      </div>
      
      <motion.div
        className="swipe-button"
        drag="x"
        dragConstraints={{ left: 0, right: maxSwipe }}
        dragElastic={0.1}
        onDrag={(e, info) => setSwipeDistance(info.offset.x)}
        onDragEnd={handleDragEnd}
        animate={{ x: swipeDistance }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{
          cursor: isSubmitting ? 'not-allowed' : 'grab'
        }}
      >
        {isSubmitting ? (
          <FaSpinner className="spinner" />
        ) : isComplete ? (
          '✓'
        ) : (
          <FaArrowRight />
        )}
      </motion.div>
    </div>
  );
};

export default SwipeToOrder;

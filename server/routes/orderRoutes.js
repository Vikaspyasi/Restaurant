const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Table = require('../models/Table');
const Chef = require('../models/Chef');

// Create Order with Table Allocation
router.post('/', async (req, res) => {
  try {
    const { items, customerName, customerContact, customerAddress, orderType, numberOfPersons } = req.body;

    let tableNumber = null;
    let tableCapacity = null;

    // Find suitable table for dine-in
    if (orderType === 'dineIn') {
      const availableTable = await Table.findOne({
        capacity: { $gte: numberOfPersons },
        isAvailable: true
      }).sort({ capacity: 1, tableNumber: 1 });
      
      if (!availableTable) {
        return res.status(400).json({ 
          message: `No table available for ${numberOfPersons} person(s)` 
        });
      }

      tableNumber = availableTable.tableNumber;
      tableCapacity = availableTable.capacity;
      
      // Reserve table
      availableTable.isAvailable = false;
      await availableTable.save();
    }

    // Find chef with least orders
    const chefs = await Chef.find().sort({ ordersCompleted: 1 });
    if (!chefs || chefs.length === 0) {
      return res.status(400).json({ message: 'No chefs available' });
    }
    const assignedChef = chefs[0];

    // Calculate total
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // End time (1 hour)
    const endTime = new Date();
    endTime.setHours(endTime.getHours() + 1);

    // Create order
    const order = new Order({
      items,
      total,
      customerName,
      customerContact,
      customerAddress: customerAddress || '',
      orderType,
      numberOfPersons: numberOfPersons || 1,
      tableNumber,
      tableCapacity,
      assignedChef: assignedChef._id,
      status: 'pending',
      endTime
    });

    await order.save();

    // Update chef
    assignedChef.ordersCompleted += 1;
    await assignedChef.save();

    res.status(201).json({
      message: 'Order placed successfully!',
      order: {
        _id: order._id,
        total: order.total,
        tableNumber: order.tableNumber,
        tableCapacity: order.tableCapacity
      }
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete order & free table
router.patch('/:id/complete', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = 'completed';
    await order.save();

    // Free table
    if (order.tableNumber) {
      await Table.findOneAndUpdate(
        { tableNumber: order.tableNumber },
        { isAvailable: true }
      );
    }

    res.json({ message: 'Order completed', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('assignedChef', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get order by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('assignedChef', 'name');
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Table = require('../models/Table');

// Get all tables
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get available tables
router.get('/available', async (req, res) => {
  try {
    const tables = await Table.find({ isAvailable: true }).sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get tables by capacity
router.get('/capacity/:capacity', async (req, res) => {
  try {
    const capacity = parseInt(req.params.capacity);
    const tables = await Table.find({ capacity }).sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

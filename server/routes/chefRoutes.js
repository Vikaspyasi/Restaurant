const express = require('express');
const router = express.Router();
const chefController = require('../controllers/chefController');

// Get all chefs
router.get('/', chefController.getAllChefs);

// Assign order to chef (load balancing)
router.post('/assign', chefController.assignOrderToChef);

module.exports = router;

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  items: [{
    menuItemId: mongoose.Schema.Types.ObjectId,
    name: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  total: Number,
  customerName: String,
  customerContact: String,
  customerAddress: String,
  orderType: {
    type: String,
    enum: ['dineIn', 'takeAway']
  },
  numberOfPersons: Number,
  tableNumber: Number,
  tableCapacity: Number,
  assignedChef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chef'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'served', 'completed', 'cancelled'],
    default: 'pending'
  },
  endTime: Date
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);

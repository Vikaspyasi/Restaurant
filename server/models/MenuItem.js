const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Burger', 'Pizza', 'Drinks', 'Dessert', 'Chinese', 'Fast Food']  // ✅ Fixed
  },
  price: {
    type: Number,
    required: true
  },
  description: String,
  image: String,
  preparationTime: {
    type: Number,
    default: 10
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  ingredients: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MenuItem', menuItemSchema);

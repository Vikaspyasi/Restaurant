const Chef = require('../models/Chef');

exports.assignOrderToChef = async (req, res) => {
  try {
    // Get all chefs sorted by orders completed (ascending)
    const chefs = await Chef.find().sort({ ordersCompleted: 1 });
    
    // Check if any chefs exist
    if (chefs.length === 0) {
      // Create default chefs if none exist
      const defaultChefs = [
        { name: 'Chef Manesh', ordersCompleted: 0 },
        { name: 'Chef Pritam', ordersCompleted: 0 },
        { name: 'Chef Yash', ordersCompleted: 0 },
        { name: 'Chef Tarun', ordersCompleted: 0 }
      ];
      
      await Chef.insertMany(defaultChefs);
      const newChefs = await Chef.find().sort({ ordersCompleted: 1 });
      
      // Assign to first chef only
      const selectedChef = newChefs[0];
      selectedChef.ordersCompleted += 1;
      await selectedChef.save();
      
      console.log(`✅ Chef assigned: ${selectedChef.name} (Total orders: ${selectedChef.ordersCompleted})`);
      return res.json(selectedChef);
    }
    
    // ✅ Find chef with MINIMUM orders (load balancing)
    const minOrders = chefs[0].ordersCompleted;
    const availableChefs = chefs.filter(chef => chef.ordersCompleted === minOrders);
    
    // ✅ If multiple chefs have same minimum orders, pick first one
    // This ensures round-robin behavior
    const selectedChef = availableChefs[0];
    
    // ✅ Increment ONLY selected chef's order count
    selectedChef.ordersCompleted += 1;
    await selectedChef.save();
    
    console.log(`✅ Chef assigned: ${selectedChef.name} (Total orders: ${selectedChef.ordersCompleted})`);
    console.log(`📊 All chefs status:`);
    const allChefs = await Chef.find().sort({ name: 1 });
    allChefs.forEach(chef => {
      console.log(`   ${chef.name}: ${chef.ordersCompleted} orders`);
    });
    
    res.json(selectedChef);
  } catch (error) {
    console.error('❌ Error assigning chef:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get all chefs
exports.getAllChefs = async (req, res) => {
  try {
    const chefs = await Chef.find().sort({ ordersCompleted: -1 });
    res.json(chefs);
  } catch (error) {
    console.error('❌ Error fetching chefs:', error);
    res.status(500).json({ message: error.message });
  }
};

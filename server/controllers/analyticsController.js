const Order = require('../models/Order');
const Chef = require('../models/Chef');

exports.getAnalytics = async (req, res) => {
  try {
    const { filter = 'all' } = req.query;
    
    let startDate = new Date(0);
    const endDate = new Date();
    
    if (filter === 'daily') {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
    } else if (filter === 'weekly') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
    } else if (filter === 'monthly') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (filter === 'yearly') {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
    }
    
    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    
    const uniquePhones = new Set();
    orders.forEach(order => {
      if (order.customerPhone) {
        uniquePhones.add(order.customerPhone);
      }
    });
    const totalClients = uniquePhones.size;
    
    const totalChefs = await Chef.countDocuments();
    
    const servedOrders = orders.filter(o => o.status === 'served' || o.status === 'done').length;
    const dineInOrders = orders.filter(o => o.orderType === 'dineIn').length;
    const takeawayOrders = orders.filter(o => o.orderType === 'takeaway').length;
    
    res.json({
      totalChefs,
      totalRevenue,
      totalOrders,
      totalClients,
      breakdown: {
        served: servedOrders,
        dineIn: dineInOrders,
        takeaway: takeawayOrders
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRevenueData = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    
    let groupBy, startDate;
    const endDate = new Date();
    
    if (period === 'daily') {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      groupBy = { $hour: '$createdAt' };
    } else if (period === 'weekly') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      groupBy = { $dayOfWeek: '$createdAt' };
    } else if (period === 'monthly') {
      startDate = new Date();
      startDate.setDate(1);
      groupBy = { $dayOfMonth: '$createdAt' };
    } else if (period === 'yearly') {
      startDate = new Date();
      startDate.setMonth(0, 1);
      groupBy = { $month: '$createdAt' };
    }
    
    const revenueData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          revenue: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.json(revenueData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

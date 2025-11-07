const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

router.get('/revenue', async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    let groupBy;
    let data;

    if (period === 'daily') {
      // Get last 7 days with day names
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = new Date();
      const last7Days = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dayName = daysOfWeek[date.getDay()];
        
        last7Days.push({
          date: date.toISOString().split('T')[0],
          dayName: dayName
        });
      }

      // Get revenue for each day
      data = await Promise.all(last7Days.map(async (day) => {
        const startOfDay = new Date(day.date);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(day.date);
        endOfDay.setHours(23, 59, 59, 999);

        const orders = await Order.find({
          createdAt: { $gte: startOfDay, $lte: endOfDay },
          status: { $ne: 'cancelled' }
        });

        const revenue = orders.reduce((sum, order) => {
          return sum + order.items.reduce((itemSum, item) => {
            return itemSum + (item.price * item.quantity);
          }, 0);
        }, 0);

        return {
          _id: day.dayName,
          revenue: revenue
        };
      }));

    } else if (period === 'weekly') {
      // Last 4 weeks
      data = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000) },
            status: { $ne: 'cancelled' }
          }
        },
        {
          $group: {
            _id: { $week: '$createdAt' },
            revenue: {
              $sum: {
                $reduce: {
                  input: '$items',
                  initialValue: 0,
                  in: { $add: ['$$value', { $multiply: ['$$this.price', '$$this.quantity'] }] }
                }
              }
            }
          }
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: { $concat: ['Week ', { $toString: '$_id' }] },
            revenue: 1
          }
        }
      ]);

    } else if (period === 'monthly') {
      // Last 12 months
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      data = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
            status: { $ne: 'cancelled' }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            revenue: {
              $sum: {
                $reduce: {
                  input: '$items',
                  initialValue: 0,
                  in: { $add: ['$$value', { $multiply: ['$$this.price', '$$this.quantity'] }] }
                }
              }
            }
          }
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 1,
            revenue: 1
          }
        }
      ]);

      // Convert month numbers to names
      data = data.map(item => ({
        _id: months[item._id - 1],
        revenue: item.revenue
      }));

    } else if (period === 'yearly') {
      // Last 5 years
      data = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 5 * 365 * 24 * 60 * 60 * 1000) },
            status: { $ne: 'cancelled' }
          }
        },
        {
          $group: {
            _id: { $year: '$createdAt' },
            revenue: {
              $sum: {
                $reduce: {
                  input: '$items',
                  initialValue: 0,
                  in: { $add: ['$$value', { $multiply: ['$$this.price', '$$this.quantity'] }] }
                }
              }
            }
          }
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: { $toString: '$_id' },
            revenue: 1
          }
        }
      ]);
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching revenue:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

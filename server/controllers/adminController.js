import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

export const getDashboardStats = async (_req, res, next) => {
  try {
    const [totalOrders, totalProducts, totalCustomers, revenueAgg, recentOrders, lowStock] =
      await Promise.all([
        Order.countDocuments(),
        Product.countDocuments(),
        User.countDocuments({ role: 'user' }),
        Order.aggregate([
          { $match: { status: { $ne: 'Cancelled' } } },
          { $group: { _id: null, total: { $sum: '$total' } } },
        ]),
        Order.find().sort({ createdAt: -1 }).limit(8),
        Product.find({ stock: { $lte: 10 } }).sort({ stock: 1 }).limit(8),
      ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    res.json({
      stats: {
        totalOrders,
        totalRevenue,
        totalProducts,
        totalCustomers,
      },
      recentOrders,
      lowStock,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order, message: `Order updated to ${status}.` });
  } catch (err) {
    next(err);
  }
};

export const getAllCustomers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const orderCounts = await Order.aggregate([
      {
        $group: {
          _id: '$customer.email',
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: '$total' },
        },
      },
    ]);
    const statsByEmail = Object.fromEntries(orderCounts.map((o) => [o._id, o]));

    const customers = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      createdAt: u.createdAt,
      ordersCount: statsByEmail[u.email]?.ordersCount || 0,
      totalSpent: statsByEmail[u.email]?.totalSpent || 0,
    }));

    res.json({ customers });
  } catch (err) {
    next(err);
  }
};

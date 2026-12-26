import crypto from 'crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

const calculateCouponDiscount = (coupon, subtotal) => {
  if (!coupon || !coupon.isActive) return 0;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 0;
  if (subtotal < coupon.minOrderAmount) return 0;

  let discount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  return Math.min(discount, subtotal);
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, customer, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item.' });
    }
    if (!customer?.fullName || !customer?.email || !customer?.phone) {
      return res.status(400).json({ message: 'Customer name, email, and phone are required.' });
    }
    if (
      !shippingAddress?.street ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.postalCode
    ) {
      return res.status(400).json({ message: 'Complete delivery address is required.' });
    }

    // Verify prices & stock directly from the database (never trust client prices)
    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.name || item.product}` });
      }
      const qty = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        });
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: qty,
        size: item.size || product.sizes[0] || 'M',
        color: item.color || product.colors[0]?.name || 'Obsidian',
      });

      subtotal += product.price * qty;
    }

    let discount = 0;
    let appliedCouponCode = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: String(couponCode).trim().toUpperCase(),
        isActive: true,
      });
      if (coupon) {
        discount = calculateCouponDiscount(coupon, subtotal);
        if (discount > 0) appliedCouponCode = coupon.code;
      }
    }

    const shippingFee = subtotal - discount >= 2999 ? 0 : 149;
    const total = Math.max(0, subtotal - discount + shippingFee);

    const orderNumber = `VYB-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const method = ['TEST_CARD', 'UPI_TEST', 'COD'].includes(paymentMethod)
      ? paymentMethod
      : 'TEST_CARD';

    const order = await Order.create({
      orderNumber,
      user: req.user?._id || null,
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim(),
      },
      shippingAddress: {
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country?.trim() || 'India',
      },
      items: verifiedItems,
      subtotal,
      discount,
      couponCode: appliedCouponCode,
      shippingFee,
      total,
      paymentMethod: method,
      paymentStatus: method === 'COD' ? 'Pending (COD)' : 'Paid (Test)',
      status: method === 'COD' ? 'Processing' : 'Confirmed',
    });

    // Decrement product inventory and boost popularity
    await Promise.all(
      verifiedItems.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity, popularity: item.quantity * 2 },
        })
      )
    );

    res.status(201).json({ order, message: 'Order placed successfully.' });
  } catch (err) {
    next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { 'customer.email': req.user.email }],
    }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    // Only owner or admin can view authenticated order
    if (
      order.user &&
      req.user &&
      String(order.user) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
};

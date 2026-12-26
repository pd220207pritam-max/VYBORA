import Coupon from '../models/Coupon.js';

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }

    const normalized = String(code).trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalized, isActive: true });

    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or inactive coupon code.' });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'This coupon has expired.' });
    }

    const amount = Number(subtotal) || 0;
    if (amount < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}.`,
      });
    }

    let discount =
      coupon.discountType === 'percent'
        ? Math.round((amount * coupon.value) / 100)
        : coupon.value;

    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = Math.min(discount, amount);

    res.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        value: coupon.value,
      },
      discount,
      message: `Coupon ${coupon.code} applied! You save ₹${discount.toLocaleString('en-IN')}.`,
    });
  } catch (err) {
    next(err);
  }
};

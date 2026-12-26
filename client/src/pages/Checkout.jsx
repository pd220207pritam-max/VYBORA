import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, Smartphone, Truck, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { formatPrice } from '../utils/format';

export default function Checkout() {
  const { items, coupon, subtotal, discount, shippingFee, total, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || user?.address?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('TEST_CARD');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || user.address?.phone || '',
        street: prev.street || user.address?.street || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        postalCode: prev.postalCode || user.address?.postalCode || '',
        country: prev.country || user.address?.country || 'India',
      }));
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Nothing to check out</h1>
        <p className="text-sm text-[#6B665F]">
          Your bag is empty. Add pieces before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.street.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.postalCode.trim()
    ) {
      showToast('Please complete all required customer and address fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          product: i.product,
          name: i.name,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        customer: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        },
        shippingAddress: {
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        paymentMethod,
        couponCode: coupon?.code || null,
      };

      const res = await api.post('/orders', payload);
      clearCart();
      showToast('Order confirmed! Thank you for shopping with VYBORA.');
      navigate(`/order-confirmation/${res.order._id}`, {
        state: { order: res.order },
      });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const paymentOptions = [
    {
      id: 'TEST_CARD',
      title: 'Test Mode — Card Payment',
      desc: 'Simulated instant approval. No real card details are collected.',
      icon: CreditCard,
    },
    {
      id: 'UPI_TEST',
      title: 'Test Mode — UPI Instant',
      desc: 'Simulated UPI authorization for local portfolio demo.',
      icon: Smartphone,
    },
    {
      id: 'COD',
      title: 'Cash on Delivery',
      desc: 'Pay in cash or UPI upon delivery at your doorstep.',
      icon: Truck,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="pb-6 border-b border-[#E5E2DC] flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
            Secure Checkout
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
            Complete Your Order
          </h1>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6B665F]">
          <Lock className="w-3.5 h-3.5" /> Safe Test Payment Flow
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8"
      >
        {/* Left: Form */}
        <div className="lg:col-span-7 space-y-10">
          {/* Customer Info */}
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]">
              1. Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#6B665F] block mb-1.5">Full Name *</label>
                <input
                  name="fullName"
                  required
                  value={form.fullName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Aarav Mehta"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]">
              2. Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#6B665F] block mb-1.5">
                  Street Address &amp; Apartment *
                </label>
                <input
                  name="street"
                  required
                  value={form.street}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="42 Indiranagar 100 Feet Road"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">City *</label>
                <input
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Bengaluru"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">State *</label>
                <input
                  name="state"
                  required
                  value={form.state}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Karnataka"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Postal Code *</label>
                <input
                  name="postalCode"
                  required
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="560038"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Country *</label>
                <input
                  name="country"
                  required
                  value={form.country}
                  onChange={handleChange}
                  className="w-full px-3.5 py-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]">
              3. Payment Method (Safe Demo Mode)
            </h2>
            <div className="space-y-3">
              {paymentOptions.map(({ id, title, desc, icon: Icon }) => {
                const active = paymentMethod === id;
                return (
                  <label
                    key={id}
                    className={`flex items-start gap-3.5 p-4 border cursor-pointer transition-colors ${
                      active
                        ? 'border-[#111111] bg-[#F3F0EA]'
                        : 'border-[#D9CFC1] bg-white hover:border-[#8E857A]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={id}
                      checked={active}
                      onChange={() => setPaymentMethod(id)}
                      className="mt-1 accent-[#111111]"
                    />
                    <Icon className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <p className="text-sm font-medium text-[#111111]">{title}</p>
                      <p className="text-xs text-[#6B665F] mt-0.5">{desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] text-[#6B665F] flex items-center gap-1.5 bg-[#F3F0EA] p-3 border border-[#E5E2DC]">
              <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0" />
              No real card numbers or bank credentials are requested or stored in test mode.
            </p>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-[#F3F0EA] border border-[#E5E2DC] p-6 space-y-5 sticky top-28">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E2DC] pr-1">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 object-cover bg-[#EDE8E0] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#111111] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#6B665F]">
                      {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-[#111111]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-sm pt-4 border-t border-[#E5E2DC]">
              <div className="flex justify-between text-[#4F4B45]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#111111] font-medium">
                  <span>Coupon ({coupon?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4F4B45]">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#111111] pt-3 border-t border-[#111111]/20">
                <span>Total Due</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#111111] text-[#FAF9F7] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Placing Order...' : `Place Order · ${formatPrice(total)}`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

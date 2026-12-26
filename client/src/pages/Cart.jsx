import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { formatPrice } from '../utils/format';

export default function Cart() {
  const {
    items,
    coupon,
    subtotal,
    productSavings,
    discount,
    shippingFee,
    total,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const res = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal,
      });
      applyCoupon(res.coupon, res.discount);
      showToast(res.message);
      setCouponInput('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#EDE8E0] flex items-center justify-center">
          <ShoppingBag className="w-7 h-7 text-[#6B665F]" strokeWidth={1.4} />
        </div>
        <h1 className="font-display text-3xl font-semibold">Your bag is empty</h1>
        <p className="text-sm text-[#6B665F] max-w-sm mx-auto">
          Explore our latest minimalist collections and add pieces that speak to your
          identity.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="pb-6 border-b border-[#E5E2DC]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
          Shopping Bag
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
          Your Selection ({items.reduce((s, i) => s + i.quantity, 0)})
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8">
        {/* Cart items */}
        <div className="lg:col-span-8 divide-y divide-[#E5E2DC]">
          {items.map((item) => (
            <div key={item.key} className="py-6 flex gap-4 sm:gap-6">
              <Link
                to={`/product/${item.slug || item.product}`}
                className="w-24 sm:w-28 aspect-[3/4] bg-[#EDE8E0] shrink-0 overflow-hidden"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#8E857A]">
                      {item.brand}
                    </p>
                    <Link
                      to={`/product/${item.slug || item.product}`}
                      className="text-sm sm:text-base font-medium text-[#111111] hover:text-[#6B665F]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#6B665F] mt-1">
                      Size: <span className="text-[#111111]">{item.size}</span> · Color:{' '}
                      <span className="text-[#111111]">{item.color}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      removeFromCart(item.key);
                      showToast('Item removed from bag.', 'info');
                    }}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-[#8E857A] hover:text-[#111111] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center border border-[#D9CFC1] bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center hover:bg-[#EDE8E0]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center hover:bg-[#EDE8E0]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#111111]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    {item.originalPrice > item.price && (
                      <p className="text-[11px] text-[#8E857A] line-through">
                        {formatPrice(item.originalPrice * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="bg-[#F3F0EA] border border-[#E5E2DC] p-6 space-y-5 sticky top-28">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
              Order Summary
            </h2>

            {/* Coupon input */}
            <div>
              {coupon ? (
                <div className="flex items-center justify-between px-3 py-2.5 bg-white border border-[#111111] text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <Tag className="w-3.5 h-3.5" /> {coupon.code} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      showToast('Coupon removed.', 'info');
                    }}
                    aria-label="Remove coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (e.g. VYBORA10)"
                    className="flex-1 px-3 py-2.5 bg-white border border-[#D9CFC1] text-xs uppercase focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-2.5 bg-[#111111] text-[#FAF9F7] text-[11px] uppercase tracking-[0.14em] disabled:opacity-60"
                  >
                    {applying ? '...' : 'Apply'}
                  </button>
                </form>
              )}
              <p className="text-[11px] text-[#6B665F] mt-2">
                Try: <span className="font-medium text-[#111111]">VYBORA10</span> ·{' '}
                <span className="font-medium text-[#111111]">IDENTITY20</span> ·{' '}
                <span className="font-medium text-[#111111]">WELCOME500</span>
              </p>
            </div>

            <div className="space-y-3 text-sm pt-2 border-t border-[#E5E2DC]">
              <div className="flex justify-between text-[#4F4B45]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {productSavings > 0 && (
                <div className="flex justify-between text-[#6B665F] text-xs">
                  <span>Retail savings</span>
                  <span>-{formatPrice(productSavings)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-[#111111] font-medium">
                  <span>Coupon discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4F4B45]">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#111111] pt-3 border-t border-[#111111]/20">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 bg-[#111111] text-[#FAF9F7] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/shop"
              className="block text-center text-xs uppercase tracking-[0.14em] text-[#6B665F] hover:text-[#111111]"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

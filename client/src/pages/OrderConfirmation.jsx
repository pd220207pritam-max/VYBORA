import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { api } from '../api/client';
import { formatPrice, formatDate } from '../utils/format';
import { PageLoader } from '../components/Loader';

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && id) {
      api
        .get(`/orders/${id}`)
        .then((res) => setOrder(res.order))
        .catch(() => setOrder(null))
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) return <PageLoader label="Loading order confirmation..." />;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Order Not Found</h1>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <div className="bg-white border border-[#E5E2DC] p-7 sm:p-10 space-y-8">
        <div className="text-center space-y-3 pb-6 border-b border-[#E5E2DC]">
          <CheckCircle2 className="w-12 h-12 text-[#111111] mx-auto" strokeWidth={1.3} />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E857A]">
            Order Confirmed
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Thank you, {order.customer.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#6B665F]">
            Order <span className="font-semibold text-[#111111]">{order.orderNumber}</span>{' '}
            has been received on {formatDate(order.createdAt)}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8E857A] mb-2">
              Delivery Address
            </h3>
            <p className="font-medium text-[#111111]">{order.customer.fullName}</p>
            <p className="text-[#4F4B45] mt-0.5">{order.shippingAddress.street}</p>
            <p className="text-[#4F4B45]">
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p className="text-[#4F4B45]">{order.customer.phone}</p>
          </div>
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8E857A] mb-2">
              Payment &amp; Status
            </h3>
            <p className="text-[#111111] font-medium flex items-center gap-2">
              <Package className="w-4 h-4" /> {order.status}
            </p>
            <p className="text-[#4F4B45] mt-1">{order.paymentStatus}</p>
            <p className="text-[#6B665F] text-xs mt-1">
              Confirmation sent to {order.customer.email}
            </p>
          </div>
        </div>

        <div className="border-t border-[#E5E2DC] pt-6 space-y-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 text-sm">
              <img
                src={item.image}
                alt={item.name}
                className="w-12 h-16 object-cover bg-[#EDE8E0]"
              />
              <div className="flex-1">
                <p className="font-medium text-[#111111]">{item.name}</p>
                <p className="text-xs text-[#6B665F]">
                  {item.size} · {item.color} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-[#E5E2DC] pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-[#4F4B45]">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#111111]">
              <span>Discount ({order.couponCode})</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#4F4B45]">
            <span>Shipping</span>
            <span>
              {order.shippingFee === 0 ? 'Complimentary' : formatPrice(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#111111]/20">
            <span>Total Paid</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/shop"
            className="flex-1 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em] text-center flex items-center justify-center gap-2"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/profile"
            className="flex-1 py-3.5 border border-[#111111] text-[#111111] text-xs uppercase tracking-[0.16em] text-center"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

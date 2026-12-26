import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, User as UserIcon, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { formatPrice, formatDate } from '../utils/format';

export default function Profile() {
  const { user, logout, updateProfile, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
  });

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: {
          fullName: form.name,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
      });
      showToast('Profile details updated.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
            My Account
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
            {user?.name}
          </h1>
          <p className="text-sm text-[#6B665F] mt-1">{user?.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.14em]"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111] text-xs uppercase tracking-[0.14em] hover:bg-[#EDE8E0] transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-[#E5E2DC] mt-6">
        {[
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'details', label: 'Profile & Address', icon: UserIcon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`pb-3.5 text-xs uppercase tracking-[0.14em] font-medium flex items-center gap-2 border-b-2 transition-colors ${
              tab === id
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#8E857A] hover:text-[#111111]'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'orders' ? (
          loadingOrders ? (
            <p className="text-sm text-[#6B665F]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[#D9CFC1] space-y-4">
              <p className="font-display text-xl font-medium">No orders yet</p>
              <p className="text-sm text-[#6B665F]">
                When you place an order, its status and receipt will appear here.
              </p>
              <Link
                to="/shop"
                className="inline-block px-7 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-[#E5E2DC] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E2DC]">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8E857A]">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#6B665F] mt-0.5">
                        Placed on {formatDate(order.createdAt)} · {order.paymentStatus}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-[#EDE8E0] text-[#111111] text-[11px] font-medium uppercase tracking-[0.12em]">
                        {order.status}
                      </span>
                      <span className="text-sm font-semibold">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-16 object-cover bg-[#EDE8E0]"
                        />
                        <div className="min-w-0">
                          <p className="font-medium truncate">{item.name}</p>
                          <p className="text-xs text-[#6B665F]">
                            {item.size} · {item.color} · Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <form onSubmit={handleSave} className="max-w-2xl space-y-5 bg-white border border-[#E5E2DC] p-6 sm:p-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
              Personal Information &amp; Saved Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#6B665F] block mb-1.5">Street Address</label>
                <input
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">City</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">State</label>
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Postal Code</label>
                <input
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B665F] block mb-1.5">Country</label>
                <input
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  IndianRupee,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatPrice, formatDate } from '../utils/format';
import { PageLoader } from '../components/Loader';

const ORDER_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const EMPTY_FORM = {
  name: '',
  brand: 'VYBORA Studio',
  category: 'Men',
  originalPrice: '',
  price: '',
  stock: '20',
  image: '',
  sizes: 'S, M, L, XL',
  colorName: 'Obsidian',
  colorHex: '#141414',
  description: '',
  isTrending: false,
  isNewArrival: true,
  isBestSeller: false,
};

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [statsRes, prodRes, ordRes, custRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/products'),
        api.get('/admin/orders'),
        api.get('/admin/customers'),
      ]);
      setStats(statsRes.stats);
      setRecentOrders(statsRes.recentOrders || []);
      setLowStock(statsRes.lowStock || []);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
      setCustomers(custRes.customers || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      originalPrice: String(product.originalPrice),
      price: String(product.price),
      stock: String(product.stock),
      image: product.images?.[0] || '',
      sizes: (product.sizes || []).join(', '),
      colorName: product.colors?.[0]?.name || 'Obsidian',
      colorHex: product.colors?.[0]?.hex || '#141414',
      description: product.description,
      isTrending: Boolean(product.isTrending),
      isNewArrival: Boolean(product.isNewArrival),
      isBestSeller: Boolean(product.isBestSeller),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim() || 'VYBORA Studio',
        category: form.category,
        originalPrice: Number(form.originalPrice) || Number(form.price),
        price: Number(form.price),
        stock: Number(form.stock) || 0,
        images: [form.image.trim()],
        sizes: form.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colors: [{ name: form.colorName.trim() || 'Obsidian', hex: form.colorHex }],
        description: form.description.trim(),
        isTrending: form.isTrending,
        isNewArrival: form.isNewArrival,
        isBestSeller: form.isBestSeller,
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated successfully.');
      } else {
        await api.post('/products', payload);
        showToast('New product added to catalog.');
      }
      setModalOpen(false);
      await fetchAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the store?`)) return;
    try {
      await api.del(`/products/${id}`);
      showToast(`Deleted "${name}".`, 'info');
      await fetchAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      showToast(`Order status updated to ${status}.`);
      await fetchAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <PageLoader label="Loading admin console..." />;

  const kpis = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart },
    { label: 'Total Products', value: stats.totalProducts, icon: Package },
    { label: 'Customers', value: stats.totalCustomers, icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E857A]">
            Role-Protected Management Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#111111] text-[#FAF9F7] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#262626] transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#E5E2DC] mt-5">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`pb-3.5 text-xs uppercase tracking-[0.14em] font-medium whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors ${
              tab === id
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#8E857A] hover:text-[#111111]'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-8">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {kpis.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="bg-white border border-[#E5E2DC] p-5 sm:p-6 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between text-[#8E857A]">
                    <span className="text-[11px] uppercase tracking-[0.14em]">
                      {label}
                    </span>
                    <Icon className="w-4 h-4 text-[#111111]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#111111]">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white border border-[#E5E2DC] p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] mb-4">
                  Recent Orders
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#E5E2DC] text-[11px] uppercase tracking-[0.12em] text-[#8E857A]">
                        <th className="py-2.5 pr-4">Order</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E2DC]">
                      {recentOrders.map((o) => (
                        <tr key={o._id}>
                          <td className="py-3 pr-4 font-medium">{o.orderNumber}</td>
                          <td className="py-3 pr-4 text-[#4F4B45]">{o.customer?.fullName}</td>
                          <td className="py-3 pr-4 font-medium">{formatPrice(o.total)}</td>
                          <td className="py-3">
                            <span className="px-2.5 py-1 bg-[#EDE8E0] text-[11px] uppercase tracking-[0.1em]">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white border border-[#E5E2DC] p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] mb-4">
                  Low Stock Watch
                </h2>
                {lowStock.length === 0 ? (
                  <p className="text-sm text-[#6B665F]">All products are well stocked.</p>
                ) : (
                  <div className="space-y-3">
                    {lowStock.map((p) => (
                      <div key={p._id} className="flex items-center justify-between text-sm">
                        <span className="truncate pr-3 text-[#262626]">{p.name}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          {p.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="bg-white border border-[#E5E2DC] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-[11px] uppercase tracking-[0.14em] text-[#8E857A] bg-[#F3F0EA]">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FAF9F7]">
                    <td className="py-3 px-4 flex items-center gap-3 min-w-[240px]">
                      <img
                        src={p.images?.[0]}
                        alt={p.name}
                        className="w-10 h-12 object-cover bg-[#EDE8E0] shrink-0"
                      />
                      <div>
                        <p className="font-medium text-[#111111]">{p.name}</p>
                        <p className="text-[11px] text-[#8E857A]">{p.brand}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#4F4B45]">{p.category}</td>
                    <td className="py-3 px-4">
                      <span className="font-medium">{formatPrice(p.price)}</span>
                      {p.originalPrice > p.price && (
                        <span className="block text-[11px] text-[#8E857A] line-through">
                          {formatPrice(p.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 ${
                          p.stock <= 5
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#EDE8E0] text-[#111111]'
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="p-2 text-[#6B665F] hover:text-[#111111]"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p._id, p.name)}
                        className="p-2 text-[#6B665F] hover:text-rose-700"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'orders' && (
          <div className="bg-white border border-[#E5E2DC] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-[11px] uppercase tracking-[0.14em] text-[#8E857A] bg-[#F3F0EA]">
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">
                      {o.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#111111]">{o.customer?.fullName}</p>
                      <p className="text-xs text-[#8E857A]">{o.customer?.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B665F] whitespace-nowrap">
                      {formatDate(o.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-[#4F4B45]">
                      {o.items?.reduce((s, i) => s + i.quantity, 0)}
                    </td>
                    <td className="py-3.5 px-4 font-medium">{formatPrice(o.total)}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                        className="px-2.5 py-1.5 border border-[#D9CFC1] bg-white text-xs focus:outline-none focus:border-[#111111]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'customers' && (
          <div className="bg-white border border-[#E5E2DC] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-[11px] uppercase tracking-[0.14em] text-[#8E857A] bg-[#F3F0EA]">
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Orders</th>
                  <th className="py-3.5 px-4">Total Spent</th>
                  <th className="py-3.5 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3.5 px-4 font-medium text-[#111111]">{c.name}</td>
                    <td className="py-3.5 px-4 text-[#4F4B45]">{c.email}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 text-[11px] uppercase tracking-[0.1em] bg-[#EDE8E0]">
                        {c.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{c.ordersCount}</td>
                    <td className="py-3.5 px-4 font-medium">
                      {formatPrice(c.totalSpent)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B665F]">
                      {formatDate(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
          <div className="bg-[#FAF9F7] w-full max-w-xl max-h-[90vh] overflow-y-auto border border-[#D9CFC1] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E2DC]">
              <h2 className="font-display text-xl font-semibold">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs text-[#6B665F] block mb-1">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">Brand</label>
                  <input
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  >
                    {['Men', 'Women', 'Shoes', 'Accessories'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">Sale Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">Stock *</label>
                  <input
                    type="number"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6B665F] block mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-[#6B665F] block mb-1">Image URL *</label>
                  <input
                    required
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-[#6B665F] block mb-1">Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs pt-1">
                {[
                  { key: 'isTrending', label: 'Trending' },
                  { key: 'isNewArrival', label: 'New Arrival' },
                  { key: 'isBestSeller', label: 'Best Seller' },
                ].map((flag) => (
                  <label key={flag.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[flag.key]}
                      onChange={(e) =>
                        setForm({ ...form, [flag.key]: e.target.checked })
                      }
                      className="accent-[#111111]"
                    />
                    {flag.label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E2DC]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-[#D9CFC1] text-xs uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.14em] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

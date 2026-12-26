import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Loader';
import { useToast } from '../context/ToastContext';

const categories = [
  {
    name: "Men's Fashion",
    query: 'Men',
    image:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=85',
    subtitle: 'Tailored outerwear & essentials',
  },
  {
    name: "Women's Fashion",
    query: 'Women',
    image:
      'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=85',
    subtitle: 'Architectural silhouettes',
  },
  {
    name: 'Shoes',
    query: 'Shoes',
    image:
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85',
    subtitle: 'Minimalist leather footwear',
  },
  {
    name: 'Accessories',
    query: 'Accessories',
    image:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85',
    subtitle: 'Structured bags & objects',
  },
];

export default function Home() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    api
      .get('/products')
      .then((data) => setProducts(data.products || []))
      .catch(() => showToast('Unable to load latest collection.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const trending = products.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await api.post('/newsletter', { email });
      showToast(res.message);
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="bg-[#FAF9F7]">
      {/* Hero Banner */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-[#1A1815]">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
          alt="VYBORA minimalist fashion campaign"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/68 via-black/35 to-transparent" />

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-24 md:justify-center md:pb-0">
          <div className="max-w-xl animate-fade-up space-y-5 text-[#FAF9F7]">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D9CFC1] flex items-center gap-2">
              <span className="w-6 h-[1px] bg-[#D9CFC1]" />
              Autumn / Winter Editorial 2026
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.06]">
              Discover Your Style
            </h1>
            <p className="text-sm sm:text-base text-[#E5E2DC] leading-relaxed max-w-md font-light">
              Wear Your Identity. Refined essentials, tailored wool outerwear, and
              sculptural footwear built for effortless modern living.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FAF9F7] text-[#111111] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#D9CFC1] transition-colors"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?newArrival=true"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#FAF9F7]/70 text-[#FAF9F7] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#FAF9F7]/10 transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-[#E5E2DC] bg-[#FAF9F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: 'Free Express Shipping', desc: 'Orders above ₹2,999' },
            { icon: RefreshCw, title: '30-Day Easy Returns', desc: 'Hassle-free exchanges' },
            { icon: ShieldCheck, title: 'Secure Test Checkout', desc: 'Verified REST API flow' },
            { icon: Sparkles, title: 'Responsible Fabrics', desc: 'Curated modern blends' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" strokeWidth={1.4} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]">
                  {title}
                </p>
                <p className="text-xs text-[#6B665F] mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
              Curated Departments
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] border-b border-[#111111] pb-0.5 hover:text-[#6B665F] hover:border-[#6B665F] transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.query}
              to={`/shop?category=${encodeURIComponent(cat.query)}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#EDE8E0]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-4 bottom-5 text-[#FAF9F7]">
                <p className="text-base sm:text-lg font-medium tracking-tight">{cat.name}</p>
                <p className="text-[11px] text-[#E5E2DC] mt-0.5">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-22">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
              In High Demand
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
              Trending Now
            </h2>
          </div>
          <Link
            to="/shop?trending=true"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] border-b border-[#111111] pb-0.5 hover:text-[#6B665F] transition-colors whitespace-nowrap"
          >
            Explore <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {trending.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-22">
        <div className="relative overflow-hidden bg-[#EDE8E0] grid grid-cols-1 lg:grid-cols-2 min-h-[420px]">
          <div className="relative min-h-[280px] lg:min-h-full overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85"
              alt="VYBORA Minimalist Studio Capsule"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16 bg-[#EDE8E0]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B665F]">
              Limited Seasonal Offer
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] mt-3 leading-tight">
              The Monochrome Capsule — Up to 25% Off
            </h2>
            <p className="text-sm text-[#4F4B45] mt-4 leading-relaxed max-w-md">
              Build a cohesive wardrobe anchored in obsidian, warm beige, and stone grey.
              Enjoy an extra 20% off orders above ₹4,999 with code{' '}
              <span className="font-semibold text-[#111111]">IDENTITY20</span>.
            </p>
            <div className="mt-7">
              <Link
                to="/shop?sort=popularity"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors"
              >
                Explore Capsule <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-22">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
              Just Landed
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?newArrival=true"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] border-b border-[#111111] pb-0.5 hover:text-[#6B665F] transition-colors whitespace-nowrap"
          >
            View New <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers */}
      <section className="bg-[#F3F0EA] py-16 md:py-22 border-t border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
                Community Favourites
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/shop?bestSeller=true"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] border-b border-[#111111] pb-0.5 hover:text-[#6B665F] transition-colors whitespace-nowrap"
            >
              Shop Best Sellers <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-[#FAF9F7] border-t border-[#E5E2DC] py-18 md:py-24">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E857A]">
            The VYBORA Edit
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111]">
            Receive Private Drops &amp; 10% Off
          </h2>
          <p className="text-sm text-[#6B665F] max-w-md mx-auto leading-relaxed">
            Join our editorial list for early access to seasonal silhouettes, styling notes,
            and members-only archival releases.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="mt-7 flex flex-col sm:flex-row items-stretch gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="flex-1 px-4 py-3.5 bg-white border border-[#D9CFC1] text-sm text-[#111111] placeholder:text-[#8E857A] focus:outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-7 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors disabled:opacity-60"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Loader';

const CATEGORIES = ['All', 'Men', 'Women', 'Shoes', 'Accessories'];
const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹2,500', min: 0, max: 2500 },
  { label: '₹2,500 – ₹4,500', min: 2500, max: 4500 },
  { label: '₹4,500 – ₹6,500', min: 4500, max: 6500 },
  { label: 'Over ₹6,500', min: 6500, max: 25000 },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [facets, setFacets] = useState({ brands: [], sizes: [], colors: [] });
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const size = searchParams.get('size') || 'All';
  const color = searchParams.get('color') || 'All';
  const brand = searchParams.get('brand') || 'All';
  const sort = searchParams.get('sort') || 'popularity';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const trending = searchParams.get('trending') || '';
  const newArrival = searchParams.get('newArrival') || '';
  const bestSeller = searchParams.get('bestSeller') || '';

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (category && category !== 'All') p.set('category', category);
    if (search) p.set('search', search);
    if (size && size !== 'All') p.set('size', size);
    if (color && color !== 'All') p.set('color', color);
    if (brand && brand !== 'All') p.set('brand', brand);
    if (sort) p.set('sort', sort);
    if (minPrice) p.set('minPrice', minPrice);
    if (maxPrice) p.set('maxPrice', maxPrice);
    if (trending) p.set('trending', trending);
    if (newArrival) p.set('newArrival', newArrival);
    if (bestSeller) p.set('bestSeller', bestSeller);
    return p.toString();
  }, [category, search, size, color, brand, sort, minPrice, maxPrice, trending, newArrival, bestSeller]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/products?${queryString}`)
      .then((data) => {
        if (!active) return;
        setProducts(data.products || []);
        if (data.facets) setFacets(data.facets);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryString]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const applyPriceRange = (min, max) => {
    const next = new URLSearchParams(searchParams);
    if (min === '' && max === '') {
      next.delete('minPrice');
      next.delete('maxPrice');
    } else {
      next.set('minPrice', String(min));
      next.set('maxPrice', String(max));
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const heading = useMemo(() => {
    if (search) return `Results for "${search}"`;
    if (trending === 'true') return 'Trending Edit';
    if (newArrival === 'true') return 'New Arrivals';
    if (bestSeller === 'true') return 'Best Sellers';
    if (category && category !== 'All') {
      return category === 'Men'
        ? "Men's Fashion"
        : category === 'Women'
        ? "Women's Fashion"
        : category;
    }
    return 'All Collection';
  }, [category, search, trending, newArrival, bestSeller]);

  const hasActiveFilters =
    category !== 'All' ||
    Boolean(search) ||
    size !== 'All' ||
    color !== 'All' ||
    brand !== 'All' ||
    Boolean(minPrice || maxPrice) ||
    trending ||
    newArrival ||
    bestSeller;

  const filterPanel = (
    <div className="space-y-7">
      {/* Search inside filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateFilter('search', localSearch.trim());
        }}
        className="flex items-center border-b border-[#111111] pb-2"
      >
        <Search className="w-4 h-4 text-[#6B665F] mr-2 shrink-0" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Filter by keyword..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </form>

      {/* Category */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateFilter('category', cat)}
              className={`text-left text-sm py-1 transition-colors flex items-center justify-between ${
                category === cat
                  ? 'font-semibold text-[#111111]'
                  : 'text-[#6B665F] hover:text-[#111111]'
              }`}
            >
              <span>{cat === 'All' ? 'All Categories' : cat}</span>
              {category === cat && <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-3">
          Price Range
        </h3>
        <div className="flex flex-col gap-1.5">
          {PRICE_RANGES.map((range) => {
            const active =
              String(minPrice) === String(range.min) &&
              String(maxPrice) === String(range.max);
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => applyPriceRange(range.min, range.max)}
                className={`text-left text-sm py-1 transition-colors ${
                  active
                    ? 'font-semibold text-[#111111]'
                    : 'text-[#6B665F] hover:text-[#111111]'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      {facets.sizes?.length > 0 && (
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-3">
            Size
          </h3>
          <div className="flex flex-wrap gap-2">
            {['All', ...facets.sizes].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => updateFilter('size', s)}
                className={`px-2.5 py-1.5 text-xs border transition-colors ${
                  size === s
                    ? 'bg-[#111111] text-[#FAF9F7] border-[#111111]'
                    : 'bg-transparent text-[#262626] border-[#D9CFC1] hover:border-[#111111]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color */}
      {facets.colors?.length > 0 && (
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-3">
            Color
          </h3>
          <select
            value={color}
            onChange={(e) => updateFilter('color', e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
          >
            <option value="All">All Colors</option>
            {facets.colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Brand */}
      {facets.brands?.length > 0 && (
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-3">
            Brand
          </h3>
          <select
            value={brand}
            onChange={(e) => updateFilter('brand', e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#D9CFC1] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
          >
            <option value="All">All Brands</option>
            {facets.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2.5 border border-[#111111] text-xs uppercase tracking-[0.14em] hover:bg-[#111111] hover:text-[#FAF9F7] transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
            VYBORA Archive
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
            {heading}
          </h1>
          <p className="text-xs text-[#6B665F] mt-2">
            {loading ? 'Updating collection...' : `${products.length} pieces`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111] text-xs uppercase tracking-[0.14em]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 bg-white border border-[#D9CFC1] text-xs uppercase tracking-[0.12em] text-[#111111] focus:outline-none focus:border-[#111111]"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => updateFilter('category', cat)}
            className={`px-4 py-1.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap border transition-colors ${
              category === cat
                ? 'bg-[#111111] text-[#FAF9F7] border-[#111111]'
                : 'bg-transparent text-[#262626] border-[#D9CFC1] hover:border-[#111111]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-2">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#E5E2DC]/80">
          {filterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#D9CFC1] bg-[#F3F0EA]/60">
              <p className="font-display text-xl font-medium text-[#111111]">
                No pieces match your filters.
              </p>
              <p className="text-sm text-[#6B665F] mt-2">
                Try adjusting your price range, size, or keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 px-6 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFilterOpen(false)}
          />
          <aside className="relative w-[84%] max-w-sm bg-[#FAF9F7] h-full overflow-y-auto p-6 shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E2DC]">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
                Filter Collection
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
            >
              Show {products.length} Results
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

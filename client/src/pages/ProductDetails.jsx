import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  Star,
  Truck,
  RefreshCw,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, calcDiscount, formatDate } from '../utils/format';
import ProductCard from '../components/ProductCard';
import { PageLoader } from '../components/Loader';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImage(0);
        setSelectedSize(data.product.sizes?.[0] || 'M');
        setSelectedColor(data.product.colors?.[0]?.name || 'Obsidian');
        setQuantity(1);
      })
      .catch(() => {
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading piece..." />;

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Piece Not Found</h1>
        <p className="text-sm text-[#6B665F]">
          This item may have been archived or moved.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  const saved = isInWishlist(product._id);
  const discount = calcDiscount(product.originalPrice, product.price);

  const handleAddToCart = () => {
    if (product.stock < 1) return;
    addToCart(product, {
      quantity,
      size: selectedSize,
      color: selectedColor,
    });
    showToast(`Added ${quantity} × ${product.name} to your bag.`);
  };

  const handleBuyNow = () => {
    if (product.stock < 1) return;
    addToCart(product, {
      quantity,
      size: selectedSize,
      color: selectedColor,
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a review.', 'info');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.post(`/products/${product._id}/reviews`, {
        rating,
        comment,
      });
      setProduct(res.product);
      setComment('');
      setRating(5);
      showToast('Thank you for sharing your review.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-[#8E857A] mb-8">
        <Link to="/" className="hover:text-[#111111]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${product.category}`} className="hover:text-[#111111]">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] line-clamp-1">{product.name}</span>
      </nav>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {product.images?.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[3/4] w-16 sm:w-full overflow-hidden border transition-all shrink-0 ${
                    activeImage === idx
                      ? 'border-[#111111]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-[#EDE8E0] overflow-hidden relative">
            <img
              src={product.images?.[activeImage] || product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-2.5 py-1 bg-[#111111] text-[#FAF9F7] text-[11px] uppercase tracking-[0.14em]">
                Save {discount}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-5 flex flex-col">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
            {product.brand} · {product.category}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111] mt-2">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mt-3 text-xs text-[#6B665F]">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(product.rating || 4.5)
                      ? 'fill-[#111111] text-[#111111]'
                      : 'text-[#D0C8BC]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[#111111] font-medium">
              {Number(product.rating || 4.5).toFixed(1)}
            </span>
            <span>({product.numReviews || 0} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-5 pb-5 border-b border-[#E5E2DC]">
            <span className="text-2xl font-semibold text-[#111111]">
              {formatPrice(product.price)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-base text-[#8E857A] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="text-xs font-medium text-[#111111] bg-[#EDE8E0] px-2 py-0.5">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#4F4B45] leading-relaxed mt-5">
            {product.description}
          </p>

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="uppercase tracking-[0.14em] text-[#111111] font-semibold">
                  Color
                </span>
                <span className="text-[#6B665F]">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                      selectedColor === c.name
                        ? 'border-[#111111] p-0.5'
                        : 'border-transparent hover:border-[#8E857A] p-0.5'
                    }`}
                  >
                    <span
                      className="w-full h-full rounded-full border border-[#D0C8BC]/70"
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="uppercase tracking-[0.14em] text-[#111111] font-semibold">
                  Size
                </span>
                <span className="text-[#6B665F]">
                  {product.stock > 0
                    ? product.stock <= 5
                      ? `Only ${product.stock} left`
                      : 'In stock'
                    : 'Out of stock'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-[48px] px-3 py-2.5 text-xs font-medium border transition-colors ${
                      selectedSize === s
                        ? 'bg-[#111111] text-[#FAF9F7] border-[#111111]'
                        : 'bg-transparent text-[#111111] border-[#D9CFC1] hover:border-[#111111]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center border border-[#D9CFC1] bg-white h-12">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-full flex items-center justify-center hover:bg-[#EDE8E0] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 20, q + 1))
                }
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center hover:bg-[#EDE8E0] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="flex-1 h-12 bg-[#111111] text-[#FAF9F7] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors disabled:opacity-50"
            >
              {product.stock < 1 ? 'Out of Stock' : 'Add to Bag'}
            </button>

            <button
              type="button"
              onClick={() => {
                const added = toggleWishlist(product);
                showToast(
                  added ? 'Added to wishlist.' : 'Removed from wishlist.',
                  added ? 'success' : 'info'
                );
              }}
              aria-label="Toggle wishlist"
              className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                saved
                  ? 'bg-[#111111] text-[#FAF9F7] border-[#111111]'
                  : 'border-[#D9CFC1] hover:border-[#111111]'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={product.stock < 1}
            className="mt-3 w-full h-12 border border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#EDE8E0] transition-colors disabled:opacity-50"
          >
            Buy Now
          </button>

          {/* Material & Care */}
          <div className="mt-8 pt-6 border-t border-[#E5E2DC] space-y-3 text-xs text-[#4F4B45]">
            <p>
              <span className="font-semibold uppercase tracking-[0.12em] text-[#111111] mr-2">
                Material:
              </span>
              {product.material}
            </p>
            <p>
              <span className="font-semibold uppercase tracking-[0.12em] text-[#111111] mr-2">
                Care:
              </span>
              {product.care}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 pt-5 border-t border-[#E5E2DC] text-[11px] text-[#6B665F]">
            <div className="flex flex-col items-center text-center gap-1.5">
              <Truck className="w-4 h-4 text-[#111111]" />
              <span>Free over ₹2,999</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-[#111111]" />
              <span>30-day returns</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#111111]" />
              <span>Quality assured</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#E5E2DC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold">Customer Reviews</h2>
            <p className="text-sm text-[#6B665F] mt-1">
              {Number(product.rating || 4.5).toFixed(1)} average from {product.numReviews || 0}{' '}
              verified reviews
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 p-6 bg-[#F3F0EA] border border-[#E5E2DC] space-y-4"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em]">
                Write a Review
              </h3>
              <div>
                <label className="text-xs text-[#6B665F] block mb-2">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'fill-[#111111] text-[#111111]'
                            : 'text-[#C5BEB3]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on fit, fabric, and finish..."
                className="w-full p-3 bg-white border border-[#D9CFC1] text-sm focus:outline-none focus:border-[#111111]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.14em] hover:bg-[#262626] transition-colors disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {product.reviews?.length > 0 ? (
              product.reviews.map((rev, idx) => (
                <article
                  key={rev._id || idx}
                  className="pb-6 border-b border-[#E5E2DC] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#111111]">
                      {rev.name}
                    </span>
                    <span className="text-xs text-[#8E857A]">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#111111] text-[#111111]'
                            : 'text-[#D0C8BC]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#4F4B45] leading-relaxed">{rev.comment}</p>
                </article>
              ))
            ) : (
              <div className="py-12 text-center border border-dashed border-[#D9CFC1] text-sm text-[#6B665F]">
                Be the first to review this VYBORA piece.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E5E2DC]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

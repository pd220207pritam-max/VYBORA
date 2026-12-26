import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, calcDiscount } from '../utils/format';

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const saved = isInWishlist(product._id);
  const discount = calcDiscount(product.originalPrice, product.price);
  const primaryImage = product.images?.[0];
  const secondaryImage = product.images?.[1];

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    showToast(
      added ? `Saved "${product.name}" to wishlist.` : `Removed from wishlist.`,
      added ? 'success' : 'info'
    );
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock < 1) {
      showToast('This item is currently out of stock.', 'error');
      return;
    }
    addToCart(product, {
      quantity: 1,
      size: product.sizes?.[0] || 'M',
      color: product.colors?.[0]?.name || 'Obsidian',
    });
    showToast(`Added "${product.name}" to your bag.`);
  };

  return (
    <article className="group flex flex-col">
      <Link
        to={`/product/${product.slug || product._id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#EDE8E0] block"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover object-center transition-all duration-700 ${
            secondaryImage
              ? 'group-hover:opacity-0 group-hover:scale-105'
              : 'group-hover:scale-105'
          }`}
        />
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700"
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="px-2 py-0.5 bg-[#111111] text-[#FAF9F7] text-[10px] font-medium tracking-[0.12em] uppercase">
              -{discount}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2 py-0.5 bg-[#FAF9F7]/95 text-[#111111] text-[10px] font-medium tracking-[0.12em] uppercase">
              New
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
            saved
              ? 'bg-[#111111] text-[#FAF9F7]'
              : 'bg-[#FAF9F7]/90 text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F7]'
          }`}
        >
          <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.7} />
        </button>

        {/* Quick Add Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock < 1}
            className="w-full py-2.5 px-3 bg-[#111111]/95 hover:bg-[#111111] text-[#FAF9F7] text-[11px] font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 backdrop-blur-sm transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock < 1 ? 'Out of Stock' : 'Quick Add'}
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8E857A]">
          <span className="uppercase tracking-[0.12em]">{product.brand}</span>
          <span className="inline-flex items-center gap-1 text-[#262626]">
            <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
            {Number(product.rating || 4.6).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.slug || product._id}`}
          className="text-sm font-medium text-[#111111] hover:text-[#6B665F] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-sm font-semibold text-[#111111]">
            {formatPrice(product.price)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-[#8E857A] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Color swatches preview */}
        {product.colors?.length > 1 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-2.5 h-2.5 rounded-full border border-[#D0C8BC]"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

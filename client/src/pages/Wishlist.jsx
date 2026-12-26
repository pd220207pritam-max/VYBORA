import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, calcDiscount } from '../utils/format';

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const moveToCart = (product) => {
    addToCart(product, {
      quantity: 1,
      size: product.sizes?.[0] || 'M',
      color: product.colors?.[0]?.name || 'Obsidian',
    });
    removeFromWishlist(product._id);
    showToast(`Moved "${product.name}" to your bag.`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#EDE8E0] flex items-center justify-center">
          <Heart className="w-7 h-7 text-[#6B665F]" strokeWidth={1.4} />
        </div>
        <h1 className="font-display text-3xl font-semibold">Your wishlist is empty</h1>
        <p className="text-sm text-[#6B665F] max-w-sm mx-auto">
          Save your favourite VYBORA pieces here and move them to your bag whenever you
          are ready.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
        >
          Explore Collection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="pb-6 border-b border-[#E5E2DC]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E857A]">
          Saved Pieces
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
          Wishlist ({items.length})
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 mt-8">
        {items.map((product) => {
          const discount = calcDiscount(product.originalPrice, product.price);
          return (
            <div key={product._id} className="flex flex-col">
              <Link
                to={`/product/${product.slug || product._id}`}
                className="relative aspect-[3/4] bg-[#EDE8E0] overflow-hidden group"
              >
                <img
                  src={product.images?.[0]}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {discount > 0 && (
                  <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#111111] text-[#FAF9F7] text-[10px] tracking-[0.12em]">
                    -{discount}%
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    removeFromWishlist(product._id);
                    showToast('Removed from wishlist.', 'info');
                  }}
                  aria-label="Remove from wishlist"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF9F7]/90 flex items-center justify-center hover:bg-[#111111] hover:text-[#FAF9F7] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Link>

              <div className="pt-3 flex-1 flex flex-col">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#8E857A]">
                  {product.brand}
                </p>
                <Link
                  to={`/product/${product.slug || product._id}`}
                  className="text-sm font-medium text-[#111111] mt-0.5 line-clamp-1"
                >
                  {product.name}
                </Link>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-sm font-semibold">{formatPrice(product.price)}</span>
                  {discount > 0 && (
                    <span className="text-xs text-[#8E857A] line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => moveToCart(product)}
                  className="mt-3 w-full py-2.5 bg-[#111111] text-[#FAF9F7] text-[11px] uppercase tracking-[0.14em] flex items-center justify-center gap-2 hover:bg-[#262626] transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

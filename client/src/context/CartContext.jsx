import { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

const CART_KEY = 'vybora_cart';
const COUPON_KEY = 'vybora_coupon';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [coupon, setCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (coupon) {
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(COUPON_KEY);
    }
  }, [coupon]);

  const addToCart = (product, { quantity = 1, size, color } = {}) => {
    const chosenSize = size || product.sizes?.[0] || 'M';
    const chosenColor = color || product.colors?.[0]?.name || 'Obsidian';
    const key = `${product._id}-${chosenSize}-${chosenColor}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock || 20) }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          product: product._id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0],
          price: product.price,
          originalPrice: product.originalPrice,
          size: chosenSize,
          color: chosenColor,
          stock: product.stock || 20,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (key, quantity) => {
    if (quantity < 1) return removeFromCart(key);
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(quantity, i.stock || 20) } : i
      )
    );
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  const applyCoupon = (couponData, discountAmount) => {
    setCoupon({ ...couponData, discount: discountAmount });
  };

  const removeCoupon = () => setCoupon(null);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const originalSubtotal = items.reduce(
      (sum, i) => sum + (i.originalPrice || i.price) * i.quantity,
      0
    );
    const productSavings = Math.max(0, originalSubtotal - subtotal);

    let discount = 0;
    if (coupon && subtotal > 0) {
      discount =
        coupon.discountType === 'percent'
          ? Math.round((subtotal * coupon.value) / 100)
          : coupon.value;
      discount = Math.min(discount, subtotal);
    }

    const shippingFee = subtotal === 0 || subtotal - discount >= 2999 ? 0 : 149;
    const total = Math.max(0, subtotal - discount + shippingFee);

    return {
      itemCount,
      subtotal,
      productSavings,
      discount,
      shippingFee,
      total,
    };
  }, [items, coupon]);

  return (
    <CartContext.Provider
      value={{
        items,
        coupon,
        ...summary,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

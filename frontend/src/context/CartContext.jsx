import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'minishop_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const addToCart = (product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      showToast('Produk ini sedang habis stoknya.', 'error');
      return false;
    }

    const qty = Math.max(1, Number(quantity) || 1);

    let added = false;
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > product.stock) {
          showToast(
            `Maksimal pembelian untuk "${product.name}" adalah ${product.stock} unit.`,
            'error'
          );
          return prev;
        }
        added = true;
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty, stock: product.stock } : item
        );
      }

      if (qty > product.stock) {
        showToast(
          `Quantity melebihi stok tersedia (${product.stock} unit).`,
          'error'
        );
        return prev;
      }

      added = true;
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          stock: Number(product.stock),
          image_url: product.image_url,
          category_name: product.category?.name || '',
          quantity: qty,
        },
      ];
    });

    if (added) {
      showToast(`"${product.name}" ditambahkan ke keranjang.`, 'success');
    }
    return added;
  };

  const updateQuantity = (productId, nextQuantity) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const qty = Number(nextQuantity);
        if (qty < 1) return item;
        if (qty > item.stock) {
          showToast(`Stok tersedia hanya ${item.stock} unit.`, 'error');
          return { ...item, quantity: item.stock };
        }
        return { ...item, quantity: qty };
      })
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toast,
        setToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

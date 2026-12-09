import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/api';
import { formatRupiah } from '../utils/format';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export default function CartPage() {
  const { items, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (items.length === 0) return;

    setSubmitting(true);
    setError('');

    try {
      const payload = items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const order = await createOrder(payload);
      clearCart();
      if (order.xendit_invoice_url) {
        window.location.href = order.xendit_invoice_url;
        return;
      }
      navigate('/order-success', { state: { order } });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Checkout gagal diproses. Silakan periksa kembali keranjang Anda.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Keranjang Belanja Kosong</h1>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            Anda belum menambahkan produk apapun ke keranjang.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Mulai Belanja
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Shopping Cart</h1>

      {error && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xs"
            >
              <img
                src={item.image_url || FALLBACK_IMAGE}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
              />

              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.id}`}
                  className="text-base font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                >
                  {item.name}
                </Link>
                <p className="text-sm text-slate-500 mt-0.5">
                  Harga satuan: {formatRupiah(item.price)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Stok tersedia: {item.stock}</p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    aria-label="Kurangi"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.stock}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    aria-label="Tambah"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[110px]">
                  <p className="text-sm font-bold text-slate-900">
                    {formatRupiah(item.price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  aria-label="Hapus produk"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Ringkasan Belanja</h2>

            <div className="space-y-3 text-sm border-b border-slate-100 pb-4">
              <div className="flex justify-between text-slate-600">
                <span>Total Item</span>
                <span className="font-medium text-slate-900">{totalItems} pcs</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Biaya Pengiriman</span>
                <span className="font-medium text-emerald-600">Gratis</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-4">
              <span className="text-base font-semibold text-slate-900">Total Harga</span>
              <span className="text-xl font-bold text-blue-600">{formatRupiah(totalPrice)}</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm transition-colors cursor-pointer shadow-sm"
            >
              {submitting ? 'Memproses Checkout...' : 'Checkout Sekarang'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

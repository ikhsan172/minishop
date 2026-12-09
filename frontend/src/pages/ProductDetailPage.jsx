import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart, PackageCheck } from 'lucide-react';
import { getProduct } from '../services/api';
import { formatRupiah } from '../utils/format';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getProduct(id)
      .then((data) => {
        setProduct(data);
        setQuantity(data.stock > 0 ? 1 : 0);
      })
      .catch(() => setError('Produk tidak ditemukan atau gagal dimuat.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square bg-slate-200 rounded-3xl" />
          <div className="space-y-4 py-4">
            <div className="h-5 bg-slate-200 rounded w-24" />
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-7 bg-slate-200 rounded w-1/3" />
            <div className="h-24 bg-slate-200 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 font-medium mb-4">{error}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-slate-100 aspect-square md:aspect-auto md:min-h-[460px]">
            <img
              src={product.image_url || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 flex flex-col justify-between">
            <div>
              {product.category?.name && (
                <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-3">
                  {product.category.name}
                </span>
              )}

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {product.name}
              </h1>

              <p className="mt-4 text-3xl font-bold text-blue-600">
                {formatRupiah(product.price)}
              </p>

              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                <PackageCheck
                  className={`w-4 h-4 ${isOutOfStock ? 'text-red-500' : 'text-emerald-600'}`}
                />
                <span className="font-medium text-slate-700">
                  {isOutOfStock ? 'Stok Habis' : `Stok tersedia: ${product.stock} unit`}
                </span>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">
                  Deskripsi Produk
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {product.description || 'Tidak ada deskripsi tambahan untuk produk ini.'}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
              {!isOutOfStock && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-700">Quantity:</span>
                  <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                      aria-label="Kurangi quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-semibold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="p-2.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                      aria-label="Tambah quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product, quantity)}
                className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shadow-sm'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                {isOutOfStock ? 'Stok Habis' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

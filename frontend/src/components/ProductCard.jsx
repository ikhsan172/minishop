import { Link } from 'react-router-dom';
import { Eye, ShoppingCart } from 'lucide-react';
import { formatRupiah } from '../utils/format';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={product.image_url || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.category?.name && (
          <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-medium rounded-full bg-white/90 backdrop-blur-sm text-slate-800 shadow-xs">
            {product.category.name}
          </span>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-semibold">
              Stok Habis
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/products/${product.id}`}>
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-sm text-slate-500 line-clamp-2 flex-1">
          {product.description || 'Produk berkualitas tinggi dengan desain modern.'}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-slate-900">{formatRupiah(product.price)}</p>
            <p
              className={`text-xs font-medium ${
                isOutOfStock
                  ? 'text-red-600'
                  : product.stock <= 5
                    ? 'text-amber-600'
                    : 'text-slate-500'
              }`}
            >
              {isOutOfStock ? 'Stok habis' : `Stok: ${product.stock}`}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            to={`/products/${product.id}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            View Detail
          </Link>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

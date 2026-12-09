import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Receipt, Loader2 } from 'lucide-react';
import { getOrder } from '../services/api';
import { formatDate, formatRupiah } from '../utils/format';

export default function OrderSuccessPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const orderIdParam = searchParams.get('order_id');

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order && Boolean(orderIdParam));

  useEffect(() => {
    if (!order && orderIdParam) {
      getOrder(orderIdParam)
        .then((data) => setOrder(data))
        .catch(() => setOrder(null))
        .finally(() => setLoading(false));
    }
  }, [order, orderIdParam]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-sm text-slate-500 mt-3">Memuat detail pesanan...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
          <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-900">Data Order Tidak Ditemukan</h1>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            Silakan lakukan checkout terlebih dahulu untuk melihat detail pesanan.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-100 p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Order Berhasil Dibuat!</h1>
          <p className="text-sm text-slate-600 mt-1">
            Terima kasih telah berbelanja di MiniShop. Pesanan Anda telah dicatat.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Nomor Order</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">{order.order_number}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Tanggal Order</p>
              <p className="text-base font-semibold text-slate-900 mt-0.5">
                {formatDate(order.created_at)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Daftar Produk yang Dibeli
            </h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {order.items?.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4 bg-white">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.product_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{formatRupiah(item.subtotal)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <span className="text-base font-semibold text-slate-900">Total Pembayaran</span>
            <span className="text-2xl font-bold text-blue-600">
              {formatRupiah(order.total_amount)}
            </span>
          </div>

          <div className="pt-2">
            <Link
              to="/"
              className="w-full py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Halaman Utama
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Toast() {
  const { toast, setToast } = useCart();

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full px-4 sm:px-0">
      <div
        className={`flex items-center gap-3 p-4 rounded-xl shadow-lg border ${
          isError
            ? 'bg-red-50 border-red-200 text-red-900'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
        )}
        <p className="text-sm font-medium flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="p-1 rounded-lg opacity-70 hover:opacity-100"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

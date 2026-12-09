# AI Usage Documentation

## Tools AI yang Digunakan

- **Google Antigravity** — digunakan untuk perancangan arsitektur aplikasi, pembuatan migration, model, controller, validasi backend, komponen React, styling Tailwind CSS, serta penyusunan dokumentasi.

## Contoh Prompt yang Digunakan

1. *"Buat struktur project MiniShop dengan Laravel REST API di folder `backend/` dan React + Vite + Tailwind CSS di folder `frontend/`."*
2. *"Implementasikan endpoint checkout `POST /api/orders` menggunakan `DB::transaction()` dan `lockForUpdate()` untuk mencegah overselling, menghitung ulang harga dari database, serta mengurangi stok produk."*
3. *"Buat `CartContext` dengan React Context API dan Local Storage persistence serta validasi quantity agar tidak melebihi stok produk."*
4. *"Buat Admin Dashboard dengan tab Overview, Manage Products (CRUD), dan Manage Orders beserta modal View Detail."*

## Dokumentasi Penggunaan AI untuk Kalkulasi Cart & Proses Checkout/Pengurangan Stok

1. **Kalkulasi Cart (Frontend - `CartContext.jsx`):**
   - State keranjang disimpan di React Context dan disinkronkan ke `localStorage` (`minishop_cart_v1`).
   - `totalItems` dan `totalPrice` dihitung secara reaktif menggunakan `useMemo`.
   - Setiap penambahan atau pembaruan quantity divalidasi terhadap `product.stock` agar pengguna tidak dapat memilih jumlah melebihi stok yang tersedia.

2. **Proses Checkout & Pengurangan Stok (Backend - `OrderController@store`):**
   - Backend tidak mempercayai harga atau total dari frontend; seluruh harga unit (`price`) diambil langsung dari tabel `products` di database.
   - Proses dibungkus dalam `DB::transaction()` dengan `Product::whereIn('id', $productIds)->orderBy('id')->lockForUpdate()` (pessimistic locking) untuk mencegah race condition / overselling saat dua customer melakukan checkout secara bersamaan.
   - Jika salah satu produk stoknya habis atau quantity melebihi stok, `ValidationException` dilempar dan seluruh transaksi otomatis di-rollback sehingga stok produk lain tetap aman.

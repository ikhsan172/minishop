# MiniShop — Product Catalog & Cart

## 1. Overview Singkat
**MiniShop** adalah aplikasi web e-commerce sederhana untuk menampilkan katalog produk, pencarian & filter kategori, detail produk, keranjang belanja (*cart*), checkout dengan integrasi pembayaran **Xendit Sandbox (Invoice API)**, serta halaman **Admin Dashboard** untuk mengelola produk (CRUD) dan melihat riwayat order.

---

## 2. Tech Stack & Alasan Pemilihan
- **Frontend — React.js + Vite + Tailwind CSS v4:**
  - *React + Vite* dipilih karena ringan, *hot-reload* cepat, dan ekosistem komponennya matang.
  - *Tailwind CSS* mempercepat pembuatan UI responsif tanpa perlu menulis CSS terpisah.
  - *React Context API + Local Storage* (`minishop_cart_v1`) digunakan untuk state keranjang belanja agar tetap tersimpan saat halaman di-refresh.
- **Backend — Laravel 13 REST API (PHP 8.3+):**
  - Menyediakan routing API, validasi request (`FormRequest`), `Eloquent ORM`, transaksi database (`DB::transaction` + `lockForUpdate`) untuk mencegah *overselling* stok, serta `Http` client bawaan untuk integrasi Xendit.
- **Database — MySQL (kompatibel dengan SQLite untuk pengujian lokal):**
  - Relasional dan cocok untuk data terstruktur seperti `categories`, `products`, `orders`, dan `order_items`.
- **Payment Gateway — Xendit Sandbox:**
  - Mendukung simulasi pembayaran *end-to-end* (Invoice URL & Webhook callback).

---

## 3. Cara Menjalankan Project Lokal

### A. Backend (Laravel)
```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database & Xendit di `backend/.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minishop
DB_USERNAME=root
DB_PASSWORD=

XENDIT_SECRET_KEY=xnd_development_...
XENDIT_CALLBACK_TOKEN=...
FRONTEND_URL=http://localhost:5173
```

Jalankan migration & seeder (membuat 4 kategori dan 12 produk dummy):
```powershell
php artisan migrate --seed
```

Jalankan server backend:
```powershell
php artisan serve
```
Backend berjalan di `http://127.0.0.1:8000`.

### B. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173` dan otomatis mem-proxy request `/api` ke `http://127.0.0.1:8000`.

---

## 4. Daftar Endpoint API

| Method | Endpoint | Deskripsi | Contoh Request / Response Singkat |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | Daftar kategori + jumlah produk | Response: `{ "data": [{ "id": 1, "name": "Electronics", "products_count": 3 }] }` |
| `GET` | `/api/products` | Daftar produk (`?search=`, `?category_id=`) | Response: `{ "data": [{ "id": 1, "name": "...", "price": 1850000, "stock": 15 }] }` |
| `GET` | `/api/products/{id}` | Detail satu produk | Response: `{ "data": { "id": 1, "name": "...", "description": "..." } }` |
| `POST` | `/api/products` | Tambah produk baru | Body: `{ "category_id": 1, "name": "...", "price": 100000, "stock": 10 }` |
| `PUT` | `/api/products/{id}` | Update data produk | Body: `{ "name": "...", "price": 120000, "stock": 8 }` |
| `DELETE` | `/api/products/{id}` | Hapus produk | Response: `{ "message": "Produk berhasil dihapus." }` |
| `GET` | `/api/orders` | Daftar seluruh order | Response: `{ "data": [{ "id": 1, "order_number": "ORD-...", "status": "completed" }] }` |
| `GET` | `/api/orders/{id}` | Detail order beserta item | Response: `{ "data": { "id": 1, "order_number": "ORD-...", "items": [...] } }` |
| `POST` | `/api/orders` | Checkout & buat invoice Xendit | Body: `{ "items": [{ "product_id": 1, "quantity": 2 }] }` → `{ "data": { "xendit_invoice_url": "https://..." } }` |
| `POST` | `/api/webhooks/xendit` | Callback status pembayaran Xendit | Header: `x-callback-token` \| Body: `{ "external_id": "ORD-...", "status": "PAID" }` |

---

## 5. Known Limitations
1. **Belum ada autentikasi user & admin:** Halaman `/admin` dapat diakses langsung tanpa login/role guard.
2. **Stok berkurang saat order dibuat:** Stok produk langsung dikurangi saat checkout dibuat, belum ada mekanisme pengembalian stok otomatis jika invoice Xendit *expired*.
3. **Upload gambar masih berupa URL:** Admin menginputkan `image_url` eksternal, belum mendukung upload file gambar langsung ke storage/cloud.
4. **Pagination belum diterapkan:** Daftar produk dan order masih dimuat sekaligus tanpa pagination.

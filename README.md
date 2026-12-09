<<<<<<< HEAD
# MiniShop — Product Catalog & Cart

Aplikasi web e-commerce modern **MiniShop** yang dibangun menggunakan **React.js + Vite + Tailwind CSS** pada frontend dan **Laravel REST API** pada backend.

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React
- **State Management:** React Context API + Local Storage (`minishop_cart_v1`)
- **Backend:** Laravel 13 REST API (PHP 8.3+)
- **Database:** MySQL (juga kompatibel dengan SQLite untuk pengujian lokal cepat)

## Struktur Folder

```text
minishop/
├── backend/                  # Laravel REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   └── Models/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/api.php
│   └── tests/Feature/
├── frontend/                 # React + Vite + Tailwind CSS
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
├── README.md
└── AI_USAGE.md
```

## Cara Instalasi & Menjalankan Aplikasi

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

#### Konfigurasi Database (MySQL)

Sesuaikan file `backend/.env` untuk koneksi MySQL:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minishop
DB_USERNAME=root
DB_PASSWORD=
```

#### Jalankan Migration & Seeder

```bash
php artisan migrate --seed
```

Seeder akan membuat 4 kategori (`Electronics`, `Fashion`, `Accessories`, `Home & Living`) dan 12 produk dummy.

#### Jalankan Server Backend

```bash
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000`.

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan secara otomatis mem-proxy request `/api` ke `http://127.0.0.1:8000`.

## Daftar Endpoint API

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/categories` | Mengambil daftar kategori beserta jumlah produk |
| `GET` | `/api/products` | Mengambil daftar produk (mendukung query `?search=` & `?category_id=`) |
| `GET` | `/api/products/{id}` | Mengambil detail produk |
| `POST` | `/api/products` | Menambahkan produk baru |
| `PUT` | `/api/products/{id}` | Memperbarui data produk |
| `DELETE` | `/api/products/{id}` | Menghapus produk (ditolak jika sudah ada di riwayat order) |
| `GET` | `/api/orders` | Mengambil daftar seluruh order |
| `GET` | `/api/orders/{id}` | Mengambil detail order beserta item |
| `POST` | `/api/orders` | Melakukan checkout dengan database transaction & `lockForUpdate()` |

## Known Limitations

- Belum menggunakan autentikasi/login khusus untuk halaman Admin Dashboard (`/admin`) karena fokus pada alur katalog, cart, CRUD, dan checkout.
- Pembayaran pada halaman checkout langsung mencatat status `completed` tanpa integrasi payment gateway eksternal.
=======
# minishop
>>>>>>> a404e6f2fb69f6defca77bf0b883524ce49a83f7

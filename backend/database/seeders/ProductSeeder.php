<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::pluck('id', 'name');

        $products = [
            [
                'category' => 'Electronics',
                'name' => 'Wireless Noise-Cancelling Headphones',
                'description' => 'Headphone nirkabel premium dengan Active Noise Cancellation, baterai tahan hingga 30 jam, dan kualitas suara studio yang jernih.',
                'price' => 1850000,
                'stock' => 15,
                'image_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Electronics',
                'name' => 'Mechanical Keyboard 75% Wireless',
                'description' => 'Keyboard mekanikal compact 75% dengan switch tactile, koneksi Bluetooth & USB-C, serta keycaps PBT double-shot.',
                'price' => 1250000,
                'stock' => 8,
                'image_url' => 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Electronics',
                'name' => 'Smartwatch Minimalist AMOLED',
                'description' => 'Jam tangan pintar dengan layar AMOLED 1.43 inci, pemantau detak jantung, GPS bawaan, dan tahan air 5ATM.',
                'price' => 2100000,
                'stock' => 4,
                'image_url' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Fashion',
                'name' => 'Classic White Leather Sneakers',
                'description' => 'Sneakers kulit sintetis premium berwarna putih bersih dengan sol karet anti-slip yang nyaman dipakai seharian.',
                'price' => 650000,
                'stock' => 20,
                'image_url' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Fashion',
                'name' => 'Oversized Cotton Hoodie',
                'description' => 'Hoodie berbahan katun fleece 320gsm yang lembut, hangat, dan breathable dengan potongan oversized modern.',
                'price' => 380000,
                'stock' => 25,
                'image_url' => 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Fashion',
                'name' => 'Slim Fit Denim Jacket',
                'description' => 'Jaket denim klasik dengan jahitan kokoh dan warna indigo wash yang mudah dipadukan untuk gaya kasual.',
                'price' => 540000,
                'stock' => 3,
                'image_url' => 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Accessories',
                'name' => 'Minimalist Leather Backpack',
                'description' => 'Tas ransel kulit vegan dengan kompartemen laptop hingga 15 inci, tahan cipratan air, dan desain ramping.',
                'price' => 790000,
                'stock' => 12,
                'image_url' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Accessories',
                'name' => 'Polarized Classic Sunglasses',
                'description' => 'Kacamata hitam dengan lensa polarized UV400 yang melindungi mata dari silau matahari dengan bingkai ringan.',
                'price' => 295000,
                'stock' => 18,
                'image_url' => 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Accessories',
                'name' => 'Chronograph Stainless Watch',
                'description' => 'Jam tangan analog dengan strap stainless steel, kaca safir anti gores, dan tampilan dial biru navy elegan.',
                'price' => 1450000,
                'stock' => 0,
                'image_url' => 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Home & Living',
                'name' => 'Nordic Ceramic Coffee Mug Set',
                'description' => 'Set cangkir kopi keramik bergaya Skandinavia dengan finishing matte yang tahan panas dan aman untuk microwave.',
                'price' => 175000,
                'stock' => 30,
                'image_url' => 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Home & Living',
                'name' => 'Minimalist LED Desk Lamp',
                'description' => 'Lampu meja belajar dan kerja dengan 3 mode warna cahaya, dimmer sentuh, serta lengan aluminium yang fleksibel.',
                'price' => 420000,
                'stock' => 10,
                'image_url' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'category' => 'Home & Living',
                'name' => 'Aromatherapy Essential Oil Diffuser',
                'description' => 'Diffuser ultrasonik berkapasitas 300ml dengan pencahayaan ambient lembut untuk menciptakan suasana ruang yang rileks.',
                'price' => 310000,
                'stock' => 4,
                'image_url' => 'https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        foreach ($products as $item) {
            $categoryId = $categories->get($item['category']);
            if (! $categoryId) {
                continue;
            }

            Product::updateOrCreate(
                ['slug' => Str::slug($item['name'])],
                [
                    'category_id' => $categoryId,
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'stock' => $item['stock'],
                    'image_url' => $item['image_url'],
                ]
            );
        }
    }
}

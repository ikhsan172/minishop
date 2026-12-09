<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Electronics',
                'description' => 'Perangkat elektronik modern, gadget, dan audio berkualitas tinggi.',
            ],
            [
                'name' => 'Fashion',
                'description' => 'Pakaian dan alas kaki kasual hingga formal dengan desain minimalis.',
            ],
            [
                'name' => 'Accessories',
                'description' => 'Aksesoris harian seperti jam tangan, tas, dan kacamata.',
            ],
            [
                'name' => 'Home & Living',
                'description' => 'Perlengkapan rumah tangga dan dekorasi ruangan yang estetis.',
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => Str::slug($category['name'])],
                [
                    'name' => $category['name'],
                    'description' => $category['description'],
                ]
            );
        }
    }
}

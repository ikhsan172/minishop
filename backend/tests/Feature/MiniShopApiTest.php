<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MiniShopApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_categories_and_products_with_filters(): void
    {
        $electronics = Category::create(['name' => 'Electronics', 'slug' => 'electronics']);
        $fashion = Category::create(['name' => 'Fashion', 'slug' => 'fashion']);

        Product::create([
            'category_id' => $electronics->id,
            'name' => 'Wireless Headphones',
            'slug' => 'wireless-headphones',
            'price' => 500000,
            'stock' => 10,
        ]);

        Product::create([
            'category_id' => $fashion->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price' => 250000,
            'stock' => 5,
        ]);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/products?search=Headphones')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Wireless Headphones');

        $this->getJson("/api/products?category_id={$fashion->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Cotton Hoodie');
    }

    public function test_can_crud_product_with_validation(): void
    {
        $category = Category::create(['name' => 'Electronics', 'slug' => 'electronics']);

        // Validation failure
        $this->postJson('/api/products', [
            'name' => '',
            'category_id' => 999,
            'price' => -100,
            'stock' => -1,
        ])->assertStatus(422)
          ->assertJsonValidationErrors(['name', 'category_id', 'price', 'stock']);

        // Create
        $createResponse = $this->postJson('/api/products', [
            'name' => 'Mechanical Keyboard',
            'category_id' => $category->id,
            'description' => 'Tactile switches',
            'price' => 750000,
            'stock' => 12,
            'image_url' => 'https://example.com/kb.jpg',
        ]);

        $createResponse->assertStatus(201)
            ->assertJsonPath('data.name', 'Mechanical Keyboard');

        $productId = $createResponse->json('data.id');

        // Update
        $this->putJson("/api/products/{$productId}", [
            'price' => 800000,
            'stock' => 20,
        ])->assertOk()
          ->assertJsonPath('data.price', 800000)
          ->assertJsonPath('data.stock', 20);

        // Delete
        $this->deleteJson("/api/products/{$productId}")
            ->assertOk();

        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_checkout_creates_order_recalculates_total_and_decrements_stock(): void
    {
        $category = Category::create(['name' => 'Accessories', 'slug' => 'accessories']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Leather Backpack',
            'slug' => 'leather-backpack',
            'price' => 500000,
            'stock' => 5,
        ]);

        $response = $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.total_amount', 1000000)
            ->assertJsonPath('data.items.0.quantity', 2)
            ->assertJsonPath('data.items.0.subtotal', 1000000);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 3,
        ]);
    }

    public function test_checkout_fails_when_quantity_exceeds_stock_and_rolls_back(): void
    {
        $category = Category::create(['name' => 'Accessories', 'slug' => 'accessories']);
        $productA = Product::create([
            'category_id' => $category->id,
            'name' => 'Sunglasses',
            'slug' => 'sunglasses',
            'price' => 200000,
            'stock' => 5,
        ]);
        $productB = Product::create([
            'category_id' => $category->id,
            'name' => 'Watch',
            'slug' => 'watch',
            'price' => 1000000,
            'stock' => 1,
        ]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $productA->id, 'quantity' => 2],
                ['product_id' => $productB->id, 'quantity' => 3], // Exceeds stock
            ],
        ])->assertStatus(422);

        // Both products must retain original stock due to transaction rollback
        $this->assertDatabaseHas('products', ['id' => $productA->id, 'stock' => 5]);
        $this->assertDatabaseHas('products', ['id' => $productB->id, 'stock' => 1]);
        $this->assertDatabaseCount('orders', 0);
    }
}

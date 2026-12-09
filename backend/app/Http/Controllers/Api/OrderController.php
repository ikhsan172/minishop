<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $orders = Order::with('items.product')
            ->latest()
            ->get();

        return OrderResource::collection($orders);
    }

    public function show(Order $order): OrderResource
    {
        return new OrderResource($order->load('items.product'));
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $requestedItems = $request->validated('items');

        $order = DB::transaction(function () use ($requestedItems) {
            // Merge duplicate product_id entries if any, summing quantities
            $groupedItems = [];
            foreach ($requestedItems as $item) {
                $pid = (int) $item['product_id'];
                $qty = (int) $item['quantity'];
                $groupedItems[$pid] = ($groupedItems[$pid] ?? 0) + $qty;
            }

            // Lock product rows in deterministic order to prevent deadlocks & overselling
            $productIds = array_keys($groupedItems);
            sort($productIds);

            $products = Product::whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $totalAmount = 0;
            $orderItemsData = [];

            foreach ($groupedItems as $productId => $quantity) {
                $product = $products->get($productId);

                if (! $product) {
                    throw ValidationException::withMessages([
                        'items' => ["Produk dengan ID {$productId} tidak ditemukan."],
                    ]);
                }

                if ($product->stock <= 0) {
                    throw ValidationException::withMessages([
                        'items' => ["Stok produk \"{$product->name}\" sudah habis."],
                    ]);
                }

                if ($quantity > $product->stock) {
                    throw ValidationException::withMessages([
                        'items' => ["Quantity untuk \"{$product->name}\" ({$quantity}) melebihi stok tersedia ({$product->stock})."],
                    ]);
                }

                $unitPrice = (float) $product->price;
                $subtotal = $unitPrice * $quantity;
                $totalAmount += $subtotal;

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $unitPrice,
                    'quantity' => $quantity,
                    'subtotal' => $subtotal,
                ];

                $product->decrement('stock', $quantity);
            }

            $xenditSecretKey = config('services.xendit.secret_key');

            $order = Order::create([
                'order_number' => 'ORD-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
                'total_amount' => $totalAmount,
                'status' => $xenditSecretKey ? 'pending' : 'completed',
                'payment_status' => $xenditSecretKey ? 'pending' : 'paid',
            ]);

            foreach ($orderItemsData as $itemData) {
                $order->items()->create($itemData);
            }

            if ($xenditSecretKey) {
                $frontendUrl = rtrim((string) config('services.xendit.frontend_url', 'http://localhost:5173'), '/');

                $response = Http::withBasicAuth($xenditSecretKey, '')
                    ->post('https://api.xendit.co/v2/invoices', [
                        'external_id' => $order->order_number,
                        'amount' => (int) $order->total_amount,
                        'description' => "Pembayaran Order {$order->order_number} - MiniShop",
                        'currency' => 'IDR',
                        'success_redirect_url' => "{$frontendUrl}/order-success?order_id={$order->id}",
                        'failure_redirect_url' => "{$frontendUrl}/cart",
                    ]);

                if ($response->failed()) {
                    throw ValidationException::withMessages([
                        'payment' => ['Gagal membuat invoice Xendit: ' . ($response->json('message') ?? 'Server error')],
                    ]);
                }

                $invoice = $response->json();
                $order->update([
                    'xendit_invoice_id' => $invoice['id'] ?? null,
                    'xendit_invoice_url' => $invoice['invoice_url'] ?? null,
                ]);
            }

            return $order->load('items.product');
        });

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }
}

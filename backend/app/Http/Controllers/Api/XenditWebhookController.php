<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class XenditWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $configuredToken = config('services.xendit.callback_token');
        if ($configuredToken) {
            $incomingToken = $request->header('x-callback-token');
            if (! hash_equals($configuredToken, (string) $incomingToken)) {
                return response()->json(['message' => 'Invalid callback token'], 403);
            }
        }

        $externalId = $request->input('external_id');
        $status = strtoupper((string) $request->input('status'));

        $order = Order::where('order_number', $externalId)->first();
        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        if (in_array($status, ['PAID', 'SETTLED'], true)) {
            $order->update([
                'payment_status' => 'paid',
                'status' => 'completed',
            ]);
        } elseif ($status === 'EXPIRED') {
            $order->update([
                'payment_status' => 'expired',
                'status' => 'cancelled',
            ]);
        }

        return response()->json(['message' => 'Webhook processed']);
    }
}

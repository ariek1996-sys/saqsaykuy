<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MenuProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MenuProductController extends Controller
{
    public function index(): JsonResponse
    {
        $products = MenuProduct::query()
            ->orderBy('id')
            ->get();

        return response()->json([
            'products' => $products->map(fn (MenuProduct $p) => $p->toApiArray())->values(),
            'stats' => [
                'total' => $products->count(),
                'availableCount' => $products->where('status', 'disponible')->count(),
                'outOfStockCount' => $products->where('status', 'agotado')->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'in:Platos criollos,Bebidas,Postres'],
            'price' => ['required', 'numeric', 'min:1'],
            'status' => ['sometimes', 'string', 'in:disponible,agotado'],
            'badge' => ['sometimes', 'nullable', 'string', 'max:80'],
            'desc' => ['sometimes', 'nullable', 'string', 'max:255'],
            'image' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $product = MenuProduct::create([
            'name' => trim($data['name']),
            'category' => $data['category'],
            'price' => (float) $data['price'],
            'status' => $data['status'] ?? 'disponible',
            'badge' => (string) ($data['badge'] ?? ''),
            'description' => (string) ($data['desc'] ?? ''),
            'image' => (string) ($data['image'] ?? ''),
            'orders' => 0,
            'sales' => 0,
        ]);

        return response()->json(['product' => $product->toApiArray()], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $product = MenuProduct::findOrFail($id);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'category' => ['sometimes', 'required', 'string', 'in:Platos criollos,Bebidas,Postres'],
            'price' => ['sometimes', 'required', 'numeric', 'min:1'],
            'status' => ['sometimes', 'string', 'in:disponible,agotado'],
            'badge' => ['sometimes', 'nullable', 'string', 'max:80'],
            'desc' => ['sometimes', 'nullable', 'string', 'max:255'],
            'image' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        if (array_key_exists('desc', $data)) {
            $data['description'] = (string) ($data['desc'] ?? '');
            unset($data['desc']);
        }

        $product->update($data);

        return response()->json(['product' => $product->fresh()->toApiArray()]);
    }

    public function toggleStatus(int $id): JsonResponse
    {
        $product = MenuProduct::findOrFail($id);
        $product->status = $product->status === 'disponible' ? 'agotado' : 'disponible';
        $product->save();

        return response()->json(['product' => $product->toApiArray()]);
    }
}

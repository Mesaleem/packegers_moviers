<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ServiceAdminController extends Controller
{
    public const ICONS = ['home', 'building', 'truck', 'car', 'warehouse', 'globe', 'box', 'shield', 'users'];

    public function index(): JsonResponse
    {
        return response()->json(['data' => Service::orderBy('sort_order')->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['slug'] ??= Str::slug($data['name']);
        $data['sort_order'] ??= (int) Service::max('sort_order') + 1;

        return response()->json(['data' => Service::create($data)], 201);
    }

    public function update(Request $request, Service $service): JsonResponse
    {
        $service->update($this->validated($request, $service));

        return response()->json(['data' => $service]);
    }

    public function destroy(Service $service): JsonResponse
    {
        $service->delete();

        return response()->json(['message' => 'Service deleted.']);
    }

    private function validated(Request $request, ?Service $service = null): array
    {
        $data = $request->validate([
            'name' => [$service ? 'sometimes' : 'required', 'string', 'max:100'],
            'slug' => ['nullable', 'alpha_dash', 'max:100', Rule::unique('services')->ignore($service)],
            'icon' => ['sometimes', Rule::in(self::ICONS)],
            'summary' => [$service ? 'sometimes' : 'required', 'string', 'max:300'],
            'description' => [$service ? 'sometimes' : 'required', 'string', 'max:5000'],
            'highlights' => ['sometimes', 'nullable', 'array', 'max:8'],
            'highlights.*' => ['string', 'max:80'],
            'starting_price' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('slug', $data) && ! $data['slug']) {
            unset($data['slug']);
        }

        return $data;
    }
}

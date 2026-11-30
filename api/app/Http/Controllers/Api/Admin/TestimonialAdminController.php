<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TestimonialAdminController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Testimonial::latest()->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(['data' => Testimonial::create($this->validated($request))], 201);
    }

    public function update(Request $request, Testimonial $testimonial): JsonResponse
    {
        $testimonial->update($this->validated($request, true));

        return response()->json(['data' => $testimonial]);
    }

    public function destroy(Testimonial $testimonial): JsonResponse
    {
        $testimonial->delete();

        return response()->json(['message' => 'Testimonial deleted.']);
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$req, 'string', 'max:100'],
            'location' => ['sometimes', 'nullable', 'string', 'max:120'],
            'move_type' => ['sometimes', 'nullable', 'string', 'max:60'],
            'rating' => [$req, 'integer', 'between:1,5'],
            'message' => [$req, 'string', 'max:1000'],
            'is_published' => ['sometimes', 'boolean'],
        ]);
    }
}

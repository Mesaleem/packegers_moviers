<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\Testimonial;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;

class SiteController extends Controller
{
    /** Company info (editable in admin) + form options, used by the header, footer and forms. */
    public function settings(): JsonResponse
    {
        $sizes = collect(config('company.pricing.sizes'))
            ->map(fn ($s, $key) => ['value' => $key, 'label' => $s['label']])
            ->values();

        return response()->json([
            'data' => [
                ...SiteSettings::company(),
                'house_sizes' => $sizes,
                'move_types' => [
                    ['value' => 'home', 'label' => 'Home shifting'],
                    ['value' => 'office', 'label' => 'Office relocation'],
                    ['value' => 'intercity', 'label' => 'Intercity move'],
                    ['value' => 'vehicle', 'label' => 'Car / bike transport'],
                    ['value' => 'international', 'label' => 'International move'],
                    ['value' => 'storage', 'label' => 'Storage only'],
                ],
            ],
        ]);
    }

    public function services(): JsonResponse
    {
        return response()->json(['data' => Service::active()->get()]);
    }

    public function service(string $slug): JsonResponse
    {
        $service = Service::where('slug', $slug)->where('is_active', true)->firstOrFail();

        return response()->json(['data' => $service]);
    }

    /** Used for "from / to" suggestions in the quote form. */
    public function areas(): JsonResponse
    {
        $areas = ServiceArea::where('is_active', true)->orderBy('zone')->orderBy('name')
            ->get(['id', 'name', 'slug', 'zone', 'pincode']);

        return response()->json(['data' => $areas]);
    }

    public function testimonials(): JsonResponse
    {
        return response()->json([
            'data' => Testimonial::where('is_published', true)->latest()->limit(12)->get(),
        ]);
    }
}

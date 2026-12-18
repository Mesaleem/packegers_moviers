<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SeoPage;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\Testimonial;
use App\Support\SeoCatalog;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;

class SiteController extends Controller
{
    /** Company info (editable in admin) + form options, used by the header, footer and forms. */
    public function settings(): JsonResponse
    {
        return response()->json(['data' => SiteSettings::publicCompany()]);
    }

    public function seo(): JsonResponse
    {
        return response()->json(SeoCatalog::navigation(Service::active()->get()->toArray()));
    }

    public function content(string $kind, string $slug): JsonResponse
    {
        $page = SeoPage::where(['kind' => $kind, 'slug' => $slug, 'published' => true])->firstOrFail();

        return response()->json(['body' => $page->body]);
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

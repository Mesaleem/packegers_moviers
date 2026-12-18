<?php

namespace App\Http\Controllers;

use App\Models\SeoPage;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Support\PublicSite;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PublicSiteController extends Controller
{
    public function sitemap(): Response
    {
        $slugs = Service::active()->pluck('slug')->all();

        $paths = ServiceArea::where('is_active', true)->exists() ? ['/locations' => true] : [];
        foreach (SeoPage::where('published', true)->get(['kind', 'slug']) as $page) {
            $paths['/'.$page->kind] = true;
            $paths[$page->path()] = true;
        }

        return response(PublicSite::sitemap($slugs, array_keys($paths)), 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function page(Request $request): Response
    {
        $path = '/'.trim($request->getPathInfo(), '/');
        $admin = $path === '/admin' || str_starts_with($path, '/admin/');
        $template = config('app.site_template');
        if (! is_file($template)) {
            // In local development the UI runs on Vite's port before the first build.
            abort_unless(app()->isLocal() && $path === '/', 503);

            return response()->view('welcome');
        }

        $services = $admin ? [] : Service::active()->get()->toArray();
        $company = $admin ? [] : SiteSettings::publicCompany();
        [$html, $status] = PublicSite::render(file_get_contents($template), $path, $company, $services, $admin);
        $response = response($html, $status, ['Content-Type' => 'text/html; charset=UTF-8']);
        if ($status === 404 || $admin) {
            $response->header('X-Robots-Tag', 'noindex, nofollow');
        }

        return $response;
    }
}

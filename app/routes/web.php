<?php

use App\Http\Controllers\PublicSiteController;
use Illuminate\Support\Facades\Route;

// No session cookies or CSRF state are needed to serve the public UI.
Route::get('/sitemap.xml', [PublicSiteController::class, 'sitemap']);
Route::get('/{path?}', [PublicSiteController::class, 'page'])
    ->where('path', '(?!(?:api|up|storage|assets)(?:/|$)).*');

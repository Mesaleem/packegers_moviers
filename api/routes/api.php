<?php

use App\Http\Controllers\Api\Admin\ActivityController;
use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\DeployController;
use App\Http\Controllers\Api\Admin\MessageAdminController;
use App\Http\Controllers\Api\Admin\QuoteAdminController;
use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\SeoController;
use App\Http\Controllers\Api\Admin\ServiceAdminController;
use App\Http\Controllers\Api\Admin\SettingsController;
use App\Http\Controllers\Api\Admin\TestimonialAdminController;
use App\Http\Controllers\Api\Admin\UserAdminController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\QuoteController;
use App\Http\Controllers\Api\SiteController;
use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsureSuperAdmin;
use App\Http\Middleware\LogAdminActivity;
use App\Services\GoogleReports;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public content
    Route::get('seo', [SiteController::class, 'seo']);
    Route::get('seo/{kind}/{slug}', [SiteController::class, 'content']);
    Route::get('settings', [SiteController::class, 'settings']);
    Route::get('services', [SiteController::class, 'services']);
    Route::get('services/{slug}', [SiteController::class, 'service']);
    Route::get('areas', [SiteController::class, 'areas']);
    Route::get('testimonials', [SiteController::class, 'testimonials']);

    // Lead capture (rate limited per IP)
    Route::get('captcha', [QuoteController::class, 'captcha'])->middleware('throttle:30,1,captcha');
    Route::post('quotes', [QuoteController::class, 'store'])->middleware('throttle:6,1');
    Route::post('contact', [ContactController::class, 'store'])->middleware('throttle:6,1');

    // Admin panel
    Route::prefix('admin')->group(function () {
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');
        Route::post('forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
        Route::post('reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');

        Route::middleware(['auth:sanctum', EnsureAdmin::class, LogAdminActivity::class])->group(function () {
            Route::get('me', [AuthController::class, 'me']);
            Route::post('logout', [AuthController::class, 'logout']);
            Route::put('me/password', [AuthController::class, 'changePassword'])->middleware('throttle:5,1');
            Route::get('dashboard', DashboardController::class);
            Route::get('counts', [DashboardController::class, 'counts']);
            Route::get('reports', ReportController::class);

            Route::get('quotes/export', [QuoteAdminController::class, 'export']);
            Route::apiResource('quotes', QuoteAdminController::class);
            Route::apiResource('messages', MessageAdminController::class)->only(['index', 'update', 'destroy']);
            Route::apiResource('services', ServiceAdminController::class)->except('show');
            Route::apiResource('testimonials', TestimonialAdminController::class)->except('show');

            Route::get('settings', [SettingsController::class, 'show']);
            Route::put('settings', [SettingsController::class, 'update']);
            Route::post('settings/logo', [SettingsController::class, 'uploadLogo']);
            Route::delete('settings/logo', [SettingsController::class, 'deleteLogo']);
            Route::post('settings/test-email', [SettingsController::class, 'testEmail'])->middleware('throttle:5,1');

            Route::middleware(EnsureSuperAdmin::class)->group(function () {
                Route::get('seo', [SeoController::class, 'index']);
                Route::put('seo/pages/{key}', [SeoController::class, 'metadata']);
                Route::post('seo/entries', [SeoController::class, 'save']);
                Route::put('seo/entries/{entry}', [SeoController::class, 'save']);
                Route::delete('seo/entries/{entry}', [SeoController::class, 'destroy']);
                Route::put('seo/google', [SeoController::class, 'google']);
                Route::put('seo/listings', [SeoController::class, 'listings']);
                Route::post('seo/inspect', [GoogleReports::class, 'inspect'])->middleware('throttle:45,1,inspection');
                Route::get('seo/tracking', [GoogleReports::class, 'tracking'])->middleware('throttle:10,1');
                Route::get('seo/reports', GoogleReports::class)->middleware('throttle:10,1');
                Route::get('activity', ActivityController::class);
                Route::get('users', [UserAdminController::class, 'index']);
                Route::post('users', [UserAdminController::class, 'store']);
                Route::put('users/{user}/password', [UserAdminController::class, 'password']);
                Route::delete('users/{user}', [UserAdminController::class, 'destroy']);
                Route::get('deploy', [DeployController::class, 'show']);
                Route::post('deploy', [DeployController::class, 'store'])->middleware('throttle:6,1');
            });
        });
    });
});

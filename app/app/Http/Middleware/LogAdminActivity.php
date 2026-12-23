<?php

namespace App\Http\Middleware;

use App\Models\ActivityLog;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Records every change (and lead export) made from the admin panel. */
class LogAdminActivity
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $response = $next($request);

        $isExport = $request->is('*/quotes/export');
        if ($user && $response->getStatusCode() < 400 && ($isExport || ! $request->isMethod('GET'))) {
            // e.g. "PATCH quotes/12"
            $path = preg_replace('#^api/v1/admin/#', '', $request->path());
            $target = collect($request->route()->parameters())->first();
            $name = $target instanceof Model ? ($target->getAttribute('email') ?? $target->getAttribute('name')) : null;

            ActivityLog::record($user, trim($request->method().' '.$path.($name ? " ({$name})" : '')), $request->except(['_method']));
        }

        return $response;
    }
}

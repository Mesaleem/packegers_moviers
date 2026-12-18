<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Super admin only. The web app never runs shell commands: the button leaves a
 * "requested" file, and a cron job on the server runs deploy.sh when it sees it.
 */
class DeployController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->status()]);
    }

    public function store(): JsonResponse
    {
        $dir = config('services.deploy.state_dir');
        if (! is_dir($dir) || file_put_contents($dir.'/requested', now()->toIso8601String()) === false) {
            return response()->json(['message' => 'Deploy is not set up on this server.'], 422);
        }
        Cache::forget('deploy.latest');
        Log::info('Deploy requested by '.request()->user()->email);

        return response()->json(['data' => $this->status()]);
    }

    private function status(): array
    {
        $dir = config('services.deploy.state_dir');
        $deployed = is_file($dir.'/deployed') ? trim(file_get_contents($dir.'/deployed')) : null;
        $latest = $this->latest();
        $log = config('services.deploy.log');

        return [
            'deployed' => $deployed,
            'latest' => $latest,
            'up_to_date' => $latest && $deployed ? $latest['sha'] === $deployed : null,
            'requested' => is_file($dir.'/requested'),
            'running' => is_dir($dir.'/lock'),
            'log' => is_file($log) ? implode('', array_slice(file($log), -30)) : '',
        ];
    }

    /** Newest build on GitHub, or null if it cannot be read (for example a private repo). */
    private function latest(): ?array
    {
        return Cache::remember('deploy.latest', 30, function () {
            try {
                $res = Http::timeout(5)->get('https://api.github.com/repos/'.config('services.deploy.repo').'/commits/deploy');
            } catch (\Throwable) {
                return null;
            }

            return $res->ok() ? ['sha' => $res->json('sha'), 'built_at' => $res->json('commit.committer.date')] : null;
        });
    }
}

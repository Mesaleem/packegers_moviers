<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Super admin only: who changed what. */
class ActivityController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        return response()->json(
            ActivityLog::query()
                ->when($request->integer('user_id'), fn ($q, $id) => $q->where('user_id', $id))
                ->latest('id')
                ->paginate(50)
        );
    }
}

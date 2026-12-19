<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePreferencesRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PreferencesController extends Controller
{
    /**
     * Return the authenticated user's Lab preferences as JSON.
     */
    public function show(Request $request): JsonResponse
    {
        return response()->json($request->user()->labPreferences());
    }

    /**
     * Save the authenticated user's Lab preferences.
     */
    public function update(UpdatePreferencesRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $preferences = [
            'mode' => $validated['mode'],
            'tampilkanNomor' => (bool) $validated['tampilkanNomor'],
            'kecepatanSuara' => round((float) $validated['kecepatanSuara'], 2),
        ];

        $request->user()->update(['preferences' => $preferences]);

        if ($request->expectsJson()) {
            return response()->json($preferences);
        }

        return redirect()->route('profile')->with('status', 'Preferensi Lab berhasil disimpan.');
    }
}

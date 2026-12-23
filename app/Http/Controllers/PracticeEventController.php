<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePracticeEventsRequest;
use App\Models\PracticeEvent;
use Carbon\Carbon;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PracticeEventController extends Controller
{
    /**
     * Store a batch of practice events for the authenticated user.
     */
    public function store(StorePracticeEventsRequest $request): JsonResponse
    {
        $user = $request->user();
        $events = $request->validated('events');
        $tersimpan = 0;

        foreach ($events as $event) {
            $clientId = $event['clientId'] ?? null;

            if ($clientId !== null) {
                $duplikat = PracticeEvent::query()
                    ->where('user_id', $user->id)
                    ->where('client_id', $clientId)
                    ->exists();

                if ($duplikat) {
                    continue;
                }
            }

            try {
                $user->practiceEvents()->create([
                    'mode' => $event['mode'],
                    'symbol' => $event['symbol'],
                    'confidence' => $event['confidence'] ?? null,
                    'accepted' => array_key_exists('accepted', $event) ? (bool) $event['accepted'] : true,
                    'challenge_target' => $event['challengeTarget'] ?? null,
                    'client_id' => $clientId,
                    'occurred_at' => isset($event['occurredAt'])
                        ? Carbon::parse($event['occurredAt'])->timezone(config('app.timezone'))
                        : now(),
                ]);
            } catch (UniqueConstraintViolationException) {
                // Batch konkuren menyisipkan client_id yang sama lebih dulu —
                // perlakukan sebagai duplikat, bukan kegagalan permintaan.
                continue;
            }

            $tersimpan++;
        }

        return response()->json(['stored' => $tersimpan], 201);
    }

    /**
     * Return aggregated practice statistics for the authenticated user.
     */
    public function summary(Request $request): JsonResponse
    {
        return response()->json(
            PracticeEvent::statistikUntukUser($request->user()->id)
        );
    }
}

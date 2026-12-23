<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRecordingRequest;
use App\Models\Recording;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RecordingController extends Controller
{
    private const MAX_RECORDINGS_PER_ACCOUNT = 50;

    /**
     * List the authenticated user's landmark recordings.
     */
    public function index(Request $request): JsonResponse
    {
        $recordings = $request->user()
            ->recordings()
            ->latest()
            ->get(['id', 'label', 'frame_count', 'two_hand_frames', 'source', 'created_at']);

        return response()->json($recordings);
    }

    /**
     * Store a newly recorded landmark set.
     */
    public function store(StoreRecordingRequest $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validated();
        $data = $validated['data'];
        $frames = $data['frames'];

        $twoHandFrames = count(array_filter($frames, fn (array $frame): bool => ! empty($frame['tangan2'])));

        $user = $request->user();
        $attributes = [
            'label' => $validated['label'],
            'frame_count' => count($frames),
            'two_hand_frames' => $twoHandFrames,
            'source' => $validated['source'] ?? ($data['sumber'] ?? 'kamera'),
            'data' => $data,
        ];

        $recording = DB::transaction(function () use ($user, $attributes): Recording {
            // A write before the count takes a lock even on SQLite, which ignores SELECT FOR UPDATE.
            $user->newQuery()->whereKey($user->getKey())->toBase()->update(['updated_at' => DB::raw('updated_at')]);

            $recordings = $user->recordings();
            abort_if(
                $recordings->count() >= self::MAX_RECORDINGS_PER_ACCOUNT,
                409,
                'Kuota akun penuh (maksimal '.self::MAX_RECORDINGS_PER_ACCOUNT.' rekaman). Hapus satu rekaman di Dashboard untuk menyimpan lagi.',
            );

            return $recordings->create($attributes);
        }, attempts: 3);

        if ($request->expectsJson()) {
            return response()->json([
                'id' => $recording->id,
                'label' => $recording->label,
                'frame_count' => $recording->frame_count,
                'two_hand_frames' => $recording->two_hand_frames,
            ], 201);
        }

        return redirect()->route('dashboard')->with('status', "Rekaman \"{$recording->label}\" berhasil disimpan.");
    }

    /**
     * Download one of the authenticated user's recordings as JSON.
     */
    public function download(Request $request, Recording $recording): StreamedResponse
    {
        abort_unless($recording->user_id === $request->user()->id, 403);

        $nama = $recording->filename();

        return response()->streamDownload(function () use ($recording): void {
            echo json_encode($recording->data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        }, $nama, ['Content-Type' => 'application/json']);
    }

    /**
     * Delete one of the authenticated user's recordings.
     */
    public function destroy(Request $request, Recording $recording): RedirectResponse
    {
        abort_unless($recording->user_id === $request->user()->id, 403);

        $label = $recording->label;
        $recording->delete();

        return redirect()->route('dashboard')->with('status', "Rekaman \"{$label}\" dihapus.");
    }
}

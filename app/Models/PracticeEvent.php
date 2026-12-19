<?php

namespace App\Models;

use Database\Factories\PracticeEventFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class PracticeEvent extends Model
{
    /** @use HasFactory<PracticeEventFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'mode',
        'symbol',
        'confidence',
        'accepted',
        'client_id',
        'occurred_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'confidence' => 'float',
            'accepted' => 'boolean',
            'occurred_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Aggregate practice statistics for one user.
     *
     * @return array<string, mixed>
     */
    public static function statistikUntukUser(int $userId): array
    {
        $events = static::query()->where('user_id', $userId);

        $total = (clone $events)->count();
        $hariIni = (clone $events)->whereDate('occurred_at', today())->count();
        $mingguIni = (clone $events)
            ->whereBetween('occurred_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->count();
        $rataKeyakinan = (float) (clone $events)->whereNotNull('confidence')->avg('confidence');

        $perMode = (clone $events)
            ->select('mode', DB::raw('count(*) as jumlah'))
            ->groupBy('mode')
            ->pluck('jumlah', 'mode')
            ->all();

        $terpopuler = (clone $events)
            ->select('symbol', 'mode', DB::raw('count(*) as jumlah'))
            ->groupBy('symbol', 'mode')
            ->orderByDesc('jumlah')
            ->limit(5)
            ->get()
            ->map(fn (PracticeEvent $event): array => [
                'symbol' => $event->symbol,
                'mode' => $event->mode,
                'jumlah' => (int) $event->jumlah,
            ])
            ->all();

        return [
            'total' => $total,
            'hariIni' => $hariIni,
            'mingguIni' => $mingguIni,
            'rataKeyakinan' => round($rataKeyakinan, 2),
            'perMode' => [
                'dasar' => (int) ($perMode['dasar'] ?? 0),
                'bisindo' => (int) ($perMode['bisindo'] ?? 0),
            ],
            'terpopuler' => $terpopuler,
        ];
    }
}

<?php

namespace App\Models;

use Database\Factories\PracticeEventFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class PracticeEvent extends Model
{
    /** @use HasFactory<PracticeEventFactory> */
    use HasFactory;

    /**
     * Default daily detection target for practice habit tracking.
     */
    public const TARGET_HARIAN = 10;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'mode',
        'symbol',
        'confidence',
        'accepted',
        'challenge_target',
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
        $acceptedEvents = (clone $events)->where('accepted', true);

        $total = (clone $events)->count();
        $hariIni = (clone $events)->whereDate('occurred_at', today())->count();
        $diterimaHariIni = (clone $acceptedEvents)->whereDate('occurred_at', today())->count();
        $mingguIni = (clone $events)
            ->whereBetween('occurred_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->count();
        $rataKeyakinanMentah = (clone $acceptedEvents)->whereNotNull('confidence')->avg('confidence');
        $adaKeyakinan = $rataKeyakinanMentah !== null;
        $rataKeyakinan = $adaKeyakinan ? (float) $rataKeyakinanMentah : 0.0;

        $perMode = (clone $acceptedEvents)
            ->select('mode', DB::raw('count(*) as jumlah'))
            ->groupBy('mode')
            ->pluck('jumlah', 'mode')
            ->all();

        $terpopuler = (clone $acceptedEvents)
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

        $tanggalAktif = (clone $acceptedEvents)
            ->pluck('occurred_at')
            ->filter()
            ->map(fn ($waktu): string => $waktu->timezone(config('app.timezone'))->toDateString())
            ->unique()
            ->sortDesc()
            ->values()
            ->all();

        $streakHari = static::hitungStreakHari($tanggalAktif);

        $hurufDikuasai = (clone $acceptedEvents)
            ->where('mode', 'bisindo')
            ->distinct()
            ->pluck('symbol')
            ->map(fn (string $symbol): string => strtoupper(trim((string) preg_replace('/^Huruf\s+/i', '', $symbol))))
            ->filter(fn (string $symbol): bool => preg_match('/^[A-Z]$/', $symbol) === 1)
            ->unique()
            ->sort()
            ->values()
            ->all();

        $gesturDikuasai = (clone $acceptedEvents)
            ->where('mode', 'dasar')
            ->distinct()
            ->pluck('symbol')
            ->map(fn (string $symbol): string => trim($symbol))
            ->filter()
            ->unique()
            ->sort()
            ->values()
            ->all();

        $tantanganPerHuruf = (clone $acceptedEvents)
            ->where('mode', 'bisindo')
            ->whereNotNull('challenge_target')
            ->select('challenge_target', 'symbol')
            ->selectRaw('count(*) as jumlah')
            ->groupBy('challenge_target', 'symbol')
            ->get()
            ->groupBy('challenge_target')
            ->map(fn (Collection $hasil, string $huruf): array => [
                'percobaan' => (int) $hasil->sum('jumlah'),
                'benar' => (int) $hasil->where('symbol', "Huruf {$huruf}")->sum('jumlah'),
            ])
            ->all();

        return [
            'total' => $total,
            'hariIni' => $hariIni,
            'diterimaHariIni' => $diterimaHariIni,
            'mingguIni' => $mingguIni,
            'rataKeyakinan' => round($rataKeyakinan, 2),
            'adaKeyakinan' => $adaKeyakinan,
            'streakHari' => $streakHari,
            'targetHarian' => static::TARGET_HARIAN,
            'hurufDikuasai' => $hurufDikuasai,
            'gesturDikuasai' => $gesturDikuasai,
            'tantanganPerHuruf' => $tantanganPerHuruf,
            'perMode' => [
                'dasar' => (int) ($perMode['dasar'] ?? 0),
                'bisindo' => (int) ($perMode['bisindo'] ?? 0),
            ],
            'terpopuler' => $terpopuler,
        ];
    }

    /**
     * Count consecutive active days ending today (or yesterday if today has none yet).
     *
     * @param  list<string>  $tanggalAktifDesc  Unique Y-m-d strings sorted descending.
     */
    private static function hitungStreakHari(array $tanggalAktifDesc): int
    {
        if ($tanggalAktifDesc === []) {
            return 0;
        }

        $lookup = array_flip($tanggalAktifDesc);
        $cursor = today();

        if (! isset($lookup[$cursor->toDateString()])) {
            $cursor = $cursor->copy()->subDay();
            if (! isset($lookup[$cursor->toDateString()])) {
                return 0;
            }
        }

        $streak = 0;
        while (isset($lookup[$cursor->toDateString()])) {
            $streak++;
            $cursor = $cursor->copy()->subDay();
        }

        return $streak;
    }
}

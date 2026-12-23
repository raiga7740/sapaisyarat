<?php

namespace Tests\Feature;

use App\Models\PracticeEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PracticeEventTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_store_or_read_practice_statistics(): void
    {
        $this->postJson(route('practice-events.store'), ['events' => []])->assertUnauthorized();
        $this->getJson(route('practice-events.summary'))->assertUnauthorized();
    }

    public function test_user_can_store_a_batch_of_practice_events(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(route('practice-events.store'), [
            'events' => [
                [
                    'mode' => 'bisindo',
                    'symbol' => 'Huruf A',
                    'confidence' => 0.91,
                    'accepted' => true,
                    'clientId' => 'event-1',
                    'occurredAt' => now()->toIso8601String(),
                ],
                [
                    'mode' => 'dasar',
                    'symbol' => 'Halo',
                    'confidence' => 0.82,
                    'accepted' => false,
                    'clientId' => 'event-2',
                ],
            ],
        ]);

        $response->assertCreated()->assertJson(['stored' => 2]);
        $this->assertDatabaseHas('practice_events', [
            'user_id' => $user->id,
            'symbol' => 'Huruf A',
            'accepted' => true,
        ]);
        $this->assertDatabaseCount('practice_events', 2);
    }

    public function test_repeating_the_same_client_id_is_idempotent(): void
    {
        $user = User::factory()->create();
        $event = [
            'mode' => 'bisindo',
            'symbol' => 'Huruf A',
            'confidence' => 0.91,
            'clientId' => 'same-event',
        ];

        $this->actingAs($user)->postJson(route('practice-events.store'), ['events' => [$event]])
            ->assertCreated()
            ->assertJson(['stored' => 1]);
        $this->actingAs($user)->postJson(route('practice-events.store'), ['events' => [$event]])
            ->assertCreated()
            ->assertJson(['stored' => 0]);

        $this->assertDatabaseCount('practice_events', 1);
    }

    public function test_practice_batch_rate_limit_allows_challenge_retries_and_is_independent_per_account(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $payload = ['events' => [
            ['mode' => 'bisindo', 'symbol' => 'Huruf A', 'challengeTarget' => 'A', 'clientId' => 'jawaban-1'],
        ]];

        $this->actingAs($user)->postJson(route('practice-events.store'), $payload)->assertCreated()->assertJsonPath('stored', 1);
        for ($attempt = 1; $attempt < 120; $attempt++) {
            $this->postJson(route('practice-events.store'), $payload)->assertCreated()->assertJsonPath('stored', 0);
        }

        $this->postJson(route('practice-events.store'), $payload)->assertTooManyRequests()
            ->assertHeader('Retry-After', '60')
            ->assertJsonPath('message', 'Terlalu banyak pengiriman hasil latihan. Coba lagi dalam 60 detik.');
        $this->getJson(route('practice-events.summary'))->assertOk()->assertJsonPath('total', 1);
        $this->assertSame(1, $user->practiceEvents()->count());

        $this->actingAs($otherUser)->postJson(route('practice-events.store'), $payload)
            ->assertCreated()->assertJsonPath('stored', 1);
        $this->assertSame(1, $otherUser->practiceEvents()->count());

        $this->travel(61)->seconds();
        $this->actingAs($user)->postJson(route('practice-events.store'), $payload)->assertCreated()->assertJsonPath('stored', 0);
        $this->assertDatabaseCount('practice_events', 2);
    }

    public function test_practice_batch_size_rejects_large_declared_and_actual_request_bodies(): void
    {
        $this->actingAs(User::factory()->create());
        $json = json_encode(['events' => [['mode' => 'dasar', 'symbol' => 'Halo']]], JSON_THROW_ON_ERROR);
        $headers = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];

        $this->call('POST', route('practice-events.store'), [], [], [], $headers, str_pad($json, 128 * 1024 + 1, ' '))
            ->assertStatus(413)->assertJsonPath('message', 'Ukuran data melebihi batas 128 KiB.');
        $this->call('POST', route('practice-events.store'), [], [], [], $headers + ['CONTENT_LENGTH' => 128 * 1024 + 1], $json)
            ->assertStatus(413);
        $this->assertDatabaseCount('practice_events', 0);

        $this->call('POST', route('practice-events.store'), [], [], [], $headers, str_pad($json, 128 * 1024, ' '))
            ->assertCreated()->assertJsonPath('stored', 1);
        $this->assertDatabaseCount('practice_events', 1);
    }

    public function test_practice_batch_accepts_200_events_and_returns_422_for_201(): void
    {
        $this->actingAs(User::factory()->create());
        $event = ['mode' => 'dasar', 'symbol' => 'Halo'];

        $this->postJson(route('practice-events.store'), ['events' => array_fill(0, 201, $event)])
            ->assertUnprocessable()->assertJsonPath('errors.events.0', 'Maksimal 200 peristiwa per permintaan.');
        $this->assertDatabaseCount('practice_events', 0);

        $this->postJson(route('practice-events.store'), ['events' => array_fill(0, 200, $event)])
            ->assertCreated()->assertJsonPath('stored', 200);
        $this->assertDatabaseCount('practice_events', 200);
    }

    public function test_statistics_count_early_morning_jakarta_events_as_today(): void
    {
        $user = User::factory()->create();

        // 02:00 WIB hari ini = 19:00 UTC hari sebelumnya — bentuk persis yang
        // dikirim klien JS lewat new Date().toISOString().
        $subuhWibIso = now('Asia/Jakarta')->startOfDay()->addHours(2)->timezone('UTC')->toIso8601String();

        $this->actingAs($user)->postJson(route('practice-events.store'), [
            'events' => [
                [
                    'mode' => 'bisindo',
                    'symbol' => 'Huruf A',
                    'clientId' => 'subuh-1',
                    'occurredAt' => $subuhWibIso,
                ],
            ],
        ])->assertCreated();

        $ringkasan = $this->actingAs($user)->getJson(route('practice-events.summary'))->assertOk()->json();

        $this->assertSame(1, $ringkasan['hariIni'], 'deteksi jam 02:00 WIB harus dihitung hari ini');
    }

    public function test_dashboard_hari_ini_counts_early_morning_jakarta_events(): void
    {
        $user = User::factory()->create();

        $subuhWibIso = now('Asia/Jakarta')->startOfDay()->addHours(2)->timezone('UTC')->toIso8601String();

        $this->actingAs($user)->postJson(route('practice-events.store'), [
            'events' => [
                [
                    'mode' => 'dasar',
                    'symbol' => 'Halo',
                    'clientId' => 'subuh-dashboard',
                    'occurredAt' => $subuhWibIso,
                ],
            ],
        ])->assertCreated();

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $statistik = $response->viewData('statistik');
        $this->assertSame(1, $statistik['hariIni'], 'kartu Hari Ini di dashboard harus menghitung deteksi 02:00 WIB');
    }

    public function test_concurrent_duplicate_client_id_does_not_error(): void
    {
        $user = User::factory()->create();

        // Simulasi race: row dengan client_id yang sama muncul di antara cek
        // exists() di controller dan create() — seperti dua batch konkuren.
        PracticeEvent::creating(function (PracticeEvent $event): void {
            if ($event->client_id === 'race-1') {
                DB::table('practice_events')->insert([
                    'user_id' => $event->user_id,
                    'mode' => $event->mode,
                    'symbol' => $event->symbol,
                    'client_id' => $event->client_id,
                    'accepted' => true,
                    'occurred_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        $response = $this->actingAs($user)->postJson(route('practice-events.store'), [
            'events' => [
                [
                    'mode' => 'bisindo',
                    'symbol' => 'Huruf A',
                    'clientId' => 'race-1',
                ],
            ],
        ]);

        $response->assertCreated()->assertJson(['stored' => 0]);
        $this->assertDatabaseCount('practice_events', 1);
    }

    public function test_practice_payload_validation_rejects_invalid_values(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(route('practice-events.store'), [
            'events' => [[
                'mode' => 'invalid',
                'symbol' => '',
                'confidence' => 1.5,
            ]],
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors([
                'events.0.mode',
                'events.0.symbol',
                'events.0.confidence',
            ]);
        $this->assertDatabaseCount('practice_events', 0);
    }

    public function test_summary_is_scoped_and_aggregated_for_current_user(): void
    {
        $this->travelTo(Carbon::parse('2026-12-23 12:00:00', config('app.timezone')));

        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf A', 'confidence' => 0.8, 'occurred_at' => now()],
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf A', 'confidence' => 1.0, 'occurred_at' => now()],
            ['user_id' => $user->id, 'mode' => 'dasar', 'symbol' => 'Halo', 'confidence' => 0.6, 'occurred_at' => now()->subDays(2)],
        ]);
        PracticeEvent::factory()->create(['symbol' => 'Rahasia Orang Lain']);

        $response = $this->actingAs($user)->getJson(route('practice-events.summary'));

        $response->assertOk()->assertJson([
            'total' => 3,
            'hariIni' => 2,
            'mingguIni' => 3,
            'rataKeyakinan' => 0.8,
            'perMode' => ['dasar' => 1, 'bisindo' => 2],
            'terpopuler' => [
                ['symbol' => 'Huruf A', 'mode' => 'bisindo', 'jumlah' => 2],
            ],
        ])->assertJsonMissing(['symbol' => 'Rahasia Orang Lain']);
    }

    public function test_summary_separates_raw_detection_counts_from_accepted_practice_metrics(): void
    {
        $this->travelTo(Carbon::parse('2026-12-23 12:00:00', config('app.timezone')));

        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            [
                'user_id' => $user->id,
                'mode' => 'bisindo',
                'symbol' => 'Huruf A',
                'confidence' => 0.8,
                'accepted' => true,
                'occurred_at' => now(),
            ],
            [
                'user_id' => $user->id,
                'mode' => 'bisindo',
                'symbol' => 'Huruf B',
                'confidence' => 1.0,
                'accepted' => false,
                'occurred_at' => now(),
            ],
            [
                'user_id' => $user->id,
                'mode' => 'dasar',
                'symbol' => 'Halo',
                'confidence' => 0.6,
                'accepted' => false,
                'occurred_at' => now()->subDay(),
            ],
        ]);

        $response = $this->actingAs($user)->getJson(route('practice-events.summary'));

        $response->assertOk()->assertJson([
            'total' => 3,
            'hariIni' => 2,
            'diterimaHariIni' => 1,
            'mingguIni' => 3,
            'rataKeyakinan' => 0.8,
            'adaKeyakinan' => true,
            'streakHari' => 1,
            'hurufDikuasai' => ['A'],
            'gesturDikuasai' => [],
            'perMode' => ['dasar' => 0, 'bisindo' => 1],
            'terpopuler' => [
                ['symbol' => 'Huruf A', 'mode' => 'bisindo', 'jumlah' => 1],
            ],
        ]);
    }

    public function test_summary_ignores_confidence_and_activity_when_only_events_are_rejected(): void
    {
        $user = User::factory()->create();
        PracticeEvent::factory()->create([
            'user_id' => $user->id,
            'mode' => 'bisindo',
            'symbol' => 'Huruf A',
            'confidence' => 1.0,
            'accepted' => false,
            'occurred_at' => now(),
        ]);

        $ringkasan = PracticeEvent::statistikUntukUser($user->id);

        $this->assertSame(1, $ringkasan['total']);
        $this->assertSame(1, $ringkasan['hariIni']);
        $this->assertSame(0, $ringkasan['diterimaHariIni']);
        $this->assertSame(1, $ringkasan['mingguIni']);
        $this->assertFalse($ringkasan['adaKeyakinan']);
        $this->assertSame(0.0, $ringkasan['rataKeyakinan']);
        $this->assertSame(0, $ringkasan['streakHari']);
        $this->assertSame([], $ringkasan['hurufDikuasai']);
        $this->assertSame([], $ringkasan['gesturDikuasai']);
        $this->assertSame(['dasar' => 0, 'bisindo' => 0], $ringkasan['perMode']);
        $this->assertSame([], $ringkasan['terpopuler']);
    }

    public function test_summary_week_boundaries_follow_monday_to_sunday_calendar(): void
    {
        $this->travelTo(Carbon::parse('2026-12-21 12:00:00', config('app.timezone')));

        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            [
                'user_id' => $user->id,
                'occurred_at' => Carbon::parse('2026-12-20 23:59:59', config('app.timezone')),
            ],
            [
                'user_id' => $user->id,
                'occurred_at' => Carbon::parse('2026-12-21 00:00:00', config('app.timezone')),
            ],
        ]);

        $ringkasan = PracticeEvent::statistikUntukUser($user->id);

        $this->assertSame(2, $ringkasan['total']);
        $this->assertSame(1, $ringkasan['hariIni']);
        $this->assertSame(1, $ringkasan['mingguIni']);
    }

    public function test_challenge_summary_counts_recognized_attempts_once_per_target_and_user(): void
    {
        $user = User::factory()->create();
        $base = ['mode' => 'bisindo', 'symbol' => 'Huruf A'];
        $jawabanBenar = [...$base, 'challengeTarget' => 'A', 'clientId' => 'a-benar'];

        $this->actingAs($user)->postJson(route('practice-events.store'), ['events' => [
            $jawabanBenar,
            $jawabanBenar,
            [...$base, 'challengeTarget' => 'B', 'clientId' => 'b-salah'],
            [...$base, 'challengeTarget' => 'B', 'clientId' => 'b-ditolak', 'accepted' => false],
            [...$base, 'symbol' => 'Huruf C'],
        ]])->assertCreated()->assertJsonPath('stored', 4);

        PracticeEvent::factory()->create(['mode' => 'bisindo', 'symbol' => 'Huruf B', 'challenge_target' => 'B']);

        $this->getJson(route('practice-events.summary'))
            ->assertOk()
            ->assertJsonPath('tantanganPerHuruf.A', ['percobaan' => 1, 'benar' => 1])
            ->assertJsonPath('tantanganPerHuruf.B', ['percobaan' => 1, 'benar' => 0])
            ->assertJsonMissingPath('tantanganPerHuruf.C')
            ->assertJsonPath('total', 4);
    }

    public function test_challenge_attempts_require_an_alphabet_target_recognized_symbol_and_client_id(): void
    {
        $this->actingAs(User::factory()->create())->postJson(route('practice-events.store'), ['events' => [
            ['mode' => 'bisindo', 'symbol' => 'Huruf A', 'challengeTarget' => 'Z'],
            ['mode' => 'dasar', 'symbol' => 'Halo', 'challengeTarget' => 'A', 'clientId' => 'mode-dasar'],
            ['mode' => 'bisindo', 'symbol' => 'Tidak dikenali', 'challengeTarget' => 'A', 'clientId' => 'tanpa-huruf'],
        ]])->assertUnprocessable()->assertJsonValidationErrors([
            'events.0.challengeTarget',
            'events.0.clientId',
            'events.1.challengeTarget',
            'events.2.symbol',
        ]);
        $this->assertDatabaseCount('practice_events', 0);
    }

    public function test_dashboard_shows_practice_statistics_for_current_user_only(): void
    {
        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf A', 'confidence' => 0.9],
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf B', 'confidence' => 0.8],
        ]);
        PracticeEvent::factory()->create(['symbol' => 'Bukan Milik User']);

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $response->assertOk()
            ->assertSee('Statistik Latihan')
            ->assertSee('Total Deteksi')
            ->assertSee('2')
            ->assertSee('Huruf A')
            ->assertDontSee('Bukan Milik User');
    }
}

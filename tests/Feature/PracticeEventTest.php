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

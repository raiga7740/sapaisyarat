<?php

namespace Tests\Feature;

use App\Models\PracticeEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_when_visiting_dashboard(): void
    {
        $response = $this->withoutVite()->get(route('dashboard'));

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_view_dashboard_with_sapaisyarat_features(): void
    {
        $user = User::factory()->create([
            'name' => 'Budi Santoso',
        ]);

        $response = $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'));

        $this->assertTrue($response->isOk());

        $statistik = $response->viewData('statistik');
        $this->assertSame(0, $statistik['total']);
        $this->assertSame(0, $statistik['hariIni']);
        $this->assertSame(['dasar' => 0, 'bisindo' => 0], $statistik['perMode']);

        $response->assertSee('Statistik Latihan')
            ->assertViewIs('dashboard')
            ->assertViewHas('totalLetters', 25)
            ->assertViewHas('totalAlphabet', 26)
            ->assertViewHas('bisindoGroups', function (array $groups): bool {
                return array_column($groups, 'count') === [6, 17, 2];
            })
            ->assertSeeInOrder(['Budi Santoso', 'Progres alfabet BISINDO', 'Kamus Referensi BISINDO', 'Statistik Latihan'])
            ->assertSee(route('lab'), false)
            ->assertSee('Latih huruf A')
            ->assertSee('id="dictionaryMotionGuide"', false)
            ->assertSee('href="'.route('lab', ['huruf' => 'A']).'"', false)
            ->assertSee('data-bisindo-practice-url="'.route('lab', ['huruf' => 'L']).'"', false)
            ->assertSee(route('lab.rekaman'), false)
            ->assertSee(route('logout'), false)
            ->assertSee('Kamus Referensi BISINDO');
    }

    public function test_dashboard_mode_card_matches_stat_card_layout(): void
    {
        $user = User::factory()->create();

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $this->assertSame(
            8,
            substr_count($response->getContent(), 'font-headline text-3xl font-bold text-ink'),
            'kartu Mode harus ikut anatomi kartu lain: angka besar text-3xl di bawah label kecil'
        );
    }

    public function test_dashboard_provides_mobile_navigation(): void
    {
        $user = User::factory()->create();

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $response->assertOk()
            ->assertSee('id="menuMobile"', false)
            ->assertSeeInOrder(['menuMobile', route('lab'), false], false)
            ->assertSee('aria-label="Buka menu navigasi"', false);
    }

    public function test_dashboard_totals_are_derived_from_letter_groups(): void
    {
        $user = User::factory()->create();

        $response = $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'));

        $response->assertOk()
            ->assertSee('25 <span class="text-base font-medium text-muted">/ 26</span>', false)
            ->assertSee('25 Huruf Aktif')
            ->assertSee('9 Gestur Dasar');
    }

    public function test_dashboard_renders_zero_percent_confidence_and_mode_labels_in_popular_detections(): void
    {
        $user = User::factory()->create();

        $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertSee('— rata-rata keyakinan');

        PracticeEvent::factory()->createMany([
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Halo', 'confidence' => 0.0],
            ['user_id' => $user->id, 'mode' => 'dasar', 'symbol' => 'Halo', 'confidence' => 0.0],
        ]);

        $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertSee('0% rata-rata keyakinan diterima')
            ->assertSee('(BISINDO)')
            ->assertSee('(Dasar)');
    }

    public function test_dashboard_displays_streak_daily_target_and_mastery_map(): void
    {
        $user = User::factory()->create();

        PracticeEvent::factory()->count(10)->create([
            'user_id' => $user->id,
            'mode' => 'bisindo',
            'symbol' => 'Huruf A',
            'occurred_at' => now(),
        ]);
        PracticeEvent::factory()->create([
            'user_id' => $user->id,
            'mode' => 'bisindo',
            'symbol' => 'C',
            'occurred_at' => now()->subDay(),
        ]);
        PracticeEvent::factory()->create([
            'user_id' => $user->id,
            'mode' => 'dasar',
            'symbol' => 'Halo',
            'occurred_at' => now()->subDays(2),
        ]);

        $statistik = PracticeEvent::statistikUntukUser($user->id);
        $this->assertSame(3, $statistik['streakHari']);
        $this->assertSame(['A', 'C'], $statistik['hurufDikuasai']);
        $this->assertSame(['Halo'], $statistik['gesturDikuasai']);

        $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertSee('3 hari beruntun')
            ->assertSee('Target hari ini tercapai!')
            ->assertSee('2 / 25 Pernah Terdeteksi')
            ->assertSee('1 / 9 pernah terdeteksi')
            ->assertSee('title="Sudah dipraktikkan"', false);
    }

    public function test_dashboard_mastery_excludes_rejected_events_but_detection_totals_include_them(): void
    {
        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            [
                'user_id' => $user->id,
                'mode' => 'bisindo',
                'symbol' => 'Huruf A',
                'accepted' => true,
            ],
            [
                'user_id' => $user->id,
                'mode' => 'bisindo',
                'symbol' => 'Huruf B',
                'accepted' => false,
            ],
        ]);

        $statistik = PracticeEvent::statistikUntukUser($user->id);

        $this->assertSame(2, $statistik['total']);
        $this->assertSame(2, $statistik['hariIni']);
        $this->assertSame(1, $statistik['diterimaHariIni']);
        $this->assertSame(1, $statistik['streakHari']);
        $this->assertSame(['A'], $statistik['hurufDikuasai']);

        $this->withoutVite()
            ->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertSee('Deteksi Diterima')
            ->assertSee('1 / 25 Pernah Terdeteksi');
    }

    public function test_dashboard_shows_challenge_progress_and_recommends_an_unsolved_letter(): void
    {
        $user = User::factory()->create();
        PracticeEvent::factory()->createMany([
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf A', 'challenge_target' => 'A'],
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf A', 'challenge_target' => 'B'],
            ['user_id' => $user->id, 'mode' => 'bisindo', 'symbol' => 'Huruf C'],
        ]);

        $this->withoutVite()->actingAs($user)->get(route('dashboard'))
            ->assertOk()
            ->assertViewHas('saranHuruf', 'B')
            ->assertSee('aria-valuenow="1"', false)
            ->assertSee('1 benar dari 1 percobaan tantangan')
            ->assertSee('2 huruf dan 0 gestur dasar pernah terdeteksi.')
            ->assertSee('Latih huruf B');
    }

    public function test_dashboard_bisindo_preview_uses_existing_images_for_every_active_letter(): void
    {
        $user = User::factory()->create();
        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $response->assertOk();
        $content = $response->getContent();

        foreach (range('A', 'Y') as $letter) {
            $image = asset('images/bisindo/'.strtolower($letter).'.png');
            $this->assertStringContainsString('data-bisindo-letter="'.$letter.'"', $content);
            $this->assertStringContainsString('data-bisindo-image="'.$image.'"', $content);
            $this->assertFileExists(public_path('images/bisindo/'.strtolower($letter).'.png'));
        }

        $this->assertStringContainsString('id="bisindoPreviewImage"', $content);
        $this->assertStringContainsString('src="'.asset('images/bisindo/a.png').'"', $content);
    }

    public function test_streak_persists_from_yesterday_and_resets_after_gap(): void
    {
        $yesterdayUser = User::factory()->create();
        PracticeEvent::factory()->create([
            'user_id' => $yesterdayUser->id,
            'occurred_at' => now()->subDay(),
        ]);
        PracticeEvent::factory()->create([
            'user_id' => $yesterdayUser->id,
            'occurred_at' => now()->subDays(2),
        ]);

        $this->assertSame(2, PracticeEvent::statistikUntukUser($yesterdayUser->id)['streakHari']);

        $gapUser = User::factory()->create();
        PracticeEvent::factory()->create([
            'user_id' => $gapUser->id,
            'occurred_at' => now()->subDays(3),
        ]);

        $this->assertSame(0, PracticeEvent::statistikUntukUser($gapUser->id)['streakHari']);
    }
}

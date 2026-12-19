<?php

namespace Tests\Feature;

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
            ->assertSee('Budi Santoso')
            ->assertSee(route('lab'), false)
            ->assertSee(route('lab.rekaman'), false)
            ->assertSee(route('logout'), false)
            ->assertSee('Kamus Referensi BISINDO');
    }

    public function test_dashboard_mode_card_matches_stat_card_layout(): void
    {
        $user = User::factory()->create();

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $this->assertSame(
            7,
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
}

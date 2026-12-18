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

        $response->assertOk()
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

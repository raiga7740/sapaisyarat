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
            ->assertSee('Budi Santoso')
            ->assertSee(route('lab'), false)
            ->assertSee(route('lab.rekaman'), false)
            ->assertSee(route('logout'), false)
            ->assertSee('Kamus Referensi BISINDO');
    }
}

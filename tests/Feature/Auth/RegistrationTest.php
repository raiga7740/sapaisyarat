<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->withoutVite()->get(route('register'));

        $response->assertOk()
            ->assertViewIs('auth.register')
            ->assertSee(route('login'), false);
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post(route('register'), [
            'name' => 'Siti Rahma',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'name' => 'Siti Rahma',
            'email' => 'siti@example.com',
        ]);
        $response->assertRedirect(route('dashboard'));
    }

    public function test_users_cannot_register_with_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'siti@example.com',
        ]);

        $response = $this->from(route('register'))->post(route('register'), [
            'name' => 'Siti Lain',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('register'))
            ->assertSessionHasErrors('email');
    }
}

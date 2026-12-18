<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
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

    public function test_registration_email_is_normalized_to_lowercase(): void
    {
        $response = $this->post(route('register'), [
            'name' => '  Siti Rahma  ',
            'email' => '  Siti@Example.COM ',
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

    public function test_duplicate_email_is_rejected_regardless_of_case(): void
    {
        User::factory()->create([
            'email' => 'siti@example.com',
        ]);

        $response = $this->from(route('register'))->post(route('register'), [
            'name' => 'Siti Lain',
            'email' => 'SITI@Example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('register'))
            ->assertSessionHasErrors('email');

        $this->assertSame('Email ini sudah terdaftar.', session('errors')->first('email'));
    }

    public function test_registration_validation_messages_are_in_indonesian(): void
    {
        $response = $this->from(route('register'))->post(route('register'), [
            'name' => '',
            'email' => 'bukan-email',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ]);

        $response->assertSessionHasErrors(['name', 'email', 'password']);

        $this->assertSame('Nama lengkap wajib diisi.', session('errors')->first('name'));
        $this->assertSame('Format email tidak valid.', session('errors')->first('email'));
        $this->assertSame('Konfirmasi kata sandi tidak cocok.', session('errors')->first('password'));
    }

    public function test_short_password_error_message_is_in_indonesian(): void
    {
        $response = $this->from(route('register'))->post(route('register'), [
            'name' => 'Siti Rahma',
            'email' => 'siti@example.com',
            'password' => 'pendek',
            'password_confirmation' => 'pendek',
        ]);

        $response->assertSessionHasErrors('password');

        $this->assertSame(
            'Kata sandi harus terdiri dari minimal 8 karakter.',
            session('errors')->first('password'),
        );
    }

    public function test_password_longer_than_bcrypt_limit_is_rejected(): void
    {
        $tooLong = str_repeat('a', 73);

        $response = $this->from(route('register'))->post(route('register'), [
            'name' => 'Siti Rahma',
            'email' => 'siti@example.com',
            'password' => $tooLong,
            'password_confirmation' => $tooLong,
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('register'))
            ->assertSessionHasErrors('password');
    }

    public function test_registration_is_throttled_after_five_attempts(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post(route('register'), [
                'name' => 'Pengguna '.$i,
                'email' => 'pengguna'.$i.'@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ])->assertRedirect(route('dashboard'));

            Auth::logout();
        }

        $this->post(route('register'), [
            'name' => 'Pengguna Terakhir',
            'email' => 'terakhir@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(429);
    }
}

<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_from_profile(): void
    {
        $this->get(route('profile'))->assertRedirect(route('login'));
    }

    public function test_profile_page_renders_for_authenticated_user(): void
    {
        $user = User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
        ]);

        $response = $this->withoutVite()
            ->actingAs($user)
            ->get(route('profile'));

        $response->assertOk()
            ->assertViewIs('profile')
            ->assertSee('Budi Santoso')
            ->assertSee('budi@example.com')
            ->assertSee('Preferensi Lab Kamera')
            ->assertSee('id="mode"', false)
            ->assertSee('id="tampilkanNomor"', false)
            ->assertSee('peer sr-only', false);
    }

    public function test_user_can_update_name_and_email(): void
    {
        $user = User::factory()->create([
            'name' => 'Budi Lama',
            'email' => 'budi@example.com',
        ]);

        $response = $this->actingAs($user)->put(route('profile.update'), [
            'name' => '  Budi Baru  ',
            'email' => '  Budi.Baru@Example.COM  ',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHas('status', 'Profil berhasil diperbarui.');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Budi Baru',
            'email' => 'budi.baru@example.com',
        ]);
    }

    public function test_user_cannot_take_another_users_email(): void
    {
        User::factory()->create(['email' => 'dipakai@example.com']);
        $user = User::factory()->create(['email' => 'budi@example.com']);

        $response = $this->from(route('profile'))->actingAs($user)->put(route('profile.update'), [
            'name' => 'Budi',
            'email' => 'DIPAKAI@Example.com',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHasErrors('email');

        $this->assertSame('Email ini sudah terdaftar.', session('errors')->first('email'));
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => 'budi@example.com',
        ]);
    }

    public function test_user_can_keep_their_own_email_when_saving_profile(): void
    {
        $user = User::factory()->create([
            'name' => 'Budi',
            'email' => 'budi@example.com',
        ]);

        $response = $this->actingAs($user)->put(route('profile.update'), [
            'name' => 'Budi Santoso',
            'email' => 'Budi@example.com',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
        ]);
    }

    public function test_user_can_update_password_with_correct_current_password(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->put(route('profile.password'), [
            'current_password' => 'password',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHas('status', 'Kata sandi berhasil diperbarui.');

        $this->assertTrue(password_verify('password123', $user->fresh()->password));
    }

    public function test_user_cannot_update_password_with_wrong_current_password(): void
    {
        $user = User::factory()->create();

        $response = $this->from(route('profile'))->actingAs($user)->put(route('profile.password'), [
            'current_password' => 'salah',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHasErrors('current_password');

        $this->assertTrue(password_verify('password', $user->fresh()->password));
    }

    public function test_password_update_requires_confirmation_and_min_length(): void
    {
        $user = User::factory()->create();

        $response = $this->from(route('profile'))->actingAs($user)->put(route('profile.password'), [
            'current_password' => 'password',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHasErrors('password');

        $this->assertTrue(password_verify('password', $user->fresh()->password));
    }

    public function test_user_can_save_lab_preferences(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->put(route('preferences.update'), [
            'mode' => 'bisindo',
            'tampilkanNomor' => '0',
            'kecepatanSuara' => 1.5,
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHas('status', 'Preferensi Lab berhasil disimpan.');

        $this->assertSame([
            'mode' => 'bisindo',
            'tampilkanNomor' => false,
            'kecepatanSuara' => 1.5,
        ], $user->fresh()->preferences);
    }

    public function test_preferences_validation_rejects_invalid_values(): void
    {
        $user = User::factory()->create();

        $response = $this->from(route('profile'))->actingAs($user)->put(route('preferences.update'), [
            'mode' => 'bebas',
            'tampilkanNomor' => '1',
            'kecepatanSuara' => 5,
        ]);

        $response->assertRedirect(route('profile'))
            ->assertSessionHasErrors(['mode', 'kecepatanSuara']);

        $this->assertNull($user->fresh()->preferences);
    }

    public function test_user_can_fetch_preferences_as_json(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->putJson(route('preferences.update'), [
                'mode' => 'bisindo',
                'tampilkanNomor' => true,
                'kecepatanSuara' => 1.25,
            ])
            ->assertOk()
            ->assertJson([
                'mode' => 'bisindo',
                'tampilkanNomor' => true,
                'kecepatanSuara' => 1.25,
            ]);

        $this->actingAs($user)
            ->getJson(route('preferences.show'))
            ->assertOk()
            ->assertJson([
                'mode' => 'bisindo',
                'tampilkanNomor' => true,
                'kecepatanSuara' => 1.25,
            ]);
    }

    public function test_lab_page_embeds_user_preferences_meta_tag(): void
    {
        $user = User::factory()->create();
        $user->update(['preferences' => [
            'mode' => 'bisindo',
            'tampilkanNomor' => false,
            'kecepatanSuara' => 1.5,
        ]]);

        $response = $this->withoutVite()->actingAs($user)->get(route('lab'));

        $response->assertOk()
            ->assertSee('name="user-preferences"', false)
            ->assertSee('&quot;mode&quot;:&quot;bisindo&quot;', false);
    }
}

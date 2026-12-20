<?php

namespace Tests\Feature;

use App\Models\Recording;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RecordingTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_store_recordings(): void
    {
        $this->postJson(route('recordings.store'), [
            'label' => 'Huruf A',
            'data' => [],
        ])->assertUnauthorized();
    }

    public function test_user_can_store_a_recording(): void
    {
        $user = User::factory()->create();
        $payload = $this->rekamanPayload('Huruf P', 10, true);

        $response = $this->actingAs($user)->postJson(route('recordings.store'), $payload);

        $response->assertCreated()
            ->assertJson([
                'label' => 'Huruf P',
                'frame_count' => 10,
            ]);

        $this->assertDatabaseHas('recordings', [
            'user_id' => $user->id,
            'label' => 'Huruf P',
            'frame_count' => 10,
        ]);

        $recording = Recording::first();
        $this->assertCount(10, $recording->data['frames']);
        $this->assertSame(10, $recording->two_hand_frames);
    }

    public function test_store_rejects_invalid_recording_payload(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(route('recordings.store'), [
            'label' => '',
            'data' => [
                'versi' => 2,
                'label' => '',
                'frames' => [],
            ],
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['label', 'data.versi', 'data.frames']);

        $this->assertDatabaseCount('recordings', 0);
    }

    public function test_store_rejects_frames_with_wrong_landmark_count(): void
    {
        $user = User::factory()->create();
        $payload = $this->rekamanPayload('Huruf P', 10);
        $payload['data']['frames'][0]['lm'] = [[0.5, 0.5, 0.0]];

        $response = $this->actingAs($user)->postJson(route('recordings.store'), $payload);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['data.frames.0.lm']);

        $this->assertDatabaseCount('recordings', 0);
    }

    public function test_store_rejects_invalid_second_hand_landmarks(): void
    {
        $user = User::factory()->create();
        $payload = $this->rekamanPayload('Huruf P', 8, true);
        $payload['data']['frames'][0]['tangan2'][0] = [0.4, 0.4];

        $response = $this->actingAs($user)->postJson(route('recordings.store'), $payload);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['data.frames.0.tangan2.0']);

        $this->assertDatabaseCount('recordings', 0);
    }

    public function test_user_can_list_only_their_own_recordings(): void
    {
        $user = User::factory()->create();
        Recording::factory()->count(2)->create(['user_id' => $user->id]);
        Recording::factory()->create();

        $response = $this->actingAs($user)->getJson(route('recordings.index'));

        $response->assertOk()->assertJsonCount(2);
    }

    public function test_user_can_download_their_own_recording(): void
    {
        $user = User::factory()->create();
        $recording = Recording::factory()->create([
            'user_id' => $user->id,
            'label' => 'Huruf P',
        ]);

        $response = $this->actingAs($user)->get(route('recordings.download', $recording));

        $response->assertOk()
            ->assertDownload('rekaman-huruf-p-'.$recording->id.'.json');

        $isi = $response->streamedContent();
        $json = json_decode($isi, true);
        $this->assertSame('Huruf P', $json['label']);
        $this->assertCount(8, $json['frames']);
    }

    public function test_user_cannot_download_or_delete_another_users_recording(): void
    {
        $pemilik = User::factory()->create();
        $lain = User::factory()->create();
        $recording = Recording::factory()->create(['user_id' => $pemilik->id]);

        $this->actingAs($lain)->get(route('recordings.download', $recording))->assertForbidden();
        $this->actingAs($lain)->delete(route('recordings.destroy', $recording))->assertForbidden();

        $this->assertDatabaseHas('recordings', ['id' => $recording->id]);
    }

    public function test_user_can_delete_their_own_recording(): void
    {
        $user = User::factory()->create();
        $recording = Recording::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->delete(route('recordings.destroy', $recording));

        $response->assertRedirect(route('dashboard'))
            ->assertSessionHas('status');
        $this->assertDatabaseMissing('recordings', ['id' => $recording->id]);
    }

    public function test_dashboard_lists_user_recordings(): void
    {
        $user = User::factory()->create();
        Recording::factory()->create([
            'user_id' => $user->id,
            'label' => 'Huruf L',
            'frame_count' => 12,
        ]);
        Recording::factory()->create(['label' => 'Milik Orang Lain']);

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $response->assertOk()
            ->assertSee('Riwayat Rekaman Landmark')
            ->assertSee('Huruf L')
            ->assertSee('12')
            ->assertDontSee('Milik Orang Lain');
    }

    public function test_dashboard_shows_empty_state_without_recordings(): void
    {
        $user = User::factory()->create();

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $response->assertOk()->assertSee('Belum ada rekaman tersimpan.');
    }

    public function test_dashboard_limits_recording_history_to_latest_ten(): void
    {
        $user = User::factory()->create();
        Recording::factory()->count(14)->create(['user_id' => $user->id]);

        $response = $this->withoutVite()->actingAs($user)->get(route('dashboard'));

        $terlihat = preg_match_all('/recordings\/\d+\/download/', $response->getContent());
        $this->assertSame(10, $terlihat, 'riwayat rekaman harus dibatasi 10 terbaru');

        $response->assertSee('Menampilkan 10 dari 14 rekaman terbaru');

        $pageTwo = $this->withoutVite()->actingAs($user)->get(route('dashboard', ['page' => 2]));
        $pageTwo->assertOk()
            ->assertSee('Menampilkan 11–14 dari 14 rekaman.');
        $this->assertSame(4, preg_match_all('/recordings\/\d+\/download/', $pageTwo->getContent()));
    }

    public function test_rekaman_page_shows_save_to_account_button_only_for_authenticated_users(): void
    {
        $this->withoutVite()->get(route('lab.rekaman'))
            ->assertOk()
            ->assertDontSee('id="simpanAkunBtn"', false);

        $user = User::factory()->create();
        $this->withoutVite()->actingAs($user)->get(route('lab.rekaman'))
            ->assertOk()
            ->assertSee('id="simpanAkunBtn"', false)
            ->assertSee('name="csrf-token"', false)
            ->assertSee('name="recordings-endpoint"', false);
    }

    /**
     * @return array<string, mixed>
     */
    private function rekamanPayload(string $label, int $frames, bool $duaTangan = false): array
    {
        $daftar = [];
        for ($i = 0; $i < $frames; $i++) {
            $daftar[] = [
                't' => 1000 + $i * 33,
                'tangan' => $duaTangan ? 2 : 1,
                'lm' => array_fill(0, 21, [0.5, 0.5, 0.0]),
                'tangan2' => $duaTangan ? array_fill(0, 21, [0.4, 0.4, 0.0]) : null,
                'sisi' => ['Kanan'],
                'skorTangan' => [0.95],
            ];
        }

        $data = [
            'versi' => 1,
            'label' => $label,
            'sumber' => 'kamera',
            'dibuat' => now()->toIso8601String(),
            'aspekRasio' => 1.3333,
            'catatan' => '',
            'frames' => $daftar,
        ];

        return [
            'label' => $label,
            'source' => 'kamera',
            'data' => $data,
        ];
    }
}

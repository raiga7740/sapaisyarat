<?php

namespace Tests\Feature;

use App\Models\Recording;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use PHPUnit\Framework\Attributes\DataProvider;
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

    public function test_recording_size_limit_counts_actual_body_without_content_length(): void
    {
        $this->actingAs(User::factory()->create());
        $json = json_encode($this->rekamanPayload('Huruf A', 8), JSON_THROW_ON_ERROR);
        $body = str_pad($json, 192 * 1024, ' ');
        $headers = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];

        $this->call('POST', route('recordings.store'), [], [], [], $headers, $body.' ')
            ->assertStatus(413)->assertJsonPath('message', 'Ukuran data melebihi batas 192 KiB.');
        $this->call('POST', '/%72ecordings', [], [], [], $headers, $body.' ')->assertStatus(413);
        $this->assertDatabaseCount('recordings', 0);

        $this->call('POST', route('recordings.store'), [], [], [], $headers, $body)->assertCreated();
        $this->assertDatabaseCount('recordings', 1);
    }

    public function test_recording_save_rate_limit_is_per_account_and_resets(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $payload = $this->rekamanPayload('Huruf A', 8);
        $this->actingAs($user);

        for ($attempt = 0; $attempt < 12; $attempt++) {
            $this->postJson(route('recordings.store'), $payload)->assertCreated();
        }

        $this->postJson(route('recordings.store'), $payload)->assertTooManyRequests()
            ->assertHeader('Retry-After', '60')
            ->assertJsonPath('message', 'Terlalu banyak percobaan menyimpan rekaman. Coba lagi dalam 60 detik.');
        $this->assertSame(12, $user->recordings()->count());

        $this->actingAs($otherUser)->postJson(route('recordings.store'), $payload)->assertCreated();
        $this->assertSame(1, $otherUser->recordings()->count());

        $this->travel(61)->seconds();
        $this->actingAs($user)->postJson(route('recordings.store'), $payload)->assertCreated();
        $this->assertSame(13, $user->recordings()->count());
    }

    public function test_quota_counts_existing_recordings_for_each_account_and_delete_frees_a_slot(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        Recording::factory()->count(49)->for($user)->create();
        Recording::factory()->for($otherUser)->create();
        $payload = $this->rekamanPayload('Huruf A', 8);

        $recordingId = $this->actingAs($user)->postJson(route('recordings.store'), $payload)->assertCreated()->json('id');
        $this->postJson(route('recordings.store'), $payload)->assertConflict()
            ->assertJsonPath('message', 'Kuota akun penuh (maksimal 50 rekaman). Hapus satu rekaman di Dashboard untuk menyimpan lagi.');
        $this->assertSame(50, $user->recordings()->count());

        $this->actingAs($otherUser)->postJson(route('recordings.store'), $payload)->assertCreated();
        $this->assertSame(2, $otherUser->recordings()->count());

        $this->actingAs($user)->delete(route('recordings.destroy', $recordingId))->assertRedirect(route('dashboard'));
        $this->postJson(route('recordings.store'), $payload)->assertCreated();
        $this->assertSame(50, $user->recordings()->count());
    }

    public function test_store_accepts_recording_samples_and_maximum_two_hand_capture(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['c', 'o'] as $letter) {
            $data = json_decode(file_get_contents(base_path("tests/fixtures/rekaman/contoh-huruf-{$letter}.json")), true, flags: JSON_THROW_ON_ERROR);
            $this->postJson(route('recordings.store'), ['label' => $data['label'], 'data' => $data])->assertCreated();
        }

        $payload = $this->rekamanPayload('Dua tangan', 90, true);
        foreach ($payload['data']['frames'] as &$frame) {
            $frame['lm'] = array_fill(0, 21, [-0.12345, 1.23456, -0.23456]);
            $frame['tangan2'] = array_fill(0, 21, [1.12345, -0.23456, -0.34567]);
            $frame['sisi'] = ['Kanan', null];
            $frame['skorTangan'] = [1, 0];
        }
        unset($frame);

        $this->postJson(route('recordings.store'), $payload)->assertCreated()
            ->assertJsonPath('frame_count', 90)->assertJsonPath('two_hand_frames', 90);
        $this->assertDatabaseCount('recordings', 3);
    }

    #[DataProvider('invalidRecordingValues')]
    public function test_store_returns_422_for_malformed_recording_values(string $path, mixed $value, ?string $errorPath = null): void
    {
        $payload = $this->rekamanPayload('Huruf A', 8);
        Arr::set($payload, $path, $value);

        $this->actingAs(User::factory()->create())->postJson(route('recordings.store'), $payload)
            ->assertUnprocessable()->assertJsonValidationErrors([$errorPath ?? $path]);
        $this->assertDatabaseCount('recordings', 0);
    }

    public static function invalidRecordingValues(): array
    {
        $point = [0.5, 0.5, 0];

        return [
            'six frames' => ['data.frames', array_fill(0, 6, ['lm' => array_fill(0, 21, $point)])],
            '91 frames' => ['data.frames', array_fill(0, 91, ['lm' => array_fill(0, 21, $point)])],
            'frame list object with numeric keys' => ['data.frames', (object) array_fill(0, 8, ['lm' => array_fill(0, 21, $point)])],
            'landmark object with numeric keys' => ['data.frames.0.lm', (object) array_fill(0, 21, $point)],
            'point object with numeric keys' => ['data.frames.0.lm.0', (object) $point],
            'non-numeric coordinate' => ['data.frames.0.lm.0.1', true],
            'coordinate as string' => ['data.frames.0.lm.0.1', '0.5'],
            'coordinate outside range' => ['data.frames.0.lm.0.2', -5.01],
            'negative frame time' => ['data.frames.0.t', -1],
            'hand count as string' => ['data.frames.0.tangan', '1'],
            'hand count without second hand' => ['data.frames.0.tangan', 2],
            'three hands' => ['data.frames.0.tangan', 3],
            'unrecognized side' => ['data.frames.0.sisi.0', 'Left'],
            'number as side' => ['data.frames.0.sisi.0', 1],
            'score as string' => ['data.frames.0.skorTangan.0', '0.95'],
            'score outside range' => ['data.frames.0.skorTangan.0', 1.01],
            'too many scores' => ['data.frames.0.skorTangan', [0.95, 0.9, 0.8]],
            'unknown frame property' => ['data.frames.0.extra', 'data', 'data.frames.0'],
            'unknown root property' => ['data.extra', 'data', 'data'],
        ];
    }

    public function test_store_returns_422_for_a_coordinate_that_overflows_to_infinity(): void
    {
        $this->actingAs(User::factory()->create());
        $json = json_encode($this->rekamanPayload('Huruf A', 8), JSON_THROW_ON_ERROR);
        $body = preg_replace('/\[0\.5,/', '[1e309,', $json, 1);
        $headers = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];

        $this->call('POST', route('recordings.store'), [], [], [], $headers, $body)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['data.frames.0.lm.0.0' => 'Koordinat landmark harus berupa angka antara -5 dan 5.']);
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
            ->assertSee('id="simpanRekamanBtn"', false)
            ->assertDontSee('id="simpanAkunBtn"', false);

        $user = User::factory()->create();
        $this->withoutVite()->actingAs($user)->get(route('lab.rekaman'))
            ->assertOk()
            ->assertSee('id="simpanRekamanBtn"', false)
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

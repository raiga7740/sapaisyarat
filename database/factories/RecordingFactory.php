<?php

namespace Database\Factories;

use App\Models\Recording;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Recording>
 */
class RecordingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $frames = [];
        for ($i = 0; $i < 8; $i++) {
            $frames[] = [
                't' => 1000 + $i * 33,
                'tangan' => 1,
                'lm' => array_fill(0, 21, [0.5, 0.5, 0.0]),
                'tangan2' => null,
                'sisi' => ['Kanan'],
                'skorTangan' => [0.95],
            ];
        }

        return [
            'user_id' => User::factory(),
            'label' => 'Huruf A',
            'frame_count' => count($frames),
            'two_hand_frames' => 0,
            'source' => 'kamera',
            'data' => fn (array $attributes): array => [
                'versi' => 1,
                'label' => $attributes['label'],
                'sumber' => 'kamera',
                'dibuat' => now()->toIso8601String(),
                'aspekRasio' => 1.3333,
                'catatan' => '',
                'frames' => $frames,
            ],
        ];
    }

    /**
     * Indicate that the recording is a synthetic fixture.
     */
    public function sintetis(): static
    {
        return $this->state(fn (array $attributes): array => [
            'source' => 'sintetis',
        ]);
    }
}

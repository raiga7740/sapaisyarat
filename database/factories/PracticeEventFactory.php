<?php

namespace Database\Factories;

use App\Models\PracticeEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PracticeEvent>
 */
class PracticeEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'mode' => 'bisindo',
            'symbol' => 'Huruf '.fake()->randomElement(range('A', 'Y')),
            'confidence' => fake()->randomFloat(2, 0.35, 0.99),
            'accepted' => true,
            'client_id' => fake()->uuid(),
            'occurred_at' => now(),
        ];
    }
}

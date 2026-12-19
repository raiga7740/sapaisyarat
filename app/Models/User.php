<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'preferences'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'preferences' => 'array',
        ];
    }

    /**
     * Get the recordings belonging to the user.
     *
     * @return HasMany<Recording, $this>
     */
    public function recordings(): HasMany
    {
        return $this->hasMany(Recording::class);
    }

    /**
     * Get the practice events belonging to the user.
     *
     * @return HasMany<PracticeEvent, $this>
     */
    public function practiceEvents(): HasMany
    {
        return $this->hasMany(PracticeEvent::class);
    }

    /**
     * Default Lab preferences used when a user has not saved any yet.
     *
     * @return array{mode: string, tampilkanNomor: bool, kecepatanSuara: float}
     */
    public function defaultPreferences(): array
    {
        return [
            'mode' => 'dasar',
            'tampilkanNomor' => true,
            'kecepatanSuara' => 1.0,
        ];
    }

    /**
     * Merged Lab preferences with safe defaults and bounds.
     *
     * @return array{mode: string, tampilkanNomor: bool, kecepatanSuara: float}
     */
    public function labPreferences(): array
    {
        $saved = is_array($this->preferences) ? $this->preferences : [];
        $defaults = $this->defaultPreferences();

        return [
            'mode' => in_array($saved['mode'] ?? null, ['dasar', 'bisindo'], true) ? $saved['mode'] : $defaults['mode'],
            'tampilkanNomor' => (bool) ($saved['tampilkanNomor'] ?? $defaults['tampilkanNomor']),
            'kecepatanSuara' => min(2.0, max(0.5, (float) ($saved['kecepatanSuara'] ?? $defaults['kecepatanSuara']))),
        ];
    }
}

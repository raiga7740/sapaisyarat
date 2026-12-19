<?php

namespace App\Models;

use Database\Factories\RecordingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Recording extends Model
{
    /** @use HasFactory<RecordingFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'label',
        'frame_count',
        'two_hand_frames',
        'source',
        'data',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'data' => 'array',
            'frame_count' => 'integer',
            'two_hand_frames' => 'integer',
        ];
    }

    /**
     * Suggested download filename for this recording.
     */
    public function filename(): string
    {
        $aman = preg_replace('/[^a-zA-Z0-9_-]+/', '-', strtolower($this->label)) ?? 'rekaman';

        return 'rekaman-'.$aman.'-'.$this->id.'.json';
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

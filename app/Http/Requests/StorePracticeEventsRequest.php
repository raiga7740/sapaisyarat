<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Fluent;
use Illuminate\Validation\Validator;

class StorePracticeEventsRequest extends FormRequest
{
    private const MAX_EVENTS = 200;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $rules = ['events' => ['required', 'bail', 'array', 'list', 'max:'.self::MAX_EVENTS]];

        if (! $this->hasValidBatchShape()) {
            return $rules;
        }

        return $rules + [
            'events.*.mode' => ['required', 'string', 'in:dasar,bisindo'],
            'events.*.symbol' => ['required', 'string', 'max:60'],
            'events.*.confidence' => ['nullable', 'numeric', 'between:0,1'],
            'events.*.accepted' => ['nullable', 'boolean'],
            'events.*.challengeTarget' => ['nullable', 'prohibited_unless:events.*.mode,bisindo', 'string', 'regex:/\A[A-Y]\z/'],
            'events.*.clientId' => ['required_with:events.*.challengeTarget', 'nullable', 'string', 'max:64'],
            'events.*.occurredAt' => ['nullable', 'bail', 'string', 'max:40', 'date'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        if (! $this->hasValidBatchShape()) {
            return;
        }

        $validator->sometimes(
            'events.*.symbol',
            ['regex:/\AHuruf [A-Y]\z/'],
            fn (Fluent $input, mixed $event): bool => $event instanceof Fluent && $event->challengeTarget !== null,
        );
    }

    private function hasValidBatchShape(): bool
    {
        $events = $this->input('events');

        return is_array($events) && array_is_list($events) && count($events) <= self::MAX_EVENTS;
    }

    /**
     * Get custom error messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'events.required' => 'Daftar peristiwa latihan wajib dikirim.',
            'events.array' => 'Peristiwa latihan harus dikirim sebagai array berurutan.',
            'events.list' => 'Peristiwa latihan harus dikirim sebagai array berurutan.',
            'events.max' => 'Maksimal 200 peristiwa per permintaan.',
            'events.*.mode.in' => 'Mode latihan tidak valid.',
            'events.*.symbol.required' => 'Simbol latihan wajib diisi.',
            'events.*.symbol.regex' => 'Jawaban tantangan harus berupa huruf A–Y.',
            'events.*.challengeTarget.regex' => 'Target tantangan harus berupa huruf A–Y.',
            'events.*.challengeTarget.prohibited_unless' => 'Target tantangan hanya tersedia pada mode BISINDO.',
            'events.*.confidence.between' => 'Skor keyakinan harus antara 0 dan 1.',
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StorePracticeEventsRequest extends FormRequest
{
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
        return [
            'events' => ['required', 'array', 'min:1', 'max:200'],
            'events.*.mode' => ['required', 'string', 'in:dasar,bisindo'],
            'events.*.symbol' => ['required', 'string', 'max:60'],
            'events.*.confidence' => ['nullable', 'numeric', 'between:0,1'],
            'events.*.accepted' => ['nullable', 'boolean'],
            'events.*.clientId' => ['nullable', 'string', 'max:64'],
            'events.*.occurredAt' => ['nullable', 'date'],
        ];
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
            'events.max' => 'Maksimal 200 peristiwa per permintaan.',
            'events.*.mode.in' => 'Mode latihan tidak valid.',
            'events.*.symbol.required' => 'Simbol latihan wajib diisi.',
            'events.*.confidence.between' => 'Skor keyakinan harus antara 0 dan 1.',
        ];
    }
}

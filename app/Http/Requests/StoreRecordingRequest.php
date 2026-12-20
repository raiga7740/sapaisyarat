<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreRecordingRequest extends FormRequest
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
            'label' => ['required', 'string', 'max:120'],
            'source' => ['nullable', 'string', 'max:30'],
            'data' => ['required', 'array'],
            'data.versi' => ['required', 'integer', 'in:1'],
            'data.label' => ['required', 'string', 'max:120'],
            'data.aspekRasio' => ['nullable', 'numeric', 'between:0.1,10'],
            'data.catatan' => ['nullable', 'string', 'max:500'],
            'data.frames' => ['required', 'array', 'min:8', 'max:90'],
            'data.frames.*.t' => ['nullable', 'numeric'],
            'data.frames.*.tangan' => ['nullable', 'integer', 'in:1,2'],
            'data.frames.*.lm' => ['required', 'array', 'size:21'],
            'data.frames.*.lm.*' => ['array', 'size:3'],
            'data.frames.*.lm.*.*' => ['numeric'],
            'data.frames.*.tangan2' => ['nullable', 'array', 'size:21'],
            'data.frames.*.tangan2.*' => ['array', 'size:3'],
            'data.frames.*.tangan2.*.*' => ['numeric'],
            'data.frames.*.sisi' => ['nullable', 'array', 'max:2'],
            'data.frames.*.skorTangan' => ['nullable', 'array', 'max:2'],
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
            'label.required' => 'Label rekaman wajib diisi.',
            'data.required' => 'Data rekaman wajib dikirim.',
            'data.versi.in' => 'Versi skema rekaman tidak didukung.',
            'data.frames.required' => 'Frame rekaman wajib ada.',
            'data.frames.min' => 'Rekaman minimal 8 frame.',
            'data.frames.max' => 'Rekaman maksimal 90 frame.',
            'data.frames.*.lm.size' => 'Setiap frame harus berisi 21 titik landmark.',
            'data.frames.*.lm.*.size' => 'Setiap titik landmark harus berisi x, y, dan z.',
        ];
    }
}

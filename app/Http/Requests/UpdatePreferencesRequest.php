<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePreferencesRequest extends FormRequest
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
            'mode' => ['required', 'string', 'in:dasar,bisindo'],
            'tampilkanNomor' => ['required', 'boolean'],
            'kecepatanSuara' => ['required', 'numeric', 'min:0.5', 'max:2'],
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
            'mode.required' => 'Mode default wajib dipilih.',
            'mode.in' => 'Mode default tidak valid.',
            'tampilkanNomor.required' => 'Pengaturan nomor titik wajib diisi.',
            'kecepatanSuara.required' => 'Kecepatan suara wajib diisi.',
            'kecepatanSuara.numeric' => 'Kecepatan suara harus berupa angka.',
            'kecepatanSuara.min' => 'Kecepatan suara minimal 0.5.',
            'kecepatanSuara.max' => 'Kecepatan suara maksimal 2.',
        ];
    }
}

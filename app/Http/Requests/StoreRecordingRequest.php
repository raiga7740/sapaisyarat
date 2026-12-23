<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;
use stdClass;

class StoreRecordingRequest extends FormRequest
{
    private const MIN_FRAMES = 8;

    private const MAX_FRAMES = 90;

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
        $rules = [
            'label' => ['required', 'string', 'max:120'],
            'source' => ['nullable', 'string', 'max:30'],
            'data' => ['required', 'array:versi,label,sumber,dibuat,aspekRasio,catatan,frames'],
            'data.versi' => ['required', 'integer:strict', 'in:1'],
            'data.label' => ['required', 'string', 'max:120'],
            'data.sumber' => ['nullable', 'string', 'max:30'],
            'data.dibuat' => ['nullable', 'bail', 'string', 'max:40', 'date'],
            'data.aspekRasio' => ['nullable', 'bail', 'numeric:strict', 'between:0.1,10'],
            'data.catatan' => ['nullable', 'string', 'max:500'],
            'data.frames' => ['required', 'bail', 'array', 'list', 'min:'.self::MIN_FRAMES, 'max:'.self::MAX_FRAMES],
        ];

        $frames = $this->input('data.frames');
        if (! is_array($frames) || count($frames) < self::MIN_FRAMES || count($frames) > self::MAX_FRAMES) {
            return $rules;
        }

        return $rules + [
            'data.frames.*' => ['required', 'array:t,tangan,lm,tangan2,sisi,skorTangan'],
            'data.frames.*.t' => ['nullable', 'bail', 'integer:strict', 'between:0,9007199254740991'],
            'data.frames.*.tangan' => ['nullable', 'bail', 'integer:strict', 'in:1,2'],
            'data.frames.*.lm' => ['required', 'bail', 'array', 'list', 'size:21'],
            'data.frames.*.tangan2' => ['nullable', 'bail', 'array', 'list', 'size:21'],
            'data.frames.*.sisi' => ['nullable', 'bail', 'array', 'list', 'max:2'],
            'data.frames.*.skorTangan' => ['nullable', 'bail', 'array', 'list', 'max:2'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function validationData(): array
    {
        $input = parent::validationData();
        if ($this->isJson() && is_array($input['data'] ?? null)) {
            // PHP's associative JSON decoding can turn objects with numeric keys into lists.
            $json = json_decode($this->getContent());
            $frames = $json->data->frames ?? null;
            if (is_array($frames) && count($frames) <= self::MAX_FRAMES) {
                $frames = array_map(fn (mixed $frame): mixed => $frame instanceof stdClass ? (array) $frame : $frame, $frames);
            }
            $input['data']['frames'] = $frames;
        }

        return $input;
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->has('data.frames')) {
                return;
            }

            foreach ($validator->getData()['data']['frames'] as $index => $frame) {
                $path = "data.frames.{$index}";
                if ($validator->errors()->has($path)) {
                    continue;
                }

                foreach (['lm', 'tangan2'] as $hand) {
                    if (! $validator->errors()->has("{$path}.{$hand}")) {
                        $this->validateLandmarks($validator, "{$path}.{$hand}", $frame[$hand] ?? []);
                    }
                }

                if (isset($frame['tangan']) && ! $validator->errors()->hasAny(["{$path}.tangan", "{$path}.tangan2"])
                    && $frame['tangan'] !== (isset($frame['tangan2']) ? 2 : 1)) {
                    $validator->errors()->add("{$path}.tangan", 'Jumlah tangan harus sesuai dengan landmark yang dikirim.');
                }

                if (! $validator->errors()->has("{$path}.sisi")) {
                    foreach ($frame['sisi'] ?? [] as $handIndex => $side) {
                        if (! in_array($side, ['Kanan', 'Kiri', null], true)) {
                            $validator->errors()->add("{$path}.sisi.{$handIndex}", 'Sisi tangan harus Kanan, Kiri, atau null.');
                        }
                    }
                }

                if (! $validator->errors()->has("{$path}.skorTangan")) {
                    foreach ($frame['skorTangan'] ?? [] as $handIndex => $score) {
                        if (! $this->isNumberInRange($score, 0, 1)) {
                            $validator->errors()->add("{$path}.skorTangan.{$handIndex}", 'Skor tangan harus berupa angka antara 0 dan 1.');
                        }
                    }
                }
            }
        }];
    }

    /**
     * @param  array<int, mixed>  $landmarks
     */
    private function validateLandmarks(Validator $validator, string $path, array $landmarks): void
    {
        foreach ($landmarks as $index => $point) {
            if (! is_array($point) || ! array_is_list($point) || count($point) !== 3) {
                $validator->errors()->add("{$path}.{$index}", 'Setiap titik landmark harus berisi x, y, dan z dalam satu array.');

                continue;
            }

            foreach ($point as $axis => $coordinate) {
                if (! $this->isNumberInRange($coordinate, -5, 5)) {
                    $validator->errors()->add("{$path}.{$index}.{$axis}", 'Koordinat landmark harus berupa angka antara -5 dan 5.');
                }
            }
        }
    }

    private function isNumberInRange(mixed $value, float $min, float $max): bool
    {
        return (is_int($value) || is_float($value)) && is_finite($value) && $value >= $min && $value <= $max;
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
            'label.string' => 'Label rekaman harus berupa teks.',
            'label.max' => 'Label rekaman maksimal 120 karakter.',
            'source.*' => 'Sumber rekaman harus berupa teks dengan panjang maksimal 30 karakter.',
            'data.required' => 'Data rekaman wajib dikirim.',
            'data.array' => 'Data rekaman harus mengikuti format versi 1.',
            'data.versi.*' => 'Versi skema rekaman tidak didukung.',
            'data.label.*' => 'Label di dalam data rekaman wajib diisi dan maksimal 120 karakter.',
            'data.sumber.*' => 'Sumber di dalam data rekaman harus berupa teks dengan panjang maksimal 30 karakter.',
            'data.dibuat.*' => 'Tanggal pembuatan rekaman tidak valid.',
            'data.aspekRasio.*' => 'Rasio aspek harus berupa angka antara 0,1 dan 10.',
            'data.catatan.*' => 'Catatan rekaman harus berupa teks dengan panjang maksimal 500 karakter.',
            'data.frames.required' => 'Frame rekaman wajib ada.',
            'data.frames.array' => 'Frame rekaman harus berupa array berurutan.',
            'data.frames.list' => 'Frame rekaman harus berupa array berurutan.',
            'data.frames.min' => 'Rekaman minimal 8 frame.',
            'data.frames.max' => 'Rekaman maksimal 90 frame.',
            'data.frames.*.required' => 'Setiap frame harus berisi data landmark.',
            'data.frames.*.array' => 'Setiap frame harus mengikuti format rekaman versi 1.',
            'data.frames.*.t.*' => 'Waktu frame harus berupa bilangan bulat milidetik antara 0 dan 9007199254740991.',
            'data.frames.*.tangan.*' => 'Jumlah tangan harus berupa bilangan bulat 1 atau 2.',
            'data.frames.*.lm.*' => 'Landmark tangan utama harus berupa array berisi 21 titik.',
            'data.frames.*.tangan2.*' => 'Landmark tangan kedua harus berupa array berisi 21 titik atau null.',
            'data.frames.*.sisi.*' => 'Sisi tangan harus berupa array berisi paling banyak dua nilai.',
            'data.frames.*.skorTangan.*' => 'Skor tangan harus berupa array berisi paling banyak dua nilai.',
        ];
    }
}

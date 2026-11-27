<?php

namespace App\Http\Requests\Source;

use Illuminate\Foundation\Http\FormRequest;

class StoreSourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'source_type' => ['required', 'string', 'in:instagram,facebook,linkedin,youtube,google_business,website,other'],
            'url' => ['required', 'string', 'url', 'max:1000'],
        ];
    }
}

<?php

use Illuminate\Support\Facades\Route;

// Single Page Application catch-all route (excluding /api routes)
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api).*$');

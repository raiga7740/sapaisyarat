<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PracticeEventController;
use App\Http\Controllers\PreferencesController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RecordingController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome')->name('home');

Route::view('/lab', 'lab')->name('lab');

Route::view('/lab/tts', 'tts')->name('lab.tts');

Route::view('/lab/rekaman', 'rekaman')->name('lab.rekaman');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);

    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store'])->middleware('throttle:5,1');
});

Route::middleware('auth')->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/profile', [ProfileController::class, 'index'])->name('profile');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
    Route::get('/preferences', [PreferencesController::class, 'show'])->name('preferences.show');
    Route::put('/preferences', [PreferencesController::class, 'update'])->name('preferences.update');
    Route::get('/recordings', [RecordingController::class, 'index'])->name('recordings.index');
    Route::post('/recordings', [RecordingController::class, 'store'])->middleware('throttle:recordings.store')->name('recordings.store');
    Route::get('/recordings/{recording}/download', [RecordingController::class, 'download'])->name('recordings.download');
    Route::delete('/recordings/{recording}', [RecordingController::class, 'destroy'])->name('recordings.destroy');
    Route::post('/practice-events', [PracticeEventController::class, 'store'])->middleware('throttle:practice-events.store')->name('practice-events.store');
    Route::get('/practice-events/summary', [PracticeEventController::class, 'summary'])->name('practice-events.summary');
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
});

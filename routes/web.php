<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome')->name('home');

Route::view('/lab', 'lab')->name('lab');

Route::view('/lab/rekaman', 'rekaman')->name('lab.rekaman');

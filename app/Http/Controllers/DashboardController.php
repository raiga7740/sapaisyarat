<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display the SapaIsyarat user dashboard.
     */
    public function index(Request $request): View
    {
        $bisindoGroups = [
            [
                'label' => 'Statis 1 Tangan',
                'count' => 6,
                'letters' => ['C', 'I', 'L', 'O', 'U', 'V'],
            ],
            [
                'label' => 'Statis 2 Tangan',
                'count' => 17,
                'letters' => ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'N', 'P', 'Q', 'S', 'T', 'W', 'X', 'Y'],
            ],
            [
                'label' => 'Dinamis (Gerakan)',
                'count' => 2,
                'letters' => ['J', 'R'],
            ],
        ];

        $basicGestures = [
            'Bagus',
            'Damai',
            'Empat',
            'Halo',
            'Kepalan',
            'Panggil',
            'Sayang',
            'Tiga',
            'Tunjuk',
        ];

        return view('dashboard', [
            'user' => $request->user(),
            'bisindoGroups' => $bisindoGroups,
            'basicGestures' => $basicGestures,
        ]);
    }
}

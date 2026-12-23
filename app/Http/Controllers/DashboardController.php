<?php

namespace App\Http\Controllers;

use App\Models\PracticeEvent;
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
                'letters' => ['C', 'I', 'L', 'O', 'U', 'V'],
            ],
            [
                'label' => 'Statis 2 Tangan',
                'letters' => ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'N', 'P', 'Q', 'S', 'T', 'W', 'X', 'Y'],
            ],
            [
                'label' => 'Dinamis (Gerakan)',
                'letters' => ['J', 'R'],
            ],
        ];

        $bisindoGroups = array_map(
            fn (array $group): array => [...$group, 'count' => count($group['letters'])],
            $bisindoGroups,
        );

        $hurufBisindo = array_merge(...array_column($bisindoGroups, 'letters'));
        $totalLetters = count($hurufBisindo);
        $statistik = $this->statistikLatihan($request);
        $tantanganPerHuruf = $statistik['tantanganPerHuruf'];
        $saranHuruf = $tantanganPerHuruf === [] ? null : collect($hurufBisindo)
            ->sortBy(fn (string $huruf): array => [
                $tantanganPerHuruf[$huruf]['benar'] ?? 0,
                -($tantanganPerHuruf[$huruf]['percobaan'] ?? 0),
                $huruf,
            ])
            ->first();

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

        $recordings = $request->user()
            ->recordings()
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->fragment('rekaman-heading');

        return view('dashboard', [
            'user' => $request->user(),
            'bisindoGroups' => $bisindoGroups,
            'totalLetters' => $totalLetters,
            'totalAlphabet' => 26,
            'basicGestures' => $basicGestures,
            'recordings' => $recordings,
            'totalSemuaRekaman' => $recordings->total(),
            'statistik' => $statistik,
            'saranHuruf' => $saranHuruf,
        ]);
    }

    /**
     * Aggregate the authenticated user's practice events for the dashboard.
     *
     * @return array<string, mixed>
     */
    private function statistikLatihan(Request $request): array
    {
        return PracticeEvent::statistikUntukUser($request->user()->id);
    }
}

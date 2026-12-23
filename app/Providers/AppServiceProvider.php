<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\HttpFoundation\Response;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('recordings.store', fn (Request $request): Limit => Limit::perMinute(12)
            ->by($request->user()->getAuthIdentifier())
            ->response(fn (Request $request, array $headers): Response => $this->rateLimitResponse(
                $request, $headers, 'Terlalu banyak percobaan menyimpan rekaman.',
            )));

        RateLimiter::for('practice-events.store', fn (Request $request): Limit => Limit::perMinute(120)
            ->by($request->user()->getAuthIdentifier())
            ->response(fn (Request $request, array $headers): Response => $this->rateLimitResponse(
                $request, $headers, 'Terlalu banyak pengiriman hasil latihan.',
            )));
    }

    /**
     * @param  array<string, int|string>  $headers
     */
    private function rateLimitResponse(Request $request, array $headers, string $message): Response
    {
        $message .= " Coba lagi dalam {$headers['Retry-After']} detik.";

        return $request->expectsJson()
            ? response()->json(['message' => $message], 429, $headers)
            : response($message, 429, $headers);
    }
}

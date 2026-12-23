<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class LimitStorageRequestSize
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $maxKib = $request->isMethod('POST') ? match ($request->decodedPath()) {
            'recordings' => 192,
            'practice-events' => 128,
            default => null,
        } : null;

        if ($maxKib !== null && ((int) $request->server('CONTENT_LENGTH') > $maxKib * 1024
            || strlen($request->getContent()) > $maxKib * 1024)) {
            $message = "Ukuran data melebihi batas {$maxKib} KiB.";

            return $request->expectsJson()
                ? response()->json(['message' => $message], 413)
                : response($message, 413);
        }

        return $next($request);
    }
}

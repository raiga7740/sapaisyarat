<?php

namespace Tests\Feature;

use App\Models\Recording;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class RecordingQuotaConcurrencyTest extends TestCase
{
    public function test_competing_sqlite_connection_cannot_take_the_last_slot_during_save(): void
    {
        $database = tempnam(sys_get_temp_dir(), 'sapa-quota-');
        $this->assertIsString($database);
        $sqlite = [...config('database.connections.sqlite'), 'database' => $database, 'url' => null, 'busy_timeout' => 0];
        config([
            'database.default' => 'recording_quota',
            'database.connections.recording_quota' => $sqlite,
            'database.connections.recording_competitor' => $sqlite,
        ]);

        try {
            $this->artisan('migrate', ['--database' => 'recording_quota', '--no-interaction' => true])->assertSuccessful();
            $user = User::factory()->create();
            Recording::factory()->count(49)->for($user)->create();
            $competingConnection = DB::connection('recording_competitor');
            $competingError = null;

            DB::connection()->beforeExecuting(function (string $query) use ($competingConnection, $user, &$competingError): void {
                if ($competingError !== null || ! str_starts_with($query, 'select count(*) as "aggregate" from "recordings"')) {
                    return;
                }

                try {
                    $competingConnection->table('recordings')->insert([
                        'user_id' => $user->id,
                        'label' => 'Rekaman bersamaan',
                        'frame_count' => 8,
                        'data' => '{}',
                    ]);
                } catch (QueryException $exception) {
                    $competingError = $exception->errorInfo[1];
                }
            });

            $payload = ['label' => 'Huruf A', 'data' => [
                'versi' => 1,
                'label' => 'Huruf A',
                'frames' => array_fill(0, 8, ['lm' => array_fill(0, 21, [0.5, 0.5, 0])]),
            ]];
            $this->actingAs($user)->postJson(route('recordings.store'), $payload)->assertCreated();
            $this->assertSame(5, $competingError, 'SQLite must report SQLITE_BUSY to the competing writer.');
            $this->postJson(route('recordings.store'), $payload)->assertConflict();
            $this->assertDatabaseCount('recordings', 50);
        } finally {
            DB::purge('recording_competitor');
            DB::purge('recording_quota');
            unlink($database);
        }
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('practice_events', function (Blueprint $table) {
            $table->string('challenge_target', 1)->nullable();
            $table->index(['user_id', 'challenge_target']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('practice_events', function (Blueprint $table) {
            $table->dropIndex(['user_id', 'challenge_target']);
            $table->dropColumn('challenge_target');
        });
    }
};

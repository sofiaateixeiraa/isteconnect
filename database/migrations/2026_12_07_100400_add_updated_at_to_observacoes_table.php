<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * As observações podem ser editadas durante 24 h (ecrã 16a).
     */
    public function up(): void
    {
        Schema::table('observacoes', function (Blueprint $table) {
            $table->timestamp('updated_at', 6)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('observacoes', function (Blueprint $table) {
            $table->dropColumn('updated_at');
        });
    }
};

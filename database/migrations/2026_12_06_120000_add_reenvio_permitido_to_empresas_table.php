<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Distingue as duas rejeições: true = dados a corrigir (a empresa pode reenviar),
     * false = rejeição definitiva (só a coordenação pode reabrir a validação).
     */
    public function up(): void
    {
        Schema::table('empresas', function (Blueprint $table) {
            $table->boolean('reenvio_permitido')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('empresas', function (Blueprint $table) {
            $table->dropColumn('reenvio_permitido');
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * "Permito que futuros alunos me contactem sobre esta avaliação" (ecrã 8).
     */
    public function up(): void
    {
        Schema::table('avaliacoes_empresa', function (Blueprint $table) {
            $table->boolean('permite_contacto')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('avaliacoes_empresa', function (Blueprint $table) {
            $table->dropColumn('permite_contacto');
        });
    }
};

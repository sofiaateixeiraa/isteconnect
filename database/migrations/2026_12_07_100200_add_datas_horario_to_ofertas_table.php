<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Formulário de oferta (ecrã E2): datas de início e fim e horário.
     * A duração passa a ser calculada a partir das datas.
     */
    public function up(): void
    {
        Schema::table('ofertas', function (Blueprint $table) {
            $table->date('data_inicio')->nullable();
            $table->date('data_fim')->nullable();
            $table->string('horario', 100)->nullable();
        });

        DB::unprepared(<<<'SQL'
        ALTER TABLE ofertas DROP CONSTRAINT ck_ofertas_duracao;
        ALTER TABLE ofertas DROP COLUMN duracao_semanas;
        ALTER TABLE ofertas ADD CONSTRAINT ck_ofertas_datas CHECK (
          data_fim IS NULL OR data_inicio IS NULL OR data_fim >= data_inicio
        );
        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
        ALTER TABLE ofertas DROP CONSTRAINT ck_ofertas_datas;
        ALTER TABLE ofertas ADD COLUMN duracao_semanas integer NULL;
        ALTER TABLE ofertas ADD CONSTRAINT ck_ofertas_duracao CHECK (duracao_semanas > 0);
        SQL);

        Schema::table('ofertas', function (Blueprint $table) {
            $table->dropColumn(['data_inicio', 'data_fim', 'horario']);
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Plano de trabalho e relatório final de cada estágio (ecrãs 9 e 14).
     * Um documento por tipo: ao reenviar, a linha é atualizada.
     */
    public function up(): void
    {
        Schema::create('documentos_estagio', function (Blueprint $table) {
            $table->integer('id')->generatedAs()->primary();
            $table->integer('estagio_id');
            $table->string('tipo', 20);
            $table->string('ficheiro');
            $table->string('nome_original');
            $table->integer('enviado_por');
            $table->timestamp('enviado_em', 6)->default(DB::raw("(now() at time zone 'utc')"));
            $table->string('estado', 20)->default('entregue');
            $table->integer('validado_por')->nullable();
            $table->timestamp('data_validacao', 6)->nullable();
            $table->text('comentario')->nullable();

            $table->unique(['estagio_id', 'tipo'], 'uq_documentos_estagio_tipo');
            $table->foreign('estagio_id', 'fk_documentos_estagio_estagio')->references('id')->on('estagios');
            $table->foreign('enviado_por', 'fk_documentos_estagio_enviado_por')->references('id')->on('users');
            $table->foreign('validado_por', 'fk_documentos_estagio_validado_por')->references('id')->on('users');
            $table->index('enviado_por', 'ix_documentos_estagio_enviado_por');
            $table->index('validado_por', 'ix_documentos_estagio_validado_por');
        });

        DB::unprepared(<<<'SQL'
        ALTER TABLE documentos_estagio
          ADD CONSTRAINT ck_documentos_estagio_tipo CHECK (tipo IN ('plano_trabalho','relatorio_final')),
          ADD CONSTRAINT ck_documentos_estagio_estado CHECK (estado IN ('entregue','validado','rejeitado')),
          ADD CONSTRAINT ck_documentos_estagio_validacao CHECK (
            (estado = 'entregue' AND validado_por IS NULL AND data_validacao IS NULL)
            OR (estado <> 'entregue' AND validado_por IS NOT NULL AND data_validacao IS NOT NULL)
          );
        ALTER TABLE documentos_estagio ENABLE ROW LEVEL SECURITY;
        SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('documentos_estagio');
    }
};

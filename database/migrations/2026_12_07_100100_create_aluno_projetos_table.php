<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Projetos que o aluno mostra no perfil (ecrã 7).
     */
    public function up(): void
    {
        Schema::create('aluno_projetos', function (Blueprint $table) {
            $table->integer('id')->generatedAs()->primary();
            $table->integer('aluno_id');
            $table->string('titulo', 150);
            $table->text('descricao')->nullable();
            $table->jsonb('tecnologias')->default('[]');
            $table->string('url')->nullable();
            $table->timestamp('created_at', 6)->default(DB::raw("(now() at time zone 'utc')"));

            $table->foreign('aluno_id', 'fk_aluno_projetos_aluno')->references('user_id')->on('alunos');
            $table->index('aluno_id', 'ix_aluno_projetos_aluno');
        });

        DB::unprepared(<<<'SQL'
        ALTER TABLE aluno_projetos
          ADD CONSTRAINT ck_aluno_projetos_tecnologias CHECK (jsonb_typeof(tecnologias) = 'array');
        ALTER TABLE aluno_projetos ENABLE ROW LEVEL SECURITY;
        SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('aluno_projetos');
    }
};

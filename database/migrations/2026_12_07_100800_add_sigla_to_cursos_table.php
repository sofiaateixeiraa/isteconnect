<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Nome curto do curso (ex.: TPSI), usado nas listas e na importação de alunos por CSV.
     * Fica nullable para os cursos que já existem: a coordenação preenche-a ao editar o curso.
     * Única sem contar maiúsculas, como o nome (o Postgres deixa vários null no índice único).
     */
    public function up(): void
    {
        Schema::table('cursos', function (Blueprint $table) {
            $table->string('sigla', 20)->nullable();
        });

        DB::unprepared('CREATE UNIQUE INDEX uq_cursos_sigla ON cursos (lower(sigla));');
    }

    public function down(): void
    {
        DB::unprepared('DROP INDEX IF EXISTS uq_cursos_sigla;');

        Schema::table('cursos', function (Blueprint $table) {
            $table->dropColumn('sigla');
        });
    }
};

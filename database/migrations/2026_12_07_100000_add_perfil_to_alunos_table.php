<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Perfil do aluno (ecrãs 7 e 7b): contactos, apresentação e links.
     */
    public function up(): void
    {
        Schema::table('alunos', function (Blueprint $table) {
            $table->string('telefone', 20)->nullable();
            $table->string('localidade', 100)->nullable();
            $table->text('apresentacao')->nullable();
            $table->string('github_url')->nullable();
            $table->string('linkedin_url')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('alunos', function (Blueprint $table) {
            $table->dropColumn(['telefone', 'localidade', 'apresentacao', 'github_url', 'linkedin_url']);
        });
    }
};

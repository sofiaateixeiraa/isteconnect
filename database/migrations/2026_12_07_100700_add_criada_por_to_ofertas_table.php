<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Quem criou a oferta: a empresa ou um monitor (que só cria rascunhos para a empresa publicar).
     * O monitor_id diz só quem é o responsável, por isso não chega para saber isto.
     * Null nas ofertas antigas, que foram todas criadas pela empresa.
     */
    public function up(): void
    {
        Schema::table('ofertas', function (Blueprint $table) {
            $table->integer('criada_por')->nullable();

            $table->foreign('criada_por', 'fk_ofertas_criada_por')->references('id')->on('users');
            $table->index('criada_por', 'ix_ofertas_criada_por');
        });
    }

    public function down(): void
    {
        Schema::table('ofertas', function (Blueprint $table) {
            $table->dropForeign('fk_ofertas_criada_por');
            $table->dropIndex('ix_ofertas_criada_por');
            $table->dropColumn('criada_por');
        });
    }
};

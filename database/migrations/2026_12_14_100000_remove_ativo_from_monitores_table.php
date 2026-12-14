<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// um monitor desativado passa a ser só um utilizador com desativado_em
return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::unprepared($this->funcaoAceite(<<<'SQL'
          -- se o monitor da oferta estiver desativado, o estágio nasce sem monitor
          INSERT INTO estagios (candidatura_id, aluno_id, monitor_id)
          SELECT c.id, c.aluno_id, CASE WHEN u.desativado_em IS NULL THEN o.monitor_id END
          FROM candidaturas c
          JOIN ofertas o    ON o.id = c.oferta_id
          LEFT JOIN users u ON u.id = o.monitor_id
          WHERE c.id = ANY (v_novas);
        SQL));

        Schema::table('monitores', function (Blueprint $table) {
            $table->dropColumn('ativo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('monitores', function (Blueprint $table) {
            $table->boolean('ativo')->default(true);
        });

        DB::unprepared($this->funcaoAceite(<<<'SQL'
          -- se o monitor da oferta estiver desativado, o estágio nasce sem monitor
          INSERT INTO estagios (candidatura_id, aluno_id, monitor_id)
          SELECT c.id, c.aluno_id, CASE WHEN u.desativado_em IS NULL THEN m.user_id END
          FROM candidaturas c
          JOIN ofertas o        ON o.id = c.oferta_id
          LEFT JOIN monitores m ON m.user_id = o.monitor_id AND m.ativo
          LEFT JOIN users u     ON u.id = m.user_id
          WHERE c.id = ANY (v_novas);
        SQL));
    }

    // fn_candidaturas_aceite igual à de add_regras_negocio, só muda a criação do estágio
    private function funcaoAceite(string $criarEstagio): string
    {
        return <<<SQL
        CREATE OR REPLACE FUNCTION fn_candidaturas_aceite()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SET search_path = public
        AS \$\$
        DECLARE
          v_novas INT[];
        BEGIN
          IF TG_OP = 'INSERT' THEN
            SELECT array_agg(n.id) INTO v_novas
            FROM novas n
            WHERE n.estado = 'aceite';
          ELSE
            SELECT array_agg(n.id) INTO v_novas
            FROM novas n
            JOIN antigas a ON a.id = n.id
            WHERE n.estado = 'aceite'
              AND a.estado <> 'aceite';
          END IF;

          IF v_novas IS NULL THEN
            RETURN NULL;
          END IF;

          IF EXISTS (
            SELECT 1 FROM candidaturas c
            WHERE c.id = ANY (v_novas)
            GROUP BY c.aluno_id
            HAVING COUNT(*) > 1
          ) THEN
            RAISE EXCEPTION 'Um aluno não pode aceitar duas candidaturas ao mesmo tempo.'
              USING ERRCODE = '50001';
          END IF;

          UPDATE candidaturas c
             SET estado = 'cancelada'
          FROM candidaturas n
          WHERE n.id = ANY (v_novas)
            AND n.aluno_id = c.aluno_id
            AND c.id <> n.id
            AND c.estado IN ('submetida','em_analise','aceite_empresa');

        {$criarEstagio}

          RETURN NULL;
        END;
        \$\$;
        SQL;
    }
};

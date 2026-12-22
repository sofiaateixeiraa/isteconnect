<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RestringirEmpresaPorValidar
{
    /**
     * Rotas a que uma empresa ainda não aprovada tem acesso.
     *
     * @var list<string>
     */
    private const PERMITIDAS = ['empresa.validacao', 'empresa.reenviar', 'logout'];

    /**
     * Uma empresa que ainda não foi aprovada só vê a página da validação.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->empresaPorValidar() && ! $request->routeIs(...self::PERMITIDAS)) {
            return to_route('empresa.validacao');
        }

        return $next($request);
    }
}

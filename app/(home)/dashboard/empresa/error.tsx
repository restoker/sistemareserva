'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowPathIcon, ExclamationTriangleIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';

export default function EmpresaError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('Error en módulo Empresa:', error);
    }, [error]);

    return (
        <div className="w-full max-w-xl mx-auto py-12 px-4 text-center">
            <div className="size-12 rounded-xl bg-rose-950/50 border border-rose-900/60 flex items-center justify-center mx-auto text-rose-400 mb-4">
                <ExclamationTriangleIcon className="size-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-100">
                Ocurrió un error al procesar el formulario
            </h2>
            <p className="mt-1.5 text-xs text-zinc-400 max-w-sm mx-auto">
                No se pudo completar la operación solicitada. Puede intentar recargar el formulario o volver a la lista de empresas.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                    href="/dashboard/empresa"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
                >
                    <ChevronLeftIcon className="size-3.5" />
                    Volver a empresas
                </Link>
                <button
                    type="button"
                    onClick={() => reset()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-white transition-colors cursor-pointer"
                >
                    <ArrowPathIcon className="size-3.5 text-zinc-900" />
                    Reintentar
                </button>
            </div>
        </div>
    );
}


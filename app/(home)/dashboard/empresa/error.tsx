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
        <div className="min-h-screen w-full bg-white px-4 py-16">
            <div className="w-full max-w-lg mx-auto rounded-lg border border-zinc-200 bg-white p-6">
                <div className="flex items-start gap-3">
                    <ExclamationTriangleIcon className="size-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                        <h2 className="text-base font-semibold text-zinc-950">
                            No se pudieron cargar los datos de la empresa
                        </h2>
                        <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                            Ocurrió un error al procesar la solicitud. Intenta recargar esta vista o vuelve al listado de empresas.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => reset()}
                                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="size-4 text-white" aria-hidden="true" />
                                Reintentar
                            </button>
                            <Link
                                href="/dashboard/empresa"
                                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <ChevronLeftIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                Volver a empresas
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


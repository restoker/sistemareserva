'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { Empresa } from '@/interfaces';
import { empresaStore } from '@/store/empresaStore';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
    PencilSquareIcon,
    TrashIcon,
    EllipsisVerticalIcon,
    DocumentDuplicateIcon,
    CheckIcon,
    MapPinIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
} from '@heroicons/react/24/outline';
import ModalDeleteEmpresa from './ModalDeleteEmpresa';

interface ListEmpresasProps {
    empresas: Empresa[];
}

const MISSING_VALUE = '-';

const ListEmpresas: React.FC<ListEmpresasProps> = ({ empresas }) => {
    const { handleEmpresaId, handleOpen } = empresaStore();
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const copyToClipboard = useCallback((text: string, fieldId: string) => {
        if (!navigator?.clipboard) return;
        navigator.clipboard.writeText(text).then(() => {
            setCopiedField(fieldId);
            setTimeout(() => setCopiedField(null), 2000);
        });
    }, []);

    return (
        <div className="space-y-6">
            <ModalDeleteEmpresa />

            {empresas.map((item) => {
                const isProduccion = Boolean(item.produccion);
                const hasSolUser = Boolean(item.usuarioSol && item.usuarioSol.trim().length > 0);
                const hasCert = Boolean(
                    item.haveCert ||
                    (item.passwordCertificadoDigital && item.passwordCertificadoDigital.trim().length > 0)
                );
                const isSunatReady = hasSolUser && hasCert;
                const igvDisplay = item.igv !== null && item.igv !== undefined ? `${item.igv}%` : '18%';
                const formattedDate = item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString('es-PE', {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit',
                    })
                    : MISSING_VALUE;
                const ubicacionDisplay = [item.ciudad, item.ubigeo ? `Ubigeo ${item.ubigeo}` : null]
                    .filter(Boolean)
                    .join(' · ');

                return (
                    <article
                        key={item.id}
                        className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
                    >
                        {/* 1. Identity Header: Brand, Fiscal ID, Actions */}
                        <div className="p-5 sm:p-6 border-b border-zinc-200 bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div className="flex items-start gap-4 min-w-0">
                                    {item.logo ? (
                                        <img
                                            src={item.logo}
                                            alt={item.nombre}
                                            className="size-12 sm:size-14 rounded-lg border border-zinc-200 bg-zinc-50 object-contain p-1 flex-none"
                                        />
                                    ) : (
                                        <div
                                            aria-hidden="true"
                                            className="size-12 sm:size-14 rounded-lg border border-zinc-200 bg-zinc-100 flex items-center justify-center text-zinc-700 font-semibold text-base flex-none select-none"
                                        >
                                            {item.nombre ? item.nombre.slice(0, 2).toUpperCase() : 'SO'}
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 truncate">
                                                {item.nombre}
                                            </h2>

                                            {/* Single Environment Status Pill */}
                                            {isProduccion ? (
                                                <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-200">
                                                    <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                                                    Producción SUNAT
                                                </span>
                                            ) : (
                                                <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
                                                    <span className="size-1.5 rounded-full bg-amber-600" aria-hidden="true" />
                                                    Entorno Pruebas (Beta)
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-sm text-zinc-600 truncate">
                                            {item.razonSocial || 'Razón social no especificada'}
                                        </p>

                                        {/* RUC Row with Quick Copy */}
                                        <div className="mt-2 flex items-center gap-2 text-xs text-zinc-600">
                                            <span className="font-medium text-zinc-600">RUC</span>
                                            <span className="font-medium text-zinc-900 tabular-nums">
                                                {item.ruc || MISSING_VALUE}
                                            </span>
                                            {item.ruc && (
                                                <button
                                                    type="button"
                                                    onClick={() => copyToClipboard(item.ruc, `ruc-${item.id}`)}
                                                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                    title="Copiar RUC"
                                                    aria-label={`Copiar RUC ${item.ruc}`}
                                                >
                                                    {copiedField === `ruc-${item.id}` ? (
                                                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                                            <CheckIcon className="size-3.5" aria-hidden="true" />
                                                            Copiado
                                                        </span>
                                                    ) : (
                                                        <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Controls cluster */}
                                <div className="flex items-center gap-2 self-start shrink-0">
                                    <Link
                                        href={`/dashboard/empresa/new?id=${item.id}`}
                                        className={
                                            empresas.length === 1
                                                ? 'inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer'
                                                : 'inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer'
                                        }
                                    >
                                        <PencilSquareIcon
                                            className={empresas.length === 1 ? 'size-3.5 text-white' : 'size-3.5 text-zinc-500'}
                                            aria-hidden="true"
                                        />
                                        Editar datos
                                    </Link>

                                    <Menu as="div" className="relative">
                                        <MenuButton
                                            className="size-8 rounded-md border border-zinc-300 bg-white flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                            aria-label="Más opciones"
                                        >
                                            <EllipsisVerticalIcon className="size-4" aria-hidden="true" />
                                        </MenuButton>

                                        <MenuItems
                                            transition
                                            className="absolute right-0 z-20 mt-1.5 w-48 origin-top-right rounded-lg border border-zinc-200 bg-white p-1 text-xs text-zinc-700 shadow-md transition-[transform,opacity] duration-150 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                                        >
                                            <MenuItem>
                                                <Link
                                                    href={`/dashboard/empresa/new?id=${item.id}`}
                                                    className="flex items-center gap-2 rounded-md px-2.5 py-2 text-zinc-700 data-focus:bg-zinc-100 data-focus:text-zinc-950 transition-colors"
                                                >
                                                    <PencilSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    Editar información
                                                </Link>
                                            </MenuItem>
                                            <MenuItem>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (item.id) {
                                                            handleEmpresaId(item.id);
                                                            handleOpen(true);
                                                        }
                                                    }}
                                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-rose-700 data-focus:bg-rose-50 data-focus:text-rose-900 transition-colors cursor-pointer text-left"
                                                >
                                                    <TrashIcon className="size-3.5" aria-hidden="true" />
                                                    Dar de baja / Eliminar
                                                </button>
                                            </MenuItem>
                                        </MenuItems>
                                    </Menu>
                                </div>
                            </div>
                        </div>

                        {/* 2. Operational Readiness Strip (Divided 4-up, 1px hairline seams) */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 border-b border-zinc-200">
                            <div className="bg-zinc-50/70 px-5 py-4">
                                <span className="text-xs font-medium text-zinc-600 block">Impuesto IGV</span>
                                <span className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 block tabular-nums">
                                    {igvDisplay}
                                </span>
                                <span className="mt-1 text-xs text-zinc-600 block">Tasa aplicada a ventas</span>
                            </div>

                            <div className="bg-zinc-50/70 px-5 py-4">
                                <span className="text-xs font-medium text-zinc-600 block">Emisión SUNAT</span>
                                <span className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 block">
                                    {isProduccion ? 'Producción' : 'Pruebas'}
                                </span>
                                <span className="mt-1 text-xs text-zinc-600 block">
                                    {isProduccion ? 'Comprobantes oficiales' : 'Modo demostración Beta'}
                                </span>
                            </div>

                            <div className="bg-zinc-50/70 px-5 py-4">
                                <span className="text-xs font-medium text-zinc-600 block">Credenciales SOL</span>
                                <span
                                    className={`mt-1 text-xl font-semibold tracking-tight block ${
                                        hasSolUser ? 'text-zinc-950' : 'text-amber-800'
                                    }`}
                                >
                                    {hasSolUser ? 'Configurado' : 'Pendiente'}
                                </span>
                                <span className="mt-1 text-xs text-zinc-600 block truncate">
                                    {hasSolUser ? `Usuario ${item.usuarioSol}` : 'Falta registrar usuario SOL'}
                                </span>
                            </div>

                            <div className="bg-zinc-50/70 px-5 py-4">
                                <span className="text-xs font-medium text-zinc-600 block">Certificado digital</span>
                                <span
                                    className={`mt-1 text-xl font-semibold tracking-tight block ${
                                        hasCert ? 'text-zinc-950' : 'text-amber-800'
                                    }`}
                                >
                                    {hasCert ? 'Vinculado' : 'Pendiente'}
                                </span>
                                <span className="mt-1 text-xs text-zinc-600 block">
                                    Firma electrónica XML
                                </span>
                            </div>
                        </div>

                        {/* 3. Detailed Information Columns */}
                        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Column 1: Legal & Fiscal Data */}
                            <section className="space-y-4">
                                <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
                                    <DocumentTextIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h3 className="text-sm font-semibold text-zinc-900">
                                        Identificación fiscal
                                    </h3>
                                </div>
                                <dl className="space-y-3 text-sm">
                                    <div>
                                        <dt className="text-xs text-zinc-600">Razón social</dt>
                                        <dd className="mt-0.5 font-medium text-zinc-950">
                                            {item.razonSocial || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Nombre comercial</dt>
                                        <dd className="mt-0.5 font-medium text-zinc-950">
                                            {item.nombre || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">RUC</dt>
                                        <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                            {item.ruc || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Giro comercial / Rubro</dt>
                                        <dd className="mt-0.5 text-zinc-800">
                                            {item.rubro || 'Hotelería y Hospedaje'}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            {/* Column 2: Location & Contact */}
                            <section className="space-y-4">
                                <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
                                    <MapPinIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h3 className="text-sm font-semibold text-zinc-900">
                                        Ubicación y contacto
                                    </h3>
                                </div>
                                <dl className="space-y-3 text-sm">
                                    <div>
                                        <dt className="text-xs text-zinc-600">Dirección fiscal</dt>
                                        <dd className="mt-0.5 text-zinc-900 leading-relaxed">
                                            {item.direccion || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Ciudad / Ubigeo</dt>
                                        <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                            {ubicacionDisplay || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Teléfono de atención</dt>
                                        <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                            {item.telefono || MISSING_VALUE}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Correo corporativo</dt>
                                        <dd className="mt-0.5 text-zinc-800 truncate">
                                            {item.email || MISSING_VALUE}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            {/* Column 3: Electronic Invoicing & Technical Details */}
                            <section className="space-y-4">
                                <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
                                    <ShieldCheckIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h3 className="text-sm font-semibold text-zinc-900">
                                        Facturación electrónica
                                    </h3>
                                </div>
                                <dl className="space-y-3 text-sm">
                                    <div>
                                        <dt className="text-xs text-zinc-600">Usuario SOL</dt>
                                        <dd className="mt-0.5">
                                            {hasSolUser ? (
                                                <span className="text-emerald-800 font-medium">
                                                    {item.usuarioSol}
                                                </span>
                                            ) : (
                                                <span className="text-zinc-600">No configurado</span>
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Clave SOL</dt>
                                        <dd className="mt-0.5 text-zinc-800">
                                            {item.claveSol ? '••••••••••••' : 'No registrada'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">API Notas de crédito SUNAT</dt>
                                        <dd className="mt-0.5">
                                            {item.clienteId ? (
                                                <span className="text-emerald-800 font-medium">Cliente ID vinculado</span>
                                            ) : (
                                                <span className="text-zinc-600">Sin credenciales de API</span>
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-zinc-600">Fecha de alta</dt>
                                        <dd className="mt-0.5 text-zinc-700 tabular-nums">
                                            {formattedDate}
                                        </dd>
                                    </div>
                                </dl>
                            </section>
                        </div>

                        {/* 4. Honest Readiness Footer */}
                        <div className="px-5 py-3 sm:px-6 border-t border-zinc-200 bg-zinc-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-600">
                            <span>
                                {isSunatReady
                                    ? isProduccion
                                        ? 'Credenciales y certificado completos para emisión en producción.'
                                        : 'Credenciales listas en modo pruebas; cambia a producción cuando esté validado.'
                                    : 'Falta completar usuario SOL o certificado digital para emitir comprobantes electrónicos.'}
                            </span>
                            <Link
                                href={`/dashboard/empresa/new?id=${item.id}`}
                                className="text-zinc-900 hover:text-zinc-700 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors font-medium shrink-0"
                            >
                                {isSunatReady ? 'Modificar credenciales' : 'Completar configuración'}
                            </Link>
                        </div>
                    </article>
                );
            })}
        </div>
    );
};

export default ListEmpresas;

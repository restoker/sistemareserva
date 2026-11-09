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
    BuildingOffice2Icon,
    MapPinIcon,
    PhoneIcon,
    EnvelopeIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
    GlobeAltIcon,
    ClockIcon,
} from '@heroicons/react/24/outline';
import ModalDeleteEmpresa from './ModalDeleteEmpresa';

interface ListEmpresasProps {
    empresas: Empresa[];
}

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
                const hasCert = Boolean(item.passwordCertificadoDigital && item.passwordCertificadoDigital.trim().length > 0);
                const igvDisplay = item.igv ? `${item.igv}%` : '18.0%';
                const formattedDate = item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString('es-PE', {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit',
                    })
                    : 'No registrado';

                return (
                    <article
                        key={item.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden"
                    >
                        {/* 1. Header: Brand, Identifiers, Actions */}
                        <div className="p-5 sm:p-6 border-b border-zinc-800/80 bg-zinc-900/40">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-4 min-w-0">
                                    {item.logo ? (
                                        <img
                                            src={item.logo}
                                            alt={item.nombre}
                                            className="size-14 sm:size-16 rounded-lg border border-zinc-700/80 bg-zinc-900 object-contain p-1 flex-none"
                                        />
                                    ) : (
                                        <div className="size-14 sm:size-16 rounded-lg border border-zinc-700/80 bg-zinc-800/90 flex flex-col items-center justify-center text-zinc-300 font-semibold text-lg flex-none select-none">
                                            {item.nombre ? item.nombre.slice(0, 2).toUpperCase() : 'SO'}
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-lg sm:text-xl font-semibold text-zinc-100 truncate">
                                                {item.nombre}
                                            </h2>

                                            {/* Environment Status Badge */}
                                            {isProduccion ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
                                                    <span className="size-1.5 rounded-full bg-emerald-400" />
                                                    Producción SUNAT
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium bg-amber-950/60 text-amber-300 border border-amber-800/60">
                                                    <span className="size-1.5 rounded-full bg-amber-400" />
                                                    Entorno Pruebas / Beta
                                                </span>
                                            )}

                                            {item.isActive && (
                                                <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                                                    Sede activa
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-sm text-zinc-400 truncate">
                                            {item.razonSocial || 'Razón social no especificada'}
                                        </p>

                                        {/* RUC Row with Quick Copy */}
                                        <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-300">
                                            <span className="text-zinc-500 font-medium">RUC:</span>
                                            <span className="font-medium tracking-wide text-zinc-200 tabular-nums">
                                                {item.ruc || 'No registrado'}
                                            </span>
                                            {item.ruc && (
                                                <button
                                                    type="button"
                                                    onClick={() => copyToClipboard(item.ruc, `ruc-${item.id}`)}
                                                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer ml-1"
                                                    title="Copiar RUC"
                                                >
                                                    {copiedField === `ruc-${item.id}` ? (
                                                        <span className="inline-flex items-center gap-0.5 text-emerald-400 text-[11px]">
                                                            <CheckIcon className="size-3.5" />
                                                            Copiado
                                                        </span>
                                                    ) : (
                                                        <DocumentDuplicateIcon className="size-3.5" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Controls cluster */}
                                <div className="flex items-center gap-2 self-start sm:self-center">
                                    <Link
                                        href={`/dashboard/empresa/new?id=${item.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs sm:text-sm font-medium text-zinc-100 hover:bg-zinc-700 hover:border-zinc-600 transition-colors cursor-pointer"
                                    >
                                        <PencilSquareIcon className="size-4 text-zinc-400" />
                                        Editar datos
                                    </Link>

                                    <Menu as="div" className="relative">
                                        <MenuButton
                                            className="size-8 rounded-lg border border-zinc-800 bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                                            aria-label="Más opciones"
                                        >
                                            <EllipsisVerticalIcon className="size-4" />
                                        </MenuButton>

                                        <MenuItems
                                            transition
                                            className="absolute right-0 z-20 mt-1.5 w-44 origin-top-right rounded-lg border border-zinc-800 bg-zinc-900 p-1 text-xs text-zinc-200 transition-[transform,opacity] duration-150 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none"
                                        >
                                            <MenuItem>
                                                <Link
                                                    href={`/dashboard/empresa/new?id=${item.id}`}
                                                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                                                >
                                                    <PencilSquareIcon className="size-3.5" />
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
                                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors cursor-pointer text-left"
                                                >
                                                    <TrashIcon className="size-3.5" />
                                                    Dar de baja / Eliminar
                                                </button>
                                            </MenuItem>
                                        </MenuItems>
                                    </Menu>
                                </div>
                            </div>
                        </div>

                        {/* 2. Structured Operational Strip (KPI Bar) */}
                        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-zinc-800/80 border-b border-zinc-800 bg-zinc-900/20 text-xs">
                            <div className="p-3.5 sm:p-4">
                                <span className="text-zinc-500 font-medium block">Impuesto IGV</span>
                                <span className="text-base font-semibold text-zinc-200 mt-0.5 block tabular-nums">
                                    {igvDisplay}
                                </span>
                                <span className="text-[11px] text-zinc-500 block mt-0.5">Tasa aplicada a ventas</span>
                            </div>

                            <div className="p-3.5 sm:p-4">
                                <span className="text-zinc-500 font-medium block">Emisión SUNAT</span>
                                <span className="text-base font-semibold text-zinc-200 mt-0.5 block">
                                    {isProduccion ? 'Producción' : 'Pruebas (Beta)'}
                                </span>
                                <span className="text-[11px] text-zinc-500 block mt-0.5">
                                    {isProduccion ? 'Comprobantes oficiales' : 'Modo demostración'}
                                </span>
                            </div>

                            <div className="p-3.5 sm:p-4">
                                <span className="text-zinc-500 font-medium block">Credenciales SOL</span>
                                <span className="text-base font-semibold text-zinc-200 mt-0.5 block">
                                    {hasSolUser ? 'Configurado' : 'Pendiente'}
                                </span>
                                <span className="text-[11px] text-zinc-500 block mt-0.5">
                                    {hasSolUser ? 'Usuario SOL activo' : 'Falta registrar usuario'}
                                </span>
                            </div>

                            <div className="p-3.5 sm:p-4">
                                <span className="text-zinc-500 font-medium block">Certificado digital</span>
                                <span className="text-base font-semibold text-zinc-200 mt-0.5 block">
                                    {hasCert ? 'Vinculado' : 'No configurado'}
                                </span>
                                <span className="text-[11px] text-zinc-500 block mt-0.5">
                                    Firma electrónica XML
                                </span>
                            </div>
                        </div>

                        {/* 3. Detailed Information Panels */}
                        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Panel 1: Legal & Fiscal Data */}
                            <div className="space-y-3.5">
                                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 pb-2 border-b border-zinc-800">
                                    <DocumentTextIcon className="size-4 text-zinc-400" />
                                    <span>Identificación fiscal</span>
                                </div>
                                <dl className="space-y-2.5 text-xs">
                                    <div>
                                        <dt className="text-zinc-500">Razón social</dt>
                                        <dd className="font-medium text-zinc-200 mt-0.5">
                                            {item.razonSocial || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Nombre comercial</dt>
                                        <dd className="font-medium text-zinc-200 mt-0.5">
                                            {item.nombre || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">RUC</dt>
                                        <dd className="text-zinc-200 mt-0.5 tabular-nums">
                                            {item.ruc || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Giro comercial / Rubro</dt>
                                        <dd className="text-zinc-300 mt-0.5">
                                            {item.rubro || 'Hotelería y Hospedaje'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Panel 2: Location & Contact */}
                            <div className="space-y-3.5">
                                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 pb-2 border-b border-zinc-800">
                                    <MapPinIcon className="size-4 text-zinc-400" />
                                    <span>Ubicación y contacto</span>
                                </div>
                                <dl className="space-y-2.5 text-xs">
                                    <div>
                                        <dt className="text-zinc-500">Dirección fiscal</dt>
                                        <dd className="text-zinc-200 mt-0.5 leading-relaxed">
                                            {item.direccion || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Ciudad / Ubigeo</dt>
                                        <dd className="text-zinc-200 mt-0.5">
                                            {item.ciudad || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Teléfono de atención</dt>
                                        <dd className="text-zinc-200 mt-0.5 tabular-nums">
                                            {item.telefono || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Correo corporativo</dt>
                                        <dd className="text-zinc-300 mt-0.5 truncate">
                                            {item.email || '-'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Panel 3: Electronic Invoicing & Technical Details */}
                            <div className="space-y-3.5">
                                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 pb-2 border-b border-zinc-800">
                                    <ShieldCheckIcon className="size-4 text-zinc-400" />
                                    <span>Facturación electrónica</span>
                                </div>
                                <dl className="space-y-2.5 text-xs">
                                    <div>
                                        <dt className="text-zinc-500">Usuario SOL</dt>
                                        <dd className="text-zinc-200 mt-0.5">
                                            {hasSolUser ? (
                                                <span className="text-emerald-400 font-medium">
                                                    Registrado ({item.usuarioSol})
                                                </span>
                                            ) : (
                                                <span className="text-zinc-500">No configurado</span>
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Clave SOL</dt>
                                        <dd className="text-zinc-300 mt-0.5">
                                            {item.claveSol ? '••••••••••••' : 'No registrada'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Notas de crédito SUNAT (API)</dt>
                                        <dd className="text-zinc-300 mt-0.5">
                                            {item.clienteId ? (
                                                <span className="text-emerald-400">Cliente ID vinculado</span>
                                            ) : (
                                                <span className="text-zinc-500">Sin credenciales de API</span>
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-zinc-500">Fecha de alta</dt>
                                        <dd className="text-zinc-400 mt-0.5 tabular-nums">
                                            {formattedDate}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        {/* 4. Footer Note */}
                        <div className="px-5 py-3 border-t border-zinc-800/80 bg-zinc-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-400">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-emerald-400" />
                                Datos sincronizados con el módulo de comprobantes y recepción.
                            </span>
                            <Link
                                href={`/dashboard/empresa/new?id=${item.id}`}
                                className="text-zinc-300 hover:text-white underline underline-offset-2 transition-colors font-medium"
                            >
                                Modificar credenciales
                            </Link>
                        </div>
                    </article>
                );
            })}
        </div>
    );
};

export default ListEmpresas;

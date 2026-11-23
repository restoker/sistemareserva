'use client';

import { useState, useMemo } from "react";
import { Lugar } from "@/interfaces";
import Link from "next/link";
import {
    BuildingStorefrontIcon,
    ArrowRightIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";

const PLACEHOLDER_IMAGE = '/img/lugar-placeholder.jpg';

interface PlacesDashboardProps {
    lugares: Lugar[];
}

const PlacesDashboard = ({ lugares }: PlacesDashboardProps) => {
    const [search, setSearch] = useState("");

    const filteredLugares = useMemo(() => {
        if (!search.trim()) return lugares;
        const q = search.toLowerCase().trim();
        return lugares.filter(
            (lugar) =>
                lugar.nombre.toLowerCase().includes(q) ||
                lugar.id.toLowerCase().includes(q)
        );
    }, [lugares, search]);

    return (
        <div
            data-ui="places-dashboard"
            className="light-form w-full max-w-7xl mx-auto text-zinc-950 pb-12 flex flex-col gap-6"
        >
            {/* Header & Operational Status */}
            <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Puntos de venta
                        </h1>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                            <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                            <span>Caja de turno abierta</span>
                        </span>
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700 tabular-nums">
                            {lugares.length} {lugares.length === 1 ? 'ubicación' : 'ubicaciones'}
                        </span>
                    </div>
                    <p className="text-sm text-zinc-600">
                        Seleccione una ubicación comercial para registrar comandas, ventas directas y consumos.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-end">
                    <Link
                        href="/dashboard/market/lugar"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-xs font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <PlusIcon className="size-4 text-zinc-600" aria-hidden="true" />
                        <span>Gestionar lugares</span>
                    </Link>
                </div>
            </header>

            {/* Search & Count Row */}
            {lugares.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative w-full sm:max-w-xs">
                        <MagnifyingGlassIcon
                            className="size-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Buscar punto de venta por nombre o código"
                            placeholder="Buscar por nombre o código..."
                            className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-8 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="size-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <span className="text-xs text-zinc-600 tabular-nums">
                        Mostrando <strong className="font-semibold text-zinc-950">{filteredLugares.length}</strong> de{" "}
                        {lugares.length} {lugares.length === 1 ? 'ubicación' : 'ubicaciones'}
                    </span>
                </div>
            )}

            {/* Content States */}
            {lugares.length === 0 ? (
                <section className="flex flex-col items-center justify-center p-10 sm:p-14 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 text-center gap-3">
                    <BuildingStorefrontIcon className="size-6 text-zinc-500" aria-hidden="true" />
                    <div className="space-y-1 max-w-md">
                        <h2 className="text-base font-semibold text-zinc-950">
                            No hay puntos de venta disponibles
                        </h2>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                            Para registrar ventas, primero cree y active al menos un punto de venta (como Bar, Cafetería o Restaurante).
                        </p>
                    </div>
                    <Link
                        href="/dashboard/market/lugar"
                        className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-xs font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <PlusIcon className="size-4" aria-hidden="true" />
                        <span>Crear punto de venta</span>
                    </Link>
                </section>
            ) : filteredLugares.length === 0 ? (
                <section className="flex flex-col items-center justify-center p-10 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 text-center gap-2.5">
                    <MagnifyingGlassIcon className="size-6 text-zinc-500" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-zinc-950">
                        Sin coincidencias para &ldquo;{search}&rdquo;
                    </h2>
                    <p className="text-xs text-zinc-600">
                        Revise el término de búsqueda o limpie el filtro para ver todos los puntos activos.
                    </p>
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="mt-1 inline-flex h-8 items-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
                    >
                        Limpiar filtro
                    </button>
                </section>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredLugares.map((lugar) => {
                        const imageSrc =
                            lugar.imagen && lugar.imagen.trim().length > 0
                                ? lugar.imagen
                                : PLACEHOLDER_IMAGE;
                        const isActivo = lugar.activo !== false;

                        return (
                            <Link
                                key={lugar.id}
                                href={`/dashboard/market/venta/${lugar.id}`}
                                data-ui="place-card"
                                aria-label={`Abrir terminal de ventas para ${lugar.nombre}`}
                                className="group flex flex-col justify-between rounded-lg border border-zinc-200 bg-white hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors overflow-hidden"
                            >
                                {/* Clean Unobstructed Media */}
                                <div className="relative w-full aspect-16/10 overflow-hidden bg-zinc-100 border-b border-zinc-200">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={imageSrc}
                                        alt={lugar.nombre}
                                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                        onError={(e) => {
                                            const target = e.currentTarget;
                                            if (target.src !== PLACEHOLDER_IMAGE) {
                                                target.src = PLACEHOLDER_IMAGE;
                                            }
                                        }}
                                    />
                                </div>

                                {/* Card Body */}
                                <div className="p-4 flex flex-col justify-between gap-3.5 flex-1">
                                    <div className="space-y-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <h2 className="text-base font-semibold text-zinc-950 line-clamp-1">
                                                {lugar.nombre}
                                            </h2>
                                            <span
                                                className={
                                                    isActivo
                                                        ? "inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900 shrink-0"
                                                        : "inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 shrink-0"
                                                }
                                            >
                                                <span
                                                    className={
                                                        isActivo
                                                            ? "size-1.5 rounded-full bg-emerald-600"
                                                            : "size-1.5 rounded-full bg-zinc-400"
                                                    }
                                                    aria-hidden="true"
                                                />
                                                <span>{isActivo ? "Activo" : "Inactivo"}</span>
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-600 tabular-nums">
                                            Terminal de cobro · POS-{lugar.id.slice(0, 4).toUpperCase()}
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-medium text-zinc-900">
                                        <span>Ingresar al punto</span>
                                        <ArrowRightIcon
                                            className="size-4 text-zinc-500 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-transform"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default PlacesDashboard;

'use client';

import { useState, useMemo } from "react";
import { Lugar } from "@/interfaces";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    BuildingStorefrontIcon,
    ArrowRightIcon,
    MagnifyingGlassIcon,
    PlusIcon,
} from "@heroicons/react/24/outline";
import { Input, Button, Chip } from "@heroui/react";

const PLACEHOLDER_IMAGE = '/img/lugar-placeholder.jpg';

interface PlacesDashboardProps {
    lugares: Lugar[];
}

const PlacesDashboard = ({ lugares }: PlacesDashboardProps) => {
    const router = useRouter();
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
        <div data-ui="places-dashboard" className="w-full min-h-screen text-zinc-100 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col gap-6">

                {/* Header & Status Bar */}
                <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                <BuildingStorefrontIcon className="w-5 h-5" />
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                                Puntos de Venta
                            </h1>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-400 font-normal">
                            Selecciona una ubicación comercial para registrar comandas, ventas directas y consumos.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Live Cash Register Indicator */}
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0" />
                            <span className="text-zinc-300 font-medium">Caja de turno:</span>
                            <span className="text-emerald-400 font-semibold">Abierta</span>
                        </div>

                        {/* Total Count Badge */}
                        <Chip
                            variant="flat"
                            size="sm"
                            className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-semibold px-2.5 py-1"
                        >
                            {lugares.length} {lugares.length === 1 ? 'ubicación' : 'ubicaciones'}
                        </Chip>

                        {/* Admin Link */}
                        <Button
                            as={Link}
                            href="/dashboard/market/lugar"
                            size="sm"
                            variant="flat"
                            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold rounded-xl"
                            startContent={<PlusIcon className="w-3.5 h-3.5 text-lime-400" />}
                        >
                            Gestionar lugares
                        </Button>
                    </div>
                </header>

                {/* Filter & Search Bar */}
                {lugares.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <Input
                            isClearable
                            className="w-full sm:max-w-xs"
                            placeholder="Buscar por nombre o código..."
                            value={search}
                            onValueChange={setSearch}
                            onClear={() => setSearch("")}
                            startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-500" />}
                            variant="bordered"
                            classNames={{
                                inputWrapper: "bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-colors",
                                input: "text-zinc-100 placeholder:text-zinc-500 text-xs font-medium",
                            }}
                        />

                        {search && (
                            <span className="text-xs text-zinc-400">
                                Mostrando <strong>{filteredLugares.length}</strong> de <strong>{lugares.length}</strong> lugares
                            </span>
                        )}
                    </div>
                )}

                {/* Content States */}
                {lugares.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 sm:p-16 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center">
                            <BuildingStorefrontIcon className="w-7 h-7" />
                        </div>
                        <div className="flex flex-col gap-1 max-w-md">
                            <h2 className="text-base font-bold text-zinc-100">No hay puntos de venta disponibles</h2>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Para iniciar operaciones comerciales y registrar ventas, primero debes crear y activar al menos un punto de venta (como Bar, Cafetería o Restaurante).
                            </p>
                        </div>
                        <Button
                            as={Link}
                            href="/dashboard/market/lugar"
                            className="bg-lime-400 hover:bg-lime-500 text-zinc-950 font-bold text-xs px-4 py-2 rounded-xl mt-2 cursor-pointer transition-colors"
                            startContent={<PlusIcon className="w-4 h-4" />}
                        >
                            Crear Punto de Venta
                        </Button>
                    </div>
                ) : filteredLugares.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 text-center gap-3">
                        <MagnifyingGlassIcon className="w-8 h-8 text-zinc-500" />
                        <h2 className="text-sm font-semibold text-zinc-200">
                            Sin coincidencias para &ldquo;{search}&rdquo;
                        </h2>
                        <p className="text-xs text-zinc-400">
                            Revisa el término de búsqueda o limpia el filtro para ver todos los puntos.
                        </p>
                        <Button
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 text-zinc-200 text-xs font-semibold rounded-lg mt-1"
                            onPress={() => setSearch("")}
                        >
                            Limpiar filtro
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredLugares.map((lugar) => {
                            const imageSrc = lugar.imagen && lugar.imagen.trim().length > 0
                                ? lugar.imagen
                                : PLACEHOLDER_IMAGE;
                            const isActivo = lugar.activo !== false;

                            return (
                                <article
                                    key={lugar.id}
                                    data-ui="place-card"
                                    tabIndex={0}
                                    role="button"
                                    aria-label={`Abrir terminal de ventas para ${lugar.nombre}`}
                                    onClick={() => router.push(`/dashboard/market/venta/${lugar.id}`)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            router.push(`/dashboard/market/venta/${lugar.id}`);
                                        }
                                    }}
                                    className="group relative flex flex-col justify-between rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-lime-500/50 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:outline-none transition-colors duration-200 cursor-pointer overflow-hidden"
                                >
                                    {/* Media Section */}
                                    <div className="relative w-full aspect-16/10 overflow-hidden bg-zinc-950">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={imageSrc}
                                            alt={lugar.nombre}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                                            onError={(e) => {
                                                const target = e.currentTarget;
                                                if (target.src !== PLACEHOLDER_IMAGE) {
                                                    target.src = PLACEHOLDER_IMAGE;
                                                }
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/20 to-transparent" /* taste-skill-ignore: neutral photo scrim */ />

                                        {/* Status Badge */}
                                        <div className="absolute top-3 right-3 z-10">
                                            {isActivo ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-950/90 text-emerald-400 border border-emerald-500/30">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                                    Activo
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-950/90 text-zinc-400 border border-zinc-800">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                                                    Inactivo
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Content & Action Bar */}
                                    <div className="p-4 flex flex-col gap-3">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center justify-between">
                                                <h2 className="text-base font-bold text-white group-hover:text-lime-400 transition-colors line-clamp-1">
                                                    {lugar.nombre}
                                                </h2>
                                                <span className="text-[10px] uppercase tabular-nums font-medium tracking-wider text-zinc-500 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                                                    POS-{lugar.id.slice(0, 4)}
                                                </span>
                                            </div>
                                            <span className="text-xs text-zinc-400">
                                                Terminal de cobro y comandas
                                            </span>
                                        </div>

                                        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                                            <span className="text-xs font-semibold text-lime-400 flex items-center gap-1">
                                                Ingresar al punto
                                            </span>
                                            <div className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-300 group-hover:bg-lime-400 group-hover:text-zinc-950 flex items-center justify-center transition-colors duration-200">
                                                <ArrowRightIcon className="w-3.5 h-3.5" />
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlacesDashboard;
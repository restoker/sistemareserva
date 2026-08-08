'use client';

import { Lugar } from "@/interfaces";
import { useRouter } from "next/navigation";
import { BuildingStorefrontIcon, SparklesIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { Chip } from "@heroui/react";

const products = [
    {
        id: 1,
        name: 'Fusion',
        category: 'UI Kit',
        href: '#',
        price: '$49',
        imageSrc: 'https://cdn.cosmos.so/c5c9c102-329b-4251-b0ac-1087b10a4733?format=jpeg',
        imageAlt:
            'Payment application dashboard screenshot with transaction table, financial highlights, and main clients on colorful purple background.',
    },
    {
        id: 2,
        name: 'Marketing Icon Pack',
        category: 'Icons',
        href: '#',
        price: '$19',
        videoSrc: 'https://cdn.cosmos.so/67f71ec5-ff45-4b53-a5ae-b608e771a51c.mp4',
        imageAlt: 'Calendar user interface screenshot with icon buttons and orange-yellow theme.',
    },
    {
        id: 3,
        name: 'Scaffold',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/57c2f081-5eb9-450a-a10f-b2cd2af064c4?format=jpeg',
        imageAlt:
            'Pricing page screenshot with tiered plan options and comparison table on colorful blue and green background.',
    },
    {
        id: 4,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/3adea1d1-a60f-4825-a3cd-d9c48dbb3ba8?format=jpeg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
    {
        id: 5,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/a6e9d89a-ad48-4c6a-8de2-37a10fde1690?format=jpeg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
    {
        id: 6,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://tailwindcss.com/plus-assets/img/ecommerce-images/product-page-05-related-product-04.jpg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
];

const PlacesDashboard = ({ lugares }: { lugares: Lugar[] }) => {
    const router = useRouter();

    return (
        <div className="w-full min-h-screen bg-zinc-950 text-zinc-100 pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col gap-8">
                {/* Header Banner */}
                <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                    <BuildingStorefrontIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-xs font-semibold text-lime-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <SparklesIcon className="w-3.5 h-3.5" />
                                        Módulo de Mercado & Ventas
                                    </span>
                                    <h1 className="text-2xl md:text-3xl font-extrabold bg-linear-to-r from-lime-300 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                                        Puntos de Venta
                                    </h1>
                                </div>
                            </div>
                            <p className="text-xs md:text-sm text-zinc-400 font-normal">
                                Seleccione el establecimiento de atención para registrar consumos, ventas directas y pedidos.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <Chip
                                variant="flat"
                                className="bg-lime-500/10 text-lime-400 border border-lime-500/30 text-xs font-bold px-3 py-1"
                            >
                                {lugares.length} Ubicaciones disponibles
                            </Chip>
                        </div>
                    </div>
                </div>

                {/* Grid Container */}
                {lugares.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-zinc-900/60 border border-zinc-800/80 rounded-3xl text-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center">
                            <BuildingStorefrontIcon className="w-7 h-7" />
                        </div>
                        <h3 className="text-base font-bold text-zinc-100">No hay puntos de venta activos</h3>
                        <p className="text-xs text-zinc-400 max-w-sm">
                            Actualmente no hay puntos de venta habilitados en el sistema.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {lugares.map((lugar, i) => {
                            const mediaItem = products[i % products.length];

                            return (
                                <div
                                    key={lugar.id}
                                    className="group relative bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl hover:shadow-2xl hover:border-zinc-700 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
                                    onClick={() => router.push(`/dashboard/market/venta/${lugar.id}`)}
                                >
                                    {/* Media Section */}
                                    <div className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800">
                                        {mediaItem?.imageSrc ? (
                                            <img
                                                src={mediaItem.imageSrc}
                                                alt={mediaItem.imageAlt || lugar.nombre}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                                            />
                                        ) : mediaItem?.videoSrc ? (
                                            <video
                                                autoPlay
                                                loop
                                                muted
                                                src={mediaItem.videoSrc}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                                                <BuildingStorefrontIcon className="w-8 h-8" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

                                        {/* Status Pill floating */}
                                        <div className="absolute top-3 right-3 z-10">
                                            <Chip
                                                size="sm"
                                                variant="flat"
                                                className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider"
                                            >
                                                Activo
                                            </Chip>
                                        </div>

                                        {/* Hover Overlay Button */}
                                        <div className="absolute inset-0 flex items-center justify-center p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-zinc-950/60 backdrop-blur-xs z-20">
                                            <span className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-extrabold text-xs px-5 py-2.5 rounded-2xl shadow-lg shadow-lime-500/20 flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                                                Iniciar Ventas
                                                <ArrowRightIcon className="w-4 h-4" />
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bottom Content */}
                                    <div className="pt-4 flex items-center justify-between">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-[10px] font-bold text-lime-400 uppercase tracking-widest font-mono">
                                                Punto N° {i + 1}
                                            </span>
                                            <h3 className="text-base font-extrabold text-zinc-100 group-hover:text-lime-400 transition-colors uppercase tracking-wide">
                                                {lugar.nombre}
                                            </h3>
                                        </div>

                                        <div className="w-9 h-9 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-300 group-hover:bg-lime-500 group-hover:text-zinc-950 group-hover:border-lime-400 flex items-center justify-center transition-all duration-300 shrink-0">
                                            <ArrowRightIcon className="w-4 h-4" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlacesDashboard;
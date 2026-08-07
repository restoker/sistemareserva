'use client';

import { useState } from 'react';
import { Habitacion } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { addToast, Button, Chip, Spinner } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { cambiarHabitacionAction } from '@/server/actions/hospedaje/cambiar-habitacion-action';
import { useRouter } from 'next/navigation';
import {
    ArrowsRightLeftIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    SparklesIcon,
} from '@heroicons/react/24/outline';

interface CardElementProps {
    room: Habitacion;
    estadiaId: string;
    currentRoomId: string;
}

const CardElement = ({ room, estadiaId, currentRoomId }: CardElementProps) => {
    const router = useRouter();

    const { status, execute } = useAction(cambiarHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: '¡Cambio Exitoso!',
                        description: `Habitación trasladada correctamente a N° ${room.numero}`,
                        color: 'success',
                    });
                    router.push('/dashboard/recepcion');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error de servidor',
                description: 'No se pudo realizar el cambio de habitación. Intente nuevamente.',
                color: 'danger',
            });
        },
    });

    const isExecuting = status === 'executing';

    const handleChangeRoom = () => {
        if (isExecuting) return;
        execute({ newRoomId: room.id, estadiaId, currentRoomId });
    };

    const imageSrc = room.tipoHabitacion?.imagen || room.imagenes?.[0] || '/img/room.webp';

    return (
        <>
            {isExecuting && (
                <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center flex-col gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-lime-500/10 border border-lime-500/30 flex items-center justify-center">
                        <Spinner size="lg" color="success" />
                    </div>
                    <p className="text-lime-400 font-bold text-base tracking-wide">
                        Trasladando a Habitación N° {room.numero}...
                    </p>
                </div>
            )}

            <div className="group relative bg-zinc-900/90 border border-zinc-800/90 hover:border-lime-500/40 rounded-2xl overflow-hidden transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-lime-500/10 hover:-translate-y-1 flex flex-col h-full">
                {/* Image Container */}
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-950">
                    <img
                        src={imageSrc}
                        alt={room.nombre || `Habitación ${room.numero}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                        <Chip
                            size="sm"
                            variant="flat"
                            className="bg-zinc-950/80 backdrop-blur-md text-zinc-300 border border-zinc-800 text-[11px] font-medium"
                        >
                            Piso {room.nivel}
                        </Chip>
                        <Chip
                            size="sm"
                            color="success"
                            variant="shadow"
                            className="bg-lime-500 text-zinc-950 font-extrabold text-xs shadow-lg shadow-lime-500/20"
                        >
                            N° {room.numero}
                        </Chip>
                    </div>

                    {/* Price Tag Overlay */}
                    <div className="absolute bottom-3 left-3 pointer-events-none">
                        <div className="bg-zinc-950/90 backdrop-blur-md px-3 py-1 rounded-xl border border-lime-500/30 text-lime-400 font-bold text-sm shadow-md flex items-center gap-1">
                            <SparklesIcon className="w-3.5 h-3.5 text-lime-400" />
                            {formatPrice(room.precio)}
                        </div>
                    </div>
                </div>

                {/* Content Details */}
                <div className="p-4 flex flex-col grow justify-between gap-3">
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-zinc-100 group-hover:text-lime-400 transition-colors line-clamp-1">
                                {room.nombre ? room.nombre : `Habitación ${room.numero}`}
                            </h3>
                        </div>
                        <p className="text-xs text-zinc-400 font-medium mt-0.5">
                            {room.tipoHabitacion?.nombre || 'Estándar'}
                        </p>
                    </div>

                    {/* Specs / Meta */}
                    <div className="flex items-center gap-4 text-xs text-zinc-400 py-1.5 border-y border-zinc-800/80">
                        <div className="flex items-center gap-1.5">
                            <UserGroupIcon className="w-4 h-4 text-zinc-500" />
                            <span>Cap. {room.capacidad || 1} pers.</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <BuildingOfficeIcon className="w-4 h-4 text-zinc-500" />
                            <span>Nivel {room.nivel}</span>
                        </div>
                    </div>

                    {/* Action Button */}
                    <Button
                        onPress={handleChangeRoom}
                        isDisabled={isExecuting}
                        startContent={<ArrowsRightLeftIcon className="w-4 h-4" />}
                        className="w-full font-bold text-xs bg-lime-500 hover:bg-lime-400 text-zinc-950 rounded-xl shadow-md hover:shadow-lime-500/20 active:scale-[0.98] transition-all py-2.5"
                    >
                        Cambiar a esta habitación
                    </Button>
                </div>
            </div>
        </>
    );
};

export default CardElement;
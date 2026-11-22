'use client';

import { Habitacion } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { cambiarHabitacionAction } from '@/server/actions/hospedaje/cambiar-habitacion-action';
import { useRouter } from 'next/navigation';
import {
    ArrowsRightLeftIcon,
    UserGroupIcon,
} from '@heroicons/react/24/outline';

interface CardElementProps {
    room: Habitacion;
    estadiaId: string;
    currentRoomId: string;
    currentRoomPrice?: number;
}

const CardElement = ({ room, estadiaId, currentRoomId, currentRoomPrice }: CardElementProps) => {
    const router = useRouter();

    const { status, execute } = useAction(cambiarHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Cambio realizado',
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
    const priceDiff =
        typeof currentRoomPrice === 'number' ? Number(room.precio) - currentRoomPrice : null;

    return (
        <>
            {isExecuting && (
                <div className="fixed inset-0 bg-white/75 z-50 flex items-center justify-center flex-col gap-3">
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                    <p className="text-zinc-900 font-medium text-sm tabular-nums">
                        Trasladando a Habitación N° {room.numero}...
                    </p>
                </div>
            )}

            <article className="bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg overflow-hidden transition-colors flex flex-col h-full">
                {/* Clean Image Container */}
                <div className="relative aspect-16/10 overflow-hidden bg-zinc-100 border-b border-zinc-200">
                    <img
                        src={imageSrc}
                        alt={room.nombre || `Habitación ${room.numero}`}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Content Details */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-2.5">
                        {/* Room Number, Floor & Status */}
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-zinc-600 tabular-nums">
                                Hab. {room.numero}
                                {room.nivel ? ` · Piso ${room.nivel}` : ''}
                            </span>

                            <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-200">
                                <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                                Disponible
                            </span>
                        </div>

                        {/* Title & Category / Capacity */}
                        <div>
                            <h2 className="text-base font-semibold text-zinc-950 leading-snug line-clamp-1">
                                {room.nombre || `Habitación ${room.numero}`}
                            </h2>
                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-600">
                                <span className="truncate">
                                    {room.tipoHabitacion?.nombre || 'Estándar'}
                                </span>
                                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                    <UserGroupIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                    {room.capacidad || 1} pers.
                                </span>
                            </div>
                        </div>

                        {/* Rate & Honest Delta vs Current Room */}
                        <div className="pt-2.5 border-t border-zinc-100 flex items-baseline justify-between gap-2">
                            <div className="tabular-nums">
                                <span className="text-base font-semibold text-zinc-950">
                                    {formatPrice(room.precio)}
                                </span>
                                <span className="text-xs text-zinc-600"> / noche</span>
                            </div>

                            {priceDiff !== null && (
                                <span
                                    className={`text-xs font-medium tabular-nums ${
                                        priceDiff === 0
                                            ? 'text-zinc-600'
                                            : priceDiff > 0
                                                ? 'text-amber-900'
                                                : 'text-emerald-800'
                                    }`}
                                >
                                    {priceDiff === 0
                                        ? 'Misma tarifa'
                                        : priceDiff > 0
                                            ? `+${formatPrice(priceDiff)}`
                                            : `-${formatPrice(Math.abs(priceDiff))}`}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Action Button */}
                    <button
                        type="button"
                        onClick={handleChangeRoom}
                        disabled={isExecuting}
                        className="w-full h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-900 hover:text-white hover:border-zinc-900 text-zinc-950 font-medium text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                    >
                        <ArrowsRightLeftIcon className="size-3.5" aria-hidden="true" />
                        <span>Cambiar a esta habitación</span>
                    </button>
                </div>
            </article>
        </>
    );
};

export default CardElement;